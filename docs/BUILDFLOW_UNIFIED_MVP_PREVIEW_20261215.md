# BuildFlow Unified Market MVP Preview

**Candidate date:** 15 December 2026  
**Candidate branch:** `integration/unified-market-mvp-preview`  
**Source commit:** `9cf3b43d58e7a813ee43cd5923d4c67e3987f9df`  
**Parent implementation:** Draft PR #40, stacked on Draft PR #39  
**MVP baseline:** PR #35 integration commit `b3ade92977515b1b623f34cf4924076bb8572ed8`

## Reconciliation result

The BIM viewer branch already contains the first-market MVP integration baseline. The comparison from the MVP baseline to the current BIM viewer head is ahead by 201 commits and behind by zero commits. No duplicate copy of the MVP files is required.

The candidate therefore brings together the existing market MVP and the current BIM workspace/viewer implementation in one branch and one Vercel project.

## Failed-run disposition

- The earlier failed viewer deployment at `edcd79634bbb1efe20af0a301bd369ee1e7a83f3` is superseded by later changes on the current BIM viewer branch.
- The current BIM viewer head `9cf3b43d58e7a813ee43cd5923d4c67e3987f9df` has a successful GitHub Actions CI run (#453).
- Draft PR #41 is based on the older failed commit and its proposed Fragments persistence flow is not being imported. The current implementation intentionally keeps IFC conversion session-local pending a trusted processing mechanism.
- The repair-branch Preview is not evidence that its code should replace the newer viewer implementation.

## Scope included

- Existing first-market MVP construction workflows from PR #35.
- BIM workspace, IFC register, viewer, model-linked issues and BCF exchange from PRs #39 and #40.
- Review-only quantity preview and human-reviewed BOQ/schedule suggestions.
- Existing cross-workflow integration register and acceptance documentation.

## Release boundaries

- No production merge or deployment.
- No Supabase migration or storage-policy change.
- BIM uploads and persisted BIM workflows remain gated on an authorised development migration and authenticated RLS/storage acceptance.
- Client sharing remains disabled pending its own permission tests.
- Real IFC/BCF fixture acceptance and authenticated end-to-end workflow tests remain outstanding.

## Preview acceptance

A successful Vercel Preview and fresh CI run on this candidate branch are required before calling it the unified Preview candidate. A build alone does not establish authenticated workflow acceptance or pilot readiness.
