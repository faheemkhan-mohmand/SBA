# Source archive import

The uploaded `SBA-Portal-Community-v2.1(1).zip` was verified against this repository on 2026-12-10.

- Archive SHA-256: `3b00962c348bfc1af1860c42e67183648014b030d67c2f988a224b75b7c2de31`
- ZIP entries: 198 total, including directory entries
- Files: 117; all are present in the repository with identical contents

This record marks the verified archive import. No application files needed content changes.

## v3.0 uploaded archive

The uploaded `SBA-main-v3.0.zip` was verified and imported on 2026-12-10.

- Archive SHA-256: `e41272ea0b5cb4b8ed55ca8f99a341a14bea2e5d57c35bc8232452b80c1fe4eb`
- ZIP entries: 200 total (119 files and 81 directory entries)
- All 119 files were copied into the repository root with byte-identical contents; the exact ZIP is stored at `archive/SBA-main-v3.0.zip`.
- Its `supabase/policies.sql` is already applied to the Supabase project named `SBA`: the `sba_rls_policies` migration is recorded, RLS is enabled on the target tables, and the five read-only policies match. It was not rerun to avoid duplicate-policy errors.
