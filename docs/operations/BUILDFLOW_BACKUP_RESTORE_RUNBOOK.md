# BuildFlow Main — backup and recovery runbook

**Status:** Prepared for execution; no backup export or restore rehearsal has been performed yet.  
**Target:** BuildFlow Main (`amqknbijdjpcapwkeyyh`)  
**Current hosting plan:** Free  
**Database:** PostgreSQL 17.11.0.018  
**Owner:** BuildFlow project owner

## 1. Current recovery position

BuildFlow Main is the sole active Supabase backend. The organisation is on the Free plan.

Supabase's current backup documentation states that automatic daily database backups are provided for Pro, Team and Enterprise projects. Free-plan projects should regularly export their data with the Supabase CLI and keep off-site backups. Point-in-Time Recovery and restore-to-new-project workflows are paid-plan capabilities.

Therefore, BuildFlow must not be treated as having a verified automatic daily backup or point-in-time recovery arrangement. The runbook below is the no-new-hosted-resource route for creating a manual export.

Official references:
- [Supabase database backups](https://supabase.com/docs/guides/platform/backups)
- [Supabase CLI database dump](https://supabase.com/docs/reference/cli/supabase-db-dump)
- [Supabase backup and restore using the CLI](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore)

## 2. Manual database export (Windows PowerShell)

Run this on a trusted Windows computer with Docker Desktop running and the Supabase CLI available (the CLI can also be invoked with `npx supabase`).

1. In the Supabase Dashboard, open BuildFlow Main and select **Connect**. Copy the **Session pooler** connection string. Obtain the database password from the project owner/password manager; do not paste it into chat, GitHub, source files, or this runbook.
2. Open PowerShell in a private backup folder outside the BuildFlow repository. Create a dated folder, for example:

   ```powershell
   $backup = Join-Path $HOME ("BuildFlow-Backups\Main-" + (Get-Date -Format "yyyyMMdd-HHmm"))
   New-Item -ItemType Directory -Force -Path $backup | Out-Null
   Set-Location $backup
   ```

3. Enter the connection string without echoing it to the terminal:

   ```powershell
   $secure = Read-Host "Paste the BuildFlow Main session-pooler connection string" -AsSecureString
   $env:DATABASE_URL = [System.Net.NetworkCredential]::new("", $secure).Password
   ```

4. Export database roles, schema and application data separately:

   ```powershell
   npx supabase db dump --db-url $env:DATABASE_URL -f roles.sql --role-only
   npx supabase db dump --db-url $env:DATABASE_URL -f schema.sql
   npx supabase db dump --db-url $env:DATABASE_URL -f data.sql --use-copy --data-only -x "storage.buckets_vectors" -x "storage.vector_indexes"
   ```

5. Confirm the three files exist and are non-empty. Record their sizes and creation time. Remove the connection string from the current PowerShell process:

   ```powershell
   Get-Item roles.sql, schema.sql, data.sql | Select-Object Name, Length, LastWriteTime
   Remove-Item Env:DATABASE_URL
   ```

6. Encrypt the backup folder and store at least one copy outside the computer. Do not commit backup files to GitHub. Keep access limited to the project owner.

## 3. What this export does not prove or include

A read-only inventory on 16 December 2026 found one private Storage bucket, `project-documents`, containing one object. This is only an inventory snapshot, not a backup; refresh it immediately before the export and separately copy the actual object bytes. The CLI dump applies Supabase-specific filtering and excludes Supabase-managed schemas such as Auth and Storage. A database dump does not include the actual objects stored through the Storage API. Project-level Auth settings, API keys, Edge Function secrets, deployed Edge Functions, OAuth provider configuration, and Vercel environment variables also need separate controlled records or exports.

Consequently, the three SQL files are an important application-database backup, **not a complete, independently restorable copy of the entire BuildFlow service**.

Before pilot release, the recovery pack must also contain:
- An inventory of Storage buckets and a separate protected copy of required project files (especially uploaded project documents and BIM source/derivative files).
- A record of Auth settings and identity-provider configuration, without recording passwords, service-role keys, or other secrets in the repository.
- The deployed Edge Function source/version inventory and a secure record of required secret names (not their values).
- The Vercel project/environment configuration inventory, with secret values kept in the provider's secret store.
- A current database migration ledger and the reviewed source-reconciliation record.

## 4. Restore rehearsal — local only

A restore rehearsal must use a disposable local Supabase environment, not BuildFlow Main and not the Production deployment. The local environment must be isolated from external integrations before any restored data is loaded.

A successful rehearsal must verify:
- SQL imports complete without errors.
- Key application tables and expected row counts are present.
- RLS is enabled and the expected policies, functions and triggers exist.
- Auth and Storage omissions are understood and their separate recovery steps are documented.
- The application can connect to the restored local environment using local-only credentials.
- The rehearsal does not send email/WhatsApp messages, trigger payments, call external integrations, or alter live records.

Do not use `supabase db push`, `supabase migration up`, `apply_migration`, or any Production migration command as part of a backup or restore rehearsal. Do not restore over BuildFlow Main.

## 5. Release gate and evidence

| Item | Current state |
|---|---|
| Supabase plan confirmed | Free |
| Automatic daily backup entitlement confirmed | Not available on current plan, per Supabase documentation |
| Manual SQL export created | Not yet performed |
| Storage objects backed up | Not yet performed |
| Auth/configuration recovery pack | Not yet completed |
| Local restore rehearsal | Not yet performed |
| Production restore | Not authorised; must not be used for rehearsal |

**Release rule:** Checkpoint 7 backup/recovery assurance remains incomplete until a dated manual export exists, Storage/Auth/configuration recovery is accounted for, and a local restore rehearsal has passed. Do not claim backup readiness from the existence of this runbook alone.
