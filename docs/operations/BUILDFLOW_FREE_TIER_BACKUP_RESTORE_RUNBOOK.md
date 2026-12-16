# BuildFlow Main — Free-plan Backup and Restore Runbook

**Current target:** BuildFlow Main (`amqknbijdjpcapwkeyyh`)
**Current organisation plan:** Free
**Status:** Procedure prepared; no backup export or restore has been performed by this runbook.

## Important plan constraints

- Supabase's hosted daily database backups are included on Pro, Team and Enterprise plans, not the Free plan.
- Supabase recommends regular logical exports for Free-plan projects using the Supabase CLI `db dump` workflow.
- A database backup does not include the actual objects stored through Supabase Storage; it contains Storage metadata only. BIM source IFC files, documents and other uploaded objects therefore need a separate protected object-backup procedure.
- Point-in-Time Recovery is a paid add-on for eligible paid plans and is not part of the current Free-plan baseline. Do not enable it without a separate cost decision.

## Safe operating procedure

1. **Before any schema migration or release:** create a fresh logical database export using the currently supported Supabase CLI workflow; record date/time, project reference, CLI version, export file size and checksum.
2. **Protect the export:** store it outside the live Supabase project in an access-controlled location; never commit it to GitHub, attach it to a public issue, or include secrets.
3. **Protect uploaded objects separately:** maintain an inventory and secure copy of required Storage objects and metadata. Confirm private bucket paths, file counts and checksums; do not assume a database dump protects object bytes.
4. **Restore rehearsal:** restore the export into an isolated Development project/branch only. Never rehearse by restoring over BuildFlow Main.
5. **Verify restoration:** compare migration history, key table counts, constraints, RLS enablement/policies, private storage metadata, and a sample of restored object bytes/checksums. Run a minimal authenticated sign-in and tenant-scope smoke test against the restored target.
6. **Record recovery evidence:** document restore start/end, errors, data-loss window, missing objects, post-restore checks, and the person approving the rehearsal.
7. **Production recovery:** any restore of BuildFlow Main requires explicit approval, a planned downtime window and a fresh recovery decision. Do not run a restore automatically.

## Immediate release-gate status

- Logical database export: **not yet evidenced**.
- Off-site protected copy: **not yet evidenced**.
- Storage object backup: **not yet evidenced**.
- Isolated restore rehearsal: **blocked** until a Development target is available.
- Recovery evidence: **pending**.

## Official references

- Supabase Database Backups: https://supabase.com/docs/guides/platform/backups
- Supabase CLI database dump: https://supabase.com/docs/reference/cli/supabase-db-dump
- Supabase Point-in-Time Recovery usage and pricing: https://supabase.com/docs/guides/platform/manage-your-usage/point-in-time-recovery
