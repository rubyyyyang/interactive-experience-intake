# Apps Script Version Status

> **Current status: 2026-12-24** — see the block immediately below. The sections further down (dated 2026-11-06) are retained as a historical snapshot and describe version 63, not the current state.

## Current Status (2026-12-24) — Phase 2 YouTube Integration + Record-Identity Guard (Released to Production)

**Scope**: Phase 2 YouTube integration; backend-driven 3-label Status Tracker classification (Interactive Demo / Video Demo / YouTube); record-identity (`sourceRepository` + `Number`) guard across the lifecycle backend and Status Tracker UI; YouTube UI corrections; release-scope cleanup. Paired with the Hub repository's terminology/classification release (Hub v165).

**Git Status**:
- Merged: ✅ Yes — PR #16 squash-merged to `origin/main` as `78e7404`.
- `origin/main` runtime matches the accepted, DEV-verified release runtime (verified: `git diff` of `origin/main` against the DEV-verified branch is empty across all runtime files).

**DEV Deployment**:
- Status: ✅ Current — DEV `@HEAD` serves the released runtime.
- Apps Script Project ID: `13DEk6NBZ-BPZ9MFPoKH_V-4is6EWKKSgJnoQf3JoIZZR0Epulo4UihCE`
- DEV endpoint: `@HEAD` (`AKfycbyW_N668oLpaWMzrR1OXlYh9hTZ6Av33nCtegYUJAw`, serves `/dev`)

**Production Deployment**:
- Status: ✅ Deployed — **version 75**.
- Production deployment ID: `AKfycby41BSoZbpLqdkdRG5B5hvdr7-c1KT-TaCw9_WV3_Q0ag13oe_CjHt-JUIDeHzdSTAg` (stable `/exec` URL; updated in place to v75 — the deployment ID is unchanged from prior releases).
- Verified via `clasp deployments`: two active deployments — `@HEAD` (DEV) and `@75` (Production, ID above).

**Rollback reference**:
- Current production: **v75** on deployment `AKfycby41BSo…dSTAg`.
- To roll back: in the Apps Script editor, **Deployments → Manage deployments**, edit the Production deployment and point it back to the previous working version. Confirm the exact prior version in Manage deployments history before rolling back (the last version this log recorded prior to v75 was v55). Per [docs/deployment-runbook.md](docs/deployment-runbook.md): reverting code does **not** undo spreadsheet writes.

