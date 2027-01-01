const test = require("node:test");
const assert = require("node:assert/strict");
test(
  "clinic workflow on disposable MySQL",
  { skip: !process.env.DB_SOCKET || process.env.DB_NAME !== "clinic_test" },
  async (t) => {
    const migrate = require("../migrate"),
      db = require("../db").promise();
    t.after(() => db.end());
    await migrate();
    await migrate();
    const app = require("../app");
    const server = app.listen(0, "127.0.0.1");
    t.after(() => server.close());
    await new Promise((r) => server.once("listening", r));
    let token = "";
    async function call(path, method = "GET", body, status = 200) {
      const r = await fetch(
        "http://127.0.0.1:" + server.address().port + path,
        {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify(body),
        },
      );
      const text = await r.text();
      assert.equal(r.status, status, path + " " + text.slice(0, 200));
      return JSON.parse(text);
    }
    await call("/patients/show-patients", "GET", undefined, 401);
    const [{ dr_id: doctor_id }] = await call("/appointment/doctor/all");
    const day = "2031-01-15";
    const times = await call(
      "/appointment/slots?doctor=" + doctor_id + "&date=" + day,
    );
    const booking = {
      patientName: "Sample",
      mobile: "9000000000",
      email: "",
      doctor_id,
      date: day,
      time: times[0],
    };
    await call("/appointment/create-appointment-by-user", "POST", booking);
    await call("/appointment/create-appointment-by-user", "POST", booking, 409);
    await call("/appointment/create-appointment-by-user", "POST", {
      ...booking,
      time: times[1],
      mobile: "9000000001",
    });
    token = (
      await call(
        "/users/login",
        "POST",
        { usernameOrEmail: "admin", password: process.env.INIT_ADMIN_PASSWORD },
        202,
      )
    ).token;
    const { data } = await call("/appointment");
    assert.equal(data.length, 2);
    assert.notEqual(data[0].patient_id, data[1].patient_id);
    const key = data[0].appointment_id;
    const visit = "/appointment/" + key;
    await call(visit + "/status", "PATCH", { status: "Confirmed" });
    await call(visit + "/next-visit", "PATCH", { next_visit: day });
    await call(visit + "/notes", "PUT", { diagnosis: "Example" });
    for (const [path, column] of [
      ["complaints", "complaint"],
      ["medications", "medicine_name"],
      ["tests", "test_name"],
    ]) {
      const { id } = await call(
        visit + "/" + path,
        "POST",
        { [column]: "Example" },
        201,
      );
      await call(visit + "/" + path + "/" + id, "PUT", { [column]: "Updated" });
      assert.equal((await call(visit + "/" + path))[0][column], "Updated");
      await call(visit + "/" + path + "/" + id, "DELETE");
    }
    const item = {
      kind: "medicine",
      name: "Demo",
      price: "10.25",
      unit: "tablet",
      active: true,
    };
    const { id: item_id } = await call("/billing/catalog", "POST", item);
    const bill = "/billing/" + key;
    await call(bill + "/charges", "POST", { item_id, quantity: 3 }, 201);
    await call("/billing/catalog/" + item_id, "PUT", { ...item, price: 22 });
    assert.equal((await call(bill)).subtotal, "30.75");
    await call(bill + "/issue", "POST", { discount: 1, expected: "30.75" });
    await call(bill + "/charges", "POST", { item_id, quantity: 1 }, 409);
    const payment = {
      method: "Cash",
      amount: 20,
      request_id: "test-request-01",
    };
    await call(bill + "/payments", "POST", payment);
    assert.equal(
      (await call(bill + "/payments", "POST", payment)).balance,
      "9.75",
    );
    await call(
      bill + "/payments",
      "POST",
      { ...payment, request_id: "test-request-02" },
      400,
    );
    const paid = await call(bill + "/payments", "POST", {
      ...payment,
      amount: 9.75,
      request_id: "test-request-03",
    });
    assert.equal(paid.status, "Paid");
    await call(bill + "/payments", "POST", {
      ...payment,
      amount: 1,
      refund: true,
      reference: "Return",
      request_id: "test-request-04",
    });
    await migrate();
    const stats = await call(
      "/appointment/stats/overview?from=2020-01-01&to=2035-01-01",
    );
    assert.equal(Number(stats.totalRevenue), 28.75);
    await t.test("dashboard and doctor directory", async () => {
      const stats = await call("/appointment/dashboardsummary");
      assert.equal(stats.total, 2);
      assert.equal(Number(stats.today.collected), 28.75);
      await call("/clinic/doctors", "POST", {
        dr_name: "Second doctor",
        category: "Example",
        isactive: true,
      });
      const docs = await call("/clinic/doctors");
      assert.equal(docs.length, 2);
      await call("/clinic/doctors", "POST", {
        ...docs.find((d) => d.dr_name === "Second doctor"),
        isactive: false,
      });
      assert.equal((await call("/appointment/doctor/all")).length, 1);
    });
    await t.test("parallel bookings serialize on the doctor", async () => {
      const responses = await Promise.all(
        [1, 2].map(() =>
          fetch(
            "http://127.0.0.1:" +
              server.address().port +
              "/appointment/create-appointment-by-user",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...booking, date: "2031-03-12" }),
            },
          ),
        ),
      );
      assert.deepEqual(responses.map((r) => r.status).sort(), [200, 409]);
    });
    await t.test(
      "visit ownership, schedule exceptions, queue and demographics",
      async () => {
        const today = require("../lib/clinic").now().slice(0, 10);
        const { insertId } = await call(
          "/patients/create-patient",
          "POST",
          { name: "Synthetic Patient", mobile: "9000000005" },
          201,
        );
        await call("/clinic/schedule", "POST", {
          doctor_id,
          day: "2031-04-25",
          opens: "10:00",
          closes: "11:00",
          closed: true,
        });
        assert.equal(
          (await call("/appointment/slots?date=2031-04-25&doctor=" + doctor_id))
            .length,
          0,
        );
        const values = {
          doctor_id,
          appointment_date: "2031-04-26",
          appointment_time: times[0],
          patient_id: insertId,
          status: "Confirmed",
        };
        const { appointment_id } = await call(
          "/appointment/createappointment",
          "POST",
          values,
          201,
        );
        const url = "/appointment/" + appointment_id;
        await call(url, "PUT", {
          ...values,
          name: "Other",
          appointment_time: times[1],
        });
        assert.equal((await call(url)).patient_name, "Synthetic Patient");
        await db.query(
          "UPDATE appointments SET appointment_date=? WHERE appointment_id=?",
          [today, appointment_id],
        );
        await call("/clinic/queue", "POST", {
          appointment_id,
          stage: "Waiting",
        });
        assert.equal((await call("/clinic/queue"))[0].token, 1);
        await call("/clinic/queue", "POST", {
          appointment_id,
          stage: "In consultation",
        });
        await call(url + "/next-visit", "PATCH", { next_visit: "2031-05-01" });
        assert.ok(
          (await call("/clinic/follow-ups")).some(
            (a) => a.appointment_id === appointment_id,
          ),
        );
        await call(url + "/notes", "PUT", { diagnosis: "Example", sign: true });
        await call(
          url + "/medications",
          "POST",
          { medicine_name: "Example" },
          409,
        );
        await call(url + "/status", "PATCH", { status: "Completed" });
        assert.equal((await call("/clinic/queue")).length, 0);
        const doc = new FormData();
        doc.append(
          "prescription",
          new Blob(["%PDF-1.4 synthetic document"], {
            type: "application/pdf",
          }),
          "example.pdf",
        );
        const origin = "http://127.0.0.1:" + server.address().port;
        const upload = await fetch(origin + url + "/upload-prescription", {
          method: "POST",
          headers: { Authorization: "Bearer " + token },
          body: doc,
        });
        assert.equal(upload.status, 200);
        const download = await fetch(origin + url + "/documents/latest", {
          headers: { Authorization: "Bearer " + token },
        });
        assert.equal(await download.text(), "%PDF-1.4 synthetic document");
      },
    );
    await t.test(
      "stock reservations, lab processing and staff access",
      async () => {
        const target = data[1].appointment_id,
          path = "/billing/" + target;
        await call("/clinic/batches", "POST", {
          item_id,
          stock: 3,
          batch: "sample",
          expiry: "2035-01-01",
        });
        const [{ id: batch_id }] = await call("/clinic/batches");
        await call(
          path + "/charges",
          "POST",
          { item_id, batch_id, quantity: 4 },
          409,
        );
        await call(
          path + "/charges",
          "POST",
          { item_id, batch_id, quantity: 2 },
          201,
        );
        assert.equal((await call("/clinic/batches"))[0].stock, 1);
        const charge = (await call(path)).lines[1];
        await call(path + "/charges/" + charge.id, "DELETE");
        assert.equal((await call("/clinic/batches"))[0].stock, 3);
        const { id: test_id } = await call(
          "/appointment/" + target + "/tests",
          "POST",
          { test_name: "Example" },
          201,
        );
        const admin = token,
          credentials = {
            role: "lab",
            name: "Example Lab",
            email: "lab@example.test",
            password: require("crypto").randomUUID(),
          };
        const { userid } = await call("/users/staff", "POST", credentials, 201);
        token = (
          await call(
            "/users/login",
            "POST",
            {
              usernameOrEmail: credentials.email,
              password: credentials.password,
            },
            202,
          )
        ).token;
        await call("/patients/show-patients", "GET", undefined, 403);
        await call("/clinic/lab", "POST", {
          test_id,
          stage: "Reported",
          result: "Synthetic result",
        });
        await call(
          "/clinic/lab",
          "POST",
          { test_id, stage: "Reviewed", result: "Synthetic result" },
          403,
        );
        const staffToken = token;
        token = admin;
        await call("/clinic/lab", "POST", {
          test_id,
          stage: "Reviewed",
          result: "Synthetic result",
        });
        await call("/users/staff/" + userid, "PATCH", { active: false });
        token = staffToken;
        await call("/clinic/lab", "GET", undefined, 401);
        token = admin;
        await call("/clinic/expenses", "POST", {
          amount: 5,
          spent_on: day,
          category: "Office",
        });
        assert.equal((await call("/clinic/expenses"))[0].amount, "5.00");
        await call(
          "/appointment/stats/peak-hours?from=2020-01-01&to=2035-01-01",
        );
        await call("/clinic/dues");
      },
    );

    await t.test("reviews, tax configuration and supplier returns",async()=>{
     const {feedbackId}=await call("/feedback/createFeedback","POST",{message:"Nice",rating:5},201);
     assert.equal((await call("/feedback/getfeedbacks")).length,0);
     assert.equal((await call("/manage/reviews"))[0].id,feedbackId);
     await call("/manage/reviews/feedback/"+feedbackId,"POST",{approve:true});
     assert.equal((await call("/feedback/getfeedbacks")).length,1);
     await call("/manage/profile","PUT",{name:"Demo",rate:5},400);
     const cfg=await call("/manage/profile","PUT",{name:"Demo",rate:5,registration:"TEST"});
     assert.equal(require("../lib/profile").tax(1050,cfg),"0.53");
     await call("/manage/profile","PUT",{name:"Clinic",rate:0});
     const [batch]=await call("/clinic/batches");
     const adjustment={batch_id:batch.id,movement:"Supplier return",qty:1,reference:"Sample"};
     await call("/clinic/stock-log","POST",adjustment);
     await call("/clinic/stock-log","POST",{...adjustment,qty:9999},409);
     assert.equal((await call("/clinic/batches"))[0].stock,batch.stock-1);
    });
    if (process.env.TEST_UI === "1")
      await t.test("Chrome checkout", async () =>
        require("./browser")("http://127.0.0.1:" + server.address().port),
      );
    await t.test(
      "Owner password change invalidates previous sessions",
      async () => {
        assert.equal((await call("/users/login-options")).emailReset, false);
        const newPassword = require("node:crypto").randomUUID();
        const current_password = process.env.INIT_ADMIN_PASSWORD;
        await call("/users/changepassword", "PUT", {
          current_password,
          newPassword,
        });
        await call("/users/staff", "GET", undefined, 401);
        const login = (password, status) =>
          call(
            "/users/login",
            "POST",
            { usernameOrEmail: "admin", password },
            status,
          );
        await login(current_password, 401);
        token = (await login(newPassword, 202)).token;
        await call("/users/staff");
 const password=newPassword;
 const {secret}=await call("/users/mfa/setup","POST",{password});
 const {TOTP}=require("otpauth");const totp=new TOTP({secret});const otp=totp.generate();
 await call("/users/mfa/enable","POST",{password,otp});
 await call("/users/staff","GET",undefined,401);
 await login(password,403);
 await call("/users/login","POST",{usernameOrEmail:"admin",password,otp},403);
 token=(await call("/users/login","POST",{usernameOrEmail:"admin",password,otp:totp.generate({timestamp:Date.now()+30000})},202)).token;
 assert.equal((await call("/users/mfa")).enabled,true);
      },
    );
  },
);
