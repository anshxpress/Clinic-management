# Online clinic installation

This package is for a fresh Linux server. It does not contain a live site, passwords, local configuration, database files or previously uploaded records. Keep the package private. The public pages, contact information, images and print templates retain the original clinic branding. Review and replace them before publishing for a different practice.

## First installation

1. Use a clean Linux host with Docker Engine, the Docker Compose plugin with `--wait` support, Bash and OpenSSL. Choose a domain you control and point it at the server. Allow inbound HTTP and HTTPS on ports 80 and 443. Keep MySQL and port 4000 private. Reserve the Compose project name `clinic-online` for this installation.
2. Extract the archive into a dedicated directory. From that directory, run the command below with your actual hostname. Running the installer will start the web server and make the site reachable. The hostname in this example is a placeholder.

   ```bash
   bash deploy/setup.sh clinic.example.org
   ```

3. Enter a new unique owner password twice at the hidden prompt. Use at least 12 characters and at most 72 UTF-8 bytes. Store it in a password manager. The initial username is `anshulgupta@admin`. It is a username only. No mailbox is attached and email recovery is disabled.
4. Check `https://clinic.example.org/healthz` for HTTP 200 and sign in at `https://clinic.example.org/login` from a second device. Check the browser's HTTPS indicator. Confirm the dashboard is empty. Add a doctor, schedule, prices and separate staff accounts before accepting appointments.

MySQL and the app use separate persistent volumes. Only Caddy publishes ports. The setup job uses a generated MySQL root password. The running app uses its own database account and signing key. The installer refuses to adopt unrelated database tables or a mismatched storage volume. Re-running the installer applies schema updates and preserves the existing owner password.

Optional configuration in `deploy/private/site.env`:

- `CLINIC_OWNER`: overrides the default initial username (`anshulgupta@admin`) before first installation.
- `EMAIL_USER` and `EMAIL_PASS`: optional Gmail SMTP credentials to enable password reset emails; both default to empty (disabled).

## Operations

From the extracted directory use the same Compose project and configuration for subsequent commands.

```bash
docker compose --env-file deploy/private/site.env -f deploy/compose.yaml ps
docker compose --env-file deploy/private/site.env -f deploy/compose.yaml logs --tail 50 app edge
docker compose --env-file deploy/private/site.env -f deploy/compose.yaml stop
docker compose --env-file deploy/private/site.env -f deploy/compose.yaml start
```

Before updates (and on a regular schedule), stop writes (`stop app edge`) if a completely quiet snapshot is required, then run the backup script to dump MySQL, archive the `files` volume (including `.clinic.json` and `uploads/private`), copy `deploy/private`, and verify archive integrity and SHA-256 checksums:

```bash
bash deploy/backup.sh
# Or store outside deploy/private/backups:
bash deploy/backup.sh /path/to/protected-backups
```

Keep the original volumes paired and copy verified backups off-host to protected storage. Restore and verify a backup on an isolated server before using real records. Do not remove the volumes or replace the private directory. When updating, retain that directory and re-run the same installer with the original hostname. The password prompt runs on first installation only.

Review staff permissions, server access, logs, backup retention, patient data handling and public website content before going live. HTTPS issuance, DNS and external access must be checked on the destination host.