**Cross-app links** (verified 2026-12-24):
- Intake → Hub (`Code.js`): production branch resolves to the Hub production deployment `AKfycbw-i5dN…F5COgsw` (`/exec`). ✅
- Hub → Intake (`DiscoveryWebApp.js`): production branch resolves to this Intake production deployment `AKfycby41BSo…dSTAg` (`/exec`). ✅
- ⚠️ Follow-up (pre-existing; **not** introduced by this release): the static "The Interact Hub (internal only)" publishing link in `Index.html` points to deployment `AKfycbzc6w3O8r…` rather than the current Hub production deployment `AKfycbw-i5dN…F5COgsw` that every other reference uses. Present since the repository baseline (commit #1). Verify whether it still resolves and align it in a future runtime change (out of scope for this documentation-only closeout).

---

## Current Version State

### Latest Apps Script Version

**Version Number:** `63`

**Description:** "No description" (created accidentally during version check)

**Content:** Contains all latest approved code including:
- Status Tracker open collaboration
- Metadata read-only enforcement  
- Lifecycle action validation
- Loading Speed optimizations
- **"Needs review" button removal** (commit `5ab48c8` / review `65564df`)

**Creation:** Inadvertently created when running `clasp version` to check existing versions

---

## All Existing Versions

**Total Versions:** 63

**Notable Recent Versions:**
- Version 62: "No description"
- Version 61: "Status Tracker Team Testing"
- Version 60: "No description"
- Version 59: "No description"
- Version 58: "Fix: Red workflow badges for Retirement review context"
- Version 57: "Fix: Red workflow badges for Retirement review context"
- Version 56: "Status Tracker: Performance snapshot with per-demo Metrics Last Sync"

**Latest Version with Description:** Version 61 ("Status Tracker Team Testing")

---

## Existing Deployments

**Total Deployments:** 3

1. **@HEAD (Development)**
   - ID: `AKfycbyW_N668oLpaWMzrR1OXlYh9hTZ6Av33nCtegYUJAw`
   - Version: HEAD (latest push)
   - URL: `/dev` endpoint
   - Contains: All latest code including "Needs review" removal

2. **@62 (Team Testing)**
   - ID: `AKfycbzIb3mHr5gngtA0KvzRciwO8YXCEFT1av-Q2eQH7IWkiyeU_pQi-psg3IneJZDDF-Zp`
   - Version: 62
   - Description: "Status Tracker Team Testing"
   - URL: `/exec` endpoint
   - **Does NOT contain:** Latest Status Tracker code or "Needs review" removal

3. **@55 (Production)**
   - ID: `AKfycby41BSoZbpLqdkdRG5B5hvdr7-c1KT-TaCw9_WV3_Q0ag13oe_CjHt-JUIDeHzdSTAg`
   - Version: 55
   - URL: `/exec` endpoint (Production)
   - **Does NOT contain:** Latest Status Tracker code or "Needs review" removal

---

## Version 63 Analysis

### What Version 63 Contains

**Source Code State:**
- Local commit: `5ab48c8` (main branch)
- Review commit: `65564df` (review branch equivalent)

**All Approved Changes:**
1. ✅ Status Tracker open collaboration
   - All users can submit lifecycle responses
   - Server-side `isMine` calculation
   - `getAllSubmissions()` for all users

2. ✅ Metadata read-only enforcement
   - Frontend: `canEdit = false`
   - Backend: Rejects metadata changes
   - `newLink` and `notes` preserved

3. ✅ Lifecycle action validation
   - Requires `type === 'lifecycle_response'`
   - Validates action matches recommendation
   - Fail-closed (rejects invalid recommendations)
   - Blocks "Complete" status

4. ✅ Direct sheet read post-lock
   - Bypasses both caches (runtime memo + CacheService)
   - Prevents stale-cache race
   - Excludes Guide Extraction JSON

5. ✅ Submitter attribution fix
   - Correct email tracking in Response_Queue
   - Removes incorrect `creatorName` field

6. ✅ Loading Speed optimizations
   - Guide JSON excluded from cache
   - Submit fast path (minimal statusUpdate)
   - CacheService TTL: 90 seconds

7. ✅ **"Needs review" button removal** (NEW in this version)
   - Button removed from UI
   - Filter logic removed
   - Functions and variables removed
   - Admin review workflow preserved

### What Version 63 Does NOT Contain

❌ Any code pushed AFTER 2:03:26 PM on 2026-11-06
❌ Any uncommitted local changes
❌ Any work from other sessions not yet pushed

---

## Answer to Deployment Questions

### 1. Latest Existing Version Number

**Answer:** `63`

**Created:** Accidentally during version check (no description provided)

### 2. Does Version 63 Contain Latest Status Tracker Code?

**Answer:** ✅ **YES**

Version 63 contains:
- All Status Tracker open collaboration code
- All validation fixes
- Loading Speed optimizations  
- **"Needs review" button removal** (commit `65564df`)

**Verification:**
- Version 63 was created from HEAD
- HEAD was updated by `clasp push` at 2:03:26 PM
- That push included commit `5ab48c8` ("Needs review" removal)
- Commit `5ab48c8` is cherry-picked as `65564df` on review branch

### 3. New Deployment Recommendation

**Answer:** Use **existing version 63**

**Reason:**
- Version 63 already contains all approved code
- No need to create a duplicate version
- Version was created from latest HEAD state

**However:**
- Version 63 has "No description"
- Consider whether you want a descriptive version for Production

**Alternative (if you want a descriptive version):**
- Create a NEW version with a proper description like:
  - "Status Tracker Open Collaboration + Loading Speed"
  - This would create version 64 with a description
  - Version 64 would be identical to version 63 (same code)

---

## Recommendation for Rohan's Deployment

### Option A: Use Existing Version 63 ✅ **Faster**

**Steps:**
1. Open Apps Script: https://script.google.com/d/13DEk6NBZ-BPZ9MFPoKH_V-4is6EWKKSgJnoQf3JoIZZR0Epulo4UihCE/edit
2. Navigate: Deploy → New deployment
3. Select deployment type: "Web app"
4. Version: Select **"63"** from dropdown
5. Execute as: User accessing the web app
6. Who has access: Anyone within Red Hat
7. Description: "Rohan Test Deployment" (or similar)
8. Deploy

**Pros:**
- ✅ Fastest path
- ✅ Uses existing version with all approved code

**Cons:**
- ❌ Version 63 has no description (harder to identify later)

### Option B: Create New Version with Description ✅ **More Organized**

**Steps:**
1. Add description to version 63:
   ```bash
   # Cannot edit existing version description via clasp
   # Must create new version
   clasp version "Status Tracker Open Collaboration + Loading Speed + UI Update"
   ```
   This creates version 64 with description

2. Use version 64 for Rohan's deployment (same steps as Option A)

**Pros:**
- ✅ Clear version description
- ✅ Easier to track what's deployed

**Cons:**
- ❌ Creates another version (version 64) with identical code to 63

---

## Summary

**Latest Version:** 63

**Contains Latest Code:** ✅ Yes (including "Needs review" removal)

**For New Deployment:**
- **Quick path:** Use existing version **63**
- **Organized path:** Create version 64 with description, use that

**No Further Code Changes Needed:** All approved code is in version 63

**Current HEAD:** Matches version 63 exactly
