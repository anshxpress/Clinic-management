const router = require("express").Router();
const { pool, route, date, check } = require("../lib/clinic");
router.get(
  "/:type",
  route(async (req, res) => {
    const args = [date(req.query.from), date(req.query.to)];
    check(args[0] <= args[1], "Invalid report range");
    const query = async (sql) => (await pool.query(sql, args))[0];
    const visits =
      " FROM appointments WHERE isActive=1 AND DATE(appointment_date) BETWEEN ? AND ? ";
    const receipts =
      " FROM clinic_payments WHERE DATE(paid_at) BETWEEN ? AND ? ";
    switch (req.params.type) {
      case "appointments":
        return res.json(
          await query(
            "SELECT DATE(appointment_date) label,COUNT(*) count" +
              visits +
              "GROUP BY label ORDER BY label",
          ),
        );
      case "peak-hours":
        return res.json(
          await query(
            "SELECT DAYNAME(appointment_date) day,HOUR(COALESCE(STR_TO_DATE(REPLACE(SUBSTRING_INDEX(appointment_time,' to ',1),'.',':'),'%h:%i %p'),STR_TO_DATE(SUBSTRING_INDEX(appointment_time,' to ',1),'%H:%i'))) hour,COUNT(*) count" +
              visits +
              "GROUP BY day,hour",
          ),
        );
      case "revenue":
        return res.json(
          await query(
            "SELECT DATE(paid_at) date,SUM(amount) amount" +
              receipts +
              "GROUP BY date ORDER BY date",
          ),
        );
      case "overview": {
        const status = await query(
          "SELECT status,COUNT(*) count" + visits + "GROUP BY status",
        );
        const [payments] = await query(
          "SELECT COALESCE(SUM(amount),0) totalRevenue,COALESCE(SUM(IF(method='Cash',amount,0)),0) cash,COALESCE(SUM(IF(method='Online',amount,0)),0) online,COALESCE(SUM(IF(amount<0,-amount,0)),0) refunds" +
            receipts,
        );
        const [invoices] = await query(
          "SELECT COALESCE(SUM(total),0) billed,COALESCE(SUM(discount),0) totalDiscount,COALESCE(SUM(total-COALESCE((SELECT SUM(amount) FROM clinic_payments p WHERE p.appointment_id=i.appointment_id),0)),0) outstanding FROM clinic_invoices i WHERE DATE(issued_at) BETWEEN ? AND ?",
        );
        const [expenses] = await query(
          "SELECT COALESCE(SUM(amount),0) expenses FROM clinic_expenses WHERE spent_on BETWEEN ? AND ?",
        );
        return res.json({
          ...payments,
          ...invoices,
          ...expenses,
          status,
          totalAppointments: status.reduce((n, row) => n + row.count, 0),
        });
      }
      default:
        return res.sendStatus(404);
    }
  }),
);
module.exports = router;
