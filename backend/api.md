# Clinic API

Use the JSON API on the configured backend origin. Staff requests include an Authorization header with the bearer token returned by POST /users/login. The staff role and active account are checked on the server. Errors on the clinic routes include a message and an HTTP error status.

## Public appointments

- GET /appointment/doctor/all returns available doctors.
- GET /appointment/slots?doctor=ID&date=YYYY-MM-DD returns available half-hour slots in IST.
- POST /appointment/create-appointment-by-user receives patientName, mobile, optional email, doctor_id, date and time. Use an exact returned time slot. A conflict returns HTTP 409. Reception confirms identity from the visit.

## Staff appointments

- GET /appointment?page=1&limit=50 supports search, date, doctor and status.
- GET /appointment/patient-search?query=TEXT returns candidates for explicit selection. GET /appointment/history/patient/:patientId retrieves chart history.
- POST /appointment/createappointment uses doctor_id, appointment_date, appointment_time, status and either patient_id or new patient fields. PUT /appointment/:id updates visit details. DELETE archives eligible visits.
- GET /appointment/:id returns role-appropriate visit information.
- PATCH /appointment/:id/verify accepts patient_id. PATCH /appointment/:id/status and /next-visit accept status and next_visit respectively.
- PUT /appointment/:id/notes accepts history, allergies, vitals, diagnosis, advice and optional sign.
- GET and POST /appointment/:id/complaints, /tests and /medications list or add orders. PUT and DELETE append the entry ID to the corresponding collection path.
- POST /appointment/:id/upload-prescription accepts multipart field prescription. GET /appointment/:id/documents lists versions. GET /appointment/:id/documents/:doc returns a private file, with latest as an alias for the most recent attachment.

## Billing

- GET and POST /billing/catalog list and create items. PUT /billing/catalog/:id updates a price or availability. GET /billing/catalog/:id/history lists revisions.
- GET /billing/:id returns the draft or issued invoice for a visit. GET /billing/:id/orders returns billable suggestions. PUT /billing/:id/fee accepts fee.
- POST /billing/:id/charges accepts item_id, quantity, optional source_id and batch_id. DELETE /billing/:id/charges/:line removes an unissued charge.
- POST /billing/:id/issue accepts expected (the exact subtotal string from the draft) and discount.
- POST /billing/:id/payments accepts amount, method (Cash or Online), reference, refund and a unique request_id. Reuse that request ID for retries of the same payment. This replaces the old appointment payment overwrite.
- GET /appointment/stats/overview, /appointments, /revenue and /peak-hours use from and to query parameters.

## Operations

GET /clinic/queue, /follow-ups, /schedule, /doctors, /dues, /expenses, /batches, /lab and /audit serve operational lists. POST to the corresponding collection for queue changes, availability, doctors, expenses, batch receipts or lab updates. Staff administration uses GET and POST /users/staff and PATCH /users/staff/:key. See the route handlers and integration tests for request fields and role checks.
