# Clinic management

The React website and Express API run separately. Development and integration checks use Node.js 22, npm, MySQL 8 and Chrome. The clinic calendar runs in India Standard Time and bills use INR.

## Online deployment

See [the Linux deployment guide](deploy/README.md) for a fresh MySQL server, clinic owner, persistent uploads and an HTTPS website using Docker Compose. The online build uses a same-origin API under `/api/`. Keep local configuration and uploaded records out of the deployment. The online installation is independent of the Windows profile.

## Persistent clinic on one Windows computer

With a configured local profile, run `npm --prefix backend run clinic` from the project root and open [staff login](http://localhost:5173/login). Keep that terminal open. Stop with Ctrl+C. The same clinic is used after restarting. The API and website listen on localhost and MySQL uses a Windows named pipe with TCP disabled.

For development, stop the combined server first. Run `npm --prefix backend start` and `npm --prefix frontend run dev` in separate terminals. Both modes need port 4000 for the API. Use the URL printed by Vite for the website. The local clinic accepts localhost ports 5173 and 5174. If nodemon reports `EADDRINUSE`, stop the other server and enter `rs` in the nodemon terminal.

For a **new installation only**, install the dependencies and build the frontend with the commands below through `npm --prefix frontend run build`. Then run `npm --prefix backend run setup:local` once. This requires MySQL Server 8 on PATH. Setup creates an empty database, replaces the backend .env configuration and leaves any previous server untouched. It does not revoke old credentials. The account for API queries has only SELECT, INSERT, UPDATE and DELETE on this database. Run `npm --prefix backend run migrate` when schema updates are needed.

Setup prints the location of `First-login.txt` under `%LOCALAPPDATA%\ClinicManagement\<profile>`. Sign in as `clinic_owner`, change the password under **Account settings**, then delete that file. No staff, doctors, prices or recovery email are preconfigured. Email reset is disabled for this local mode. Save the new password securely.

Keep the profile private. It contains credentials, MySQL files and private clinical documents. Use a separate Windows account for anyone who should not have access to those files. Stop the clinic and MySQL before backing up the whole folder to protected storage. Keep the profile name from `backend/.env` for recovery. Public uploads are in `backend/uploads`. Test restoration separately before entering real patient data. Run `npm --prefix backend run verify:local` with the clinic stopped to check connectivity and account permissions.

## Try the clinic without connecting to a real database

Run these commands from the repository root in PowerShell. MySQL Server 8 must provide `mysqld` on PATH. Use free localhost ports 4000 and 5173. The frontend's VITE_API_BASE_URL must be http://localhost:4000/ for the demo and browser test.

```powershell
npm --prefix backend ci
npm --prefix frontend ci --legacy-peer-deps
$env:VITE_API_BASE_URL = "http://localhost:4000/"
npm --prefix frontend run build
npm --prefix backend run demo
```

Open [staff login](http://localhost:5173/login). The terminal prints the username and a one-session password. The [public booking form](http://localhost:5173/book-appointment) uses the same temporary database. Use synthetic records only. Press Enter in the terminal to stop the demo. Each launch makes a new database and temporary document directory. Public website uploads still go to the normal media folders.

The demo inserts example prices so that checkout can be tried immediately. These are demonstration values only. The migration does not install these prices.

## First use

1. In **Doctor directory**, create or activate the doctors who accept bookings. Under **Doctor hours**, enter date-specific changes or days off before taking bookings. The default schedule is 09:00–21:00 IST in 30-minute slots. Review this default before going live.
2. In **Staff**, create separate logins for reception, doctors, accounts, pharmacy and lab staff. A doctor login and a bookable directory listing are separate records. Access is clinic-wide within each role.
3. In **Prices & services**, set the active consultation rate and add medicines, diagnostic tests and procedures. Include strength in a medicine name and use the actual sales unit. The consultation rate applies to new bookings. Admins can adjust a draft visit fee.
4. Enter batches in **Pharmacy stock** for medicines managed in-house. With no recorded batches a medicine can be billed without inventory tracking. After the first batch, a valid lot is required. Draft charges reserve units. Removing a draft charge restores them.
5. For an online booking, confirm patient identity at reception before entering clinical data. Verify the new patient or select a confirmed existing chart. Do not use a shared family phone as the patient identifier. Open **Appointments** to check in, then use **Queue** to call the patient.
6. Save notes, complaints, medicines, tests and follow-up dates in the visit. Finalizing locks clinical notes and orders. Lab staff can enter results in **Laboratory**. A doctor or administrator reviews them. Reports are text entries. Private prescription attachments accept JPEG, PNG and PDF up to 5 MB.
7. At checkout, confirm items supplied by the clinic and add quantities. Orders alone do not generate charges. Review the draft and any admin discount before issuing. Issued invoices preserve prices. Record each cash or online payment separately. Provide a reference for online payments and a reason for refunds. Refunds reverse collections and reopen the balance. They do not cancel the invoice or return physical goods.
8. Review **Outstanding bills**, **Expenses** and **Stats and reports**. The date range applies separately to visit dates, invoice issue dates, collection dates and expense dates. Collections are net of refunds. The outstanding figure on the report is the current balance of invoices issued in the selected period. Follow-ups are a manual work list.

## Configure an installation

Use a separate staging database first. Back up the database and both public and private uploads. Test restoring them. Keep credentials out of Git. Replace any credentials previously stored in repository history, including database, email and token-signing secrets. Prior commits containing prescription uploads need a coordinated repository-history review.

- Create a MySQL database using utf8mb4. Use InnoDB and a dedicated database user. Supply backend variables using [backend/.env.example](backend/.env.example). Choose a new random JWT_SECRET. Enable verified DB_TLS for a remote MySQL endpoint that supports TLS. For local development set CLINIC_ORIGINS to the frontend origin. Configure EMAIL_USER and EMAIL_PASS for the existing Gmail SMTP transport if email reset is required.
- Set CLINIC_DOCUMENTS to a persistent private directory outside the public web root. The default is backend/private. Legacy prescription files remain under backend/uploads/prescriptions for authenticated retrieval. Do not publish that directory through a reverse proxy. The Docker image excludes both directories. Mount persistent storage for both where required.
- Configure the frontend using [frontend/.env.example](frontend/.env.example). Use a full API base URL with the trailing slash. Build with `npm --prefix frontend run build`. Serve frontend/dist with SPA fallback to index.html.
- For an empty users table, set INIT_ADMIN_EMAIL and INIT_ADMIN_PASSWORD (12 or more characters) for migration. Optionally set INIT_DOCTOR_NAME. Clear these bootstrap variables afterward. Existing administrators use their existing login. Legacy plaintext passwords are upgraded to bcrypt on successful sign-in.
- After reviewing the target database, run `npm --prefix backend run migrate`. Start the API using `node app.js` from the backend directory. Use `npm --prefix frontend run dev` for local development.

### Existing installations

[The migration](backend/migrate.js) uses [schema.sql](backend/schema.sql). The earlier SQL dump was empty. The migration creates missing tables and leaves existing column definitions unchanged. Compare legacy column types, nullability, status values, record IDs, indexes and character collations against the schema on staging. Verify that password fields fit bcrypt hashes, that optional patient fields allow nulls, that a shared mobile number is permitted, and that currency fields support two decimals. The migration is not an automatic conversion for arbitrary earlier schemas.

Legacy cash and online totals become opening receipts dated to the appointment when exact payment timestamps are unavailable. Existing test orders are brought into the lab work list. No historical invoice numbers, stock movements, refunds, prices or patient merges are inferred. Review unresolved historic visits and reconcile opening receipts, duplicate charts and lab stages before rollout. Re-running migration skips previously imported receipts. To roll back, restore the pre-migration backup and previous application release together.

## Verification

```powershell
npm --prefix frontend run build
$env:TEST_UI = "1"
npm --prefix backend test
Remove-Item Env:TEST_UI
```

The test runner creates a disposable MySQL instance with TCP disabled and uses an isolated named pipe on Windows. Chrome runs headlessly with synthetic data and network requests limited to local test servers. Omit TEST_UI for API tests only. No existing clinic database is needed. Use [the test source](backend/test/workflow.test.js) for the covered scenarios.

Set `$env:TEST_RESPONSIVE = "1"` alongside TEST_UI to check the admin routes, forms, report tabs, mobile menu and dialogs at phone, tablet and desktop sizes. The layout checks use the built frontend and save screenshots under `backend/node_modules/.cache/clinic`.

### Online package checks from the source checkout

Use a local Docker engine. The browser check uses the same-origin build. The Docker check uses a random temporary Compose project with unpublished ports and removes its test volumes afterward. It checks the Caddy configuration, initial installation, login and restart without applying for a real certificate.

```powershell
$env:VITE_API_BASE_URL = "/api/"
npm --prefix frontend run build -- --outDir dist-online
$env:TEST_UI = "1"
node backend/test/sandbox.js --online
Remove-Item Env:TEST_UI, Env:VITE_API_BASE_URL
docker build -t clinic-online-app:local .
node backend/test/docker.js
```

## Scope

Payments are manual records. There is no payment gateway or automated reconciliation. The workflow does not send follow-up messages, integrate laboratory equipment, provide complete purchase and return accounting, or calculate tax. Verify clinic-specific invoices, authorization requirements, prescription layout, backups and retention with the clinic before production use.
