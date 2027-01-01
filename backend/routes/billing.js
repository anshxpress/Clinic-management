const {profile,tax}=require("../lib/profile");
const router = require("express").Router();
const admin = require("../middleware/adminAuth");
const {
  pool,
  check,
  field,
  id,
  visit,
  route,
  transaction,
  audit,
  money,
  rupees,
  now,
} = require("../lib/clinic");
const cashier = admin.allow("accounts", "reception");
const kinds = ["medicine", "test", "consultation", "procedure"];
router.get(
  "/catalog",
  route(async (req, res) => {
    const all = req.admin.usertype === "admin";
    const [rows] = await pool.query(
      "SELECT id,kind,name,category,unit,price,details,active" +
        (all ? ",cost" : "") +
        " FROM clinic_catalog " +
        (all ? "" : " WHERE active=1") +
        " ORDER BY name",
    );
    res.json(rows);
  }),
);
router.get(
  "/catalog/:id/history",
  admin,
  route(async (req, res) => {
    res.json(
      (
        await pool.query(
          "SELECT * FROM clinic_prices WHERE item_id=? ORDER BY id DESC",
          [id(req.params.id)],
        )
      )[0],
    );
  }),
);
async function saveItem(req, res) {
  const b = req.body;
  check(kinds.includes(b.kind), "Choose a type");
  const values = {
    kind: b.kind,
    name: field(b.name, 160, true),
    category: field(b.category, 100),
    unit: field(b.unit, 60, true),
    price: rupees(money(b.price)),
    cost: rupees(money(b.cost || 0)),
    details: field(b.details, 255),
    active: b.active ? 1 : 0,
  };
  const key = await transaction(async (c) => {
    const [others] = await c.query(
      "SELECT id FROM clinic_catalog WHERE kind='consultation' AND active=1 FOR UPDATE",
    );
    let item = req.params.id ? id(req.params.id) : 0;
    if (values.kind === "consultation" && values.active)
      check(
        !others.some((o) => o.id !== item),
        "Deactivate the current consultation fee first",
        409,
      );
    if (item) {
      const [r] = await c.query(
        "UPDATE clinic_catalog SET ? WHERE id=? AND kind=?",
        [values, item, b.kind],
      );
      check(r.affectedRows, "Item not found or type changed", 404);
    } else {
      const [r] = await c.query("INSERT INTO clinic_catalog SET ?", values);
      item = r.insertId;
    }
    await c.query(
      "INSERT INTO clinic_prices(item_id,price,actor) VALUES(?,?,?)",
      [item, values.price, req.admin.userid],
    );
    await audit(c, req, "Catalog updated", item);
    return item;
  });
  res.json({ id: key });
}
router.post("/catalog", admin, route(saveItem));
router.put("/catalog/:id", admin, route(saveItem));

async function draft(c, key, a) {
  const [[issued]] = await c.query(
    "SELECT id FROM clinic_invoices WHERE appointment_id=?",
    [key],
  );
  check(!issued, "Invoice already issued", 409);
  check(
    !["Cancelled", "No show"].includes(a.status),
    "Cannot charge a closed visit",
    409,
  );
}
async function bill(c, a) {
  const key = a.appointment_id;
  const [[invoice]] = await c.query(
    "SELECT * FROM clinic_invoices WHERE appointment_id=?",
    [key],
  );
  const [payments] = await c.query(
    "SELECT * FROM clinic_payments WHERE appointment_id=? ORDER BY id",
    [key],
  );
  const [[identity]] = await c.query(
    "SELECT p.name,p.mobile,a.patient_id,a.appointment_date,a.dr_name FROM appointments a JOIN patients p ON p.patient_id=a.patient_id WHERE a.appointment_id=?",
    [key],
  );
  const [items] = await c.query(
    "SELECT * FROM clinic_charges WHERE appointment_id=? ORDER BY id",
    [key],
  );
  const lines = [
    {
      kind: "consultation",
      name: "Consultation",
      unit: "visit",
      quantity: 1,
      price: a.fees || 0,
    },
    ...items,
  ];
  const snap = invoice
    ? typeof invoice.snapshot === "string"
      ? JSON.parse(invoice.snapshot)
      : invoice.snapshot
    : { identity, lines, discount: a.discount || 0, clinic: await profile(c) };
  const subtotal = snap.lines.reduce(
    (sum, line) => sum + money(line.price) * line.quantity,
    0,
  );
  const paid = payments.reduce(
    (sum, p) => sum + Math.round(Number(p.amount) * 100),
    0,
  );
  if(!invoice)snap.tax=tax(subtotal-money(snap.discount),snap.clinic);
  const total = invoice
    ? money(invoice.total)
    : subtotal - money(snap.discount) + Math.round(Number(snap.tax)*100);
  return {
    ...snap,
    subtotal: rupees(subtotal),
    total: rupees(total),
    paid: rupees(paid),
    balance: rupees(total - paid),
    payments,
    number: invoice ? "INV-" + String(invoice.id).padStart(7, "0") : null,
    issued_at: invoice?.issued_at,
    status: !invoice
      ? "Draft"
      : paid === total
        ? "Paid"
        : paid > total
          ? "Overpaid"
          : paid > 0
            ? "Partial"
            : "Pending",
  };
}
router.get(
  "/:id",
  admin.allow("accounts", "reception", "doctor"),
  route(async (req, res) => {
    res.json(
      await transaction(async (c) => bill(c, await visit(c, req.params.id))),
    );
  }),
);
router.get(
  "/:id/orders",
  cashier,
  route(async (req, res) => {
    const key = id(req.params.id);
    const [rows] = await pool.query(
      "SELECT id,medicine_name name,'medicine' kind FROM appointment_medications WHERE appointment_id=? UNION ALL SELECT t.id,t.test_name,'test' FROM appointment_tests t LEFT JOIN clinic_lab l ON t.id=l.test_id WHERE t.appointment_id=? AND COALESCE(l.stage,'Ordered')<>'Cancelled'",
      [key, key],
    );
    res.json(rows);
  }),
);
router.put(
  "/:id/fee",
  admin,
  route(async (req, res) => {
    const key = id(req.params.id);
    await transaction(async (c) => {
      const a = await visit(c, key);
      await draft(c, key, a);
      await c.query("UPDATE appointments SET fees=? WHERE appointment_id=?", [
        rupees(money(req.body.fee)),
        key,
      ]);
      await audit(c, req, "Consultation price changed", key);
    });
    res.json({ success: true });
  }),
);
router.post(
  "/:id/charges",
  cashier,
  route(async (req, res) => {
    const key = id(req.params.id),
      qty = id(req.body.quantity),
      itemId = id(req.body.item_id);
    check(qty <= 10000, "Quantity too large");
    await transaction(async (c) => {
      const a = await visit(c, key);
      await draft(c, key, a);
      const [[item]] = await c.query(
        "SELECT * FROM clinic_catalog WHERE id=? AND active=1 FOR UPDATE",
        [itemId],
      );
      check(
        item && item.kind !== "consultation",
        "Select an active medicine, test or procedure",
      );
      check(money(item.price) * qty <= 9999999999, "Charge too large");
      const source = req.body.source_id ? id(req.body.source_id) : null;
      if (source) {
        check(["medicine", "test"].includes(item.kind));
        const [match] = await c.query(
          item.kind === "medicine"
            ? "SELECT id FROM appointment_medications WHERE appointment_id=? AND id=? AND medicine_name=? FOR UPDATE"
            : "SELECT id FROM appointment_tests WHERE appointment_id=? AND id=? AND test_name=? FOR UPDATE",
          [key, source, item.name],
        );
        check(match.length, "Order does not match the selected item", 409);
      }
      let batch = null;
      if (item.kind === "medicine") {
        const [batches] = await c.query(
          "SELECT * FROM clinic_batches WHERE item_id=? FOR UPDATE",
          [itemId],
        );
        if (batches.length) {
          batch = id(req.body.batch_id);
          const lot = batches.find((b) => b.id === batch);
          check(
            lot && lot.stock >= qty && lot.expiry >= now().slice(0, 10),
            "Select an unexpired batch with enough stock",
            409,
          );
          await c.query("UPDATE clinic_batches SET stock=stock-? WHERE id=?", [
            qty,
            batch,
          ]);
        }
      }
      const [r] = await c.query("INSERT INTO clinic_charges SET ?", {
        appointment_id: key,
        item_id: itemId,
        kind: item.kind,
        name: item.name,
        unit: item.unit,
        price: item.price,
        quantity: qty,
        source_id: source,
        batch_id: batch,
      });
      await audit(c, req, "Charge added", r.insertId);
    });
    res.status(201).json({ success: true });
  }),
);
router.delete(
  "/:id/charges/:line",
  cashier,
  route(async (req, res) => {
    const key = id(req.params.id);
    await transaction(async (c) => {
      const a = await visit(c, key);
      await draft(c, key, a);
      const [[row]] = await c.query(
        "SELECT * FROM clinic_charges WHERE id=? AND appointment_id=? FOR UPDATE",
        [id(req.params.line), key],
      );
      check(row, "Charge not found", 404);
      if (row.batch_id)
        await c.query("UPDATE clinic_batches SET stock=stock+? WHERE id=?", [
          row.quantity,
          row.batch_id,
        ]);
      await c.query("DELETE FROM clinic_charges WHERE id=?", [row.id]);
      await audit(c, req, "Charge removed", row.id);
    });
    res.json({ success: true });
  }),
);
async function sync(c, a) {
  const summary = await bill(c, a);
  const paid = (method) =>
    rupees(
      summary.payments
        .filter((p) => p.method === method)
        .reduce((s, p) => s + Math.round(Number(p.amount) * 100), 0),
    );
  await c.query(
    "UPDATE appointments SET payment_cash=?,payment_online=?,payment_status=? WHERE appointment_id=?",
    [
      paid("Cash"),
      paid("Online"),
      summary.status === "Partial" ? "Pending" : summary.status,
      a.appointment_id,
    ],
  );
  return summary;
}
router.post(
  "/:id/issue",
  cashier,
  route(async (req, res) => {
    const key = id(req.params.id);
    res.json(
      await transaction(async (c) => {
        const a = await visit(c, key);
        await draft(c, key, a);
        const { identity, lines, subtotal, paid, clinic } = await bill(c, a);
        const [[expired]] = await c.query(
          "SELECT b.id FROM clinic_charges ch JOIN clinic_batches b ON b.id=ch.batch_id WHERE ch.appointment_id=? AND b.expiry<CURDATE()",
          [key],
        );
        check(!expired, "Remove expired stock before issuing the invoice", 409);
        check(
          req.body.expected === subtotal,
          "Charges changed. Refresh and review.",
          409,
        );
        const discount = money(req.body.discount || 0);
        check(
          discount === money(a.discount || 0) || req.admin.usertype === "admin",
          "Only an administrator can change discounts",
          403,
        );
        const net=money(subtotal)-discount;
check(net>=0,"Discount exceeds charges");
check(money(req.body.rate||0)===money(clinic.rate),"Tax rate changed. Refresh and review.",409);
const amount=tax(net,clinic);
const total=net+money(amount);
        check(total >= money(paid), "Discount exceeds remaining charges");
        const snapshot = JSON.stringify({clinic,tax:amount,
          identity,
          lines,
          discount: rupees(discount),
        });
        const [r] = await c.query(
          "INSERT INTO clinic_invoices(appointment_id,discount,total,snapshot,actor) VALUES(?,?,?,?,?)",
          [key, rupees(discount), rupees(total), snapshot, req.admin.userid],
        );
        await c.query(
          "UPDATE appointments SET discount=?,discount_given_by=? WHERE appointment_id=?",
          [rupees(discount), discount ? req.admin.userid : null, key],
        );
        await audit(c, req, "Invoice issued", r.insertId);
        return sync(c, a);
      }),
    );
  }),
);
router.post(
  "/:id/payments",
  cashier,
  route(async (req, res) => {
    const key = id(req.params.id);
    const { method, refund, reference, request_id } = req.body;
    const amount = money(req.body.amount);
    check(
      amount > 0 && ["Cash", "Online"].includes(method),
      "Select payment method and enter an amount",
    );
    check(
      !refund || req.admin.usertype === "admin",
      "Refunds require an administrator",
      403,
    );
    check(
      typeof request_id === "string" &&
        /^[a-zA-Z0-9-]{12,80}$/.test(request_id),
      "Missing payment reference",
    );
    res.json(
      await transaction(async (c) => {
        const a = await visit(c, key),
          summary = await bill(c, a);
        check(summary.number, "Issue the invoice first", 409);
        if (summary.payments.some((p) => p.request_id === request_id))
          return summary;
        const received = summary.payments
          .filter((p) => p.method === method)
          .reduce((n, p) => n + Math.round(Number(p.amount) * 100), 0);
        check(
          amount <= (refund ? received : money(summary.balance)),
          refund
            ? "Refund exceeds payments by this method"
            : "Payment exceeds balance",
        );
        const [r] = await c.query("INSERT INTO clinic_payments SET ?", {
          appointment_id: key,
          amount: rupees(refund ? -amount : amount),
          method,
          reference: field(reference, 140, !!refund || method === "Online"),
          actor: req.admin.userid,
          request_id,
        });
        await audit(c, req, refund ? "Refund" : "Payment", r.insertId);
        return sync(c, a);
      }),
    );
  }),
);
module.exports = router;
