# Phase 3: Arcade AI Video Integration - Technical Discovery

**Baseline:** Commit 3869958 (Phase 2 YouTube acceptance complete)  
**Scope:** Arcade AI Video support via unified Intake entry point  
**Discovery Date:** 2026-12-05

---

## 1. Existing Reusable Components

### 1.1 Proven PoC: Test_Video_Understanding.js

**Verified working implementation** (not deployed, testing only):

**Components:**
- `uploadVideoToGemini_(videoBlob, displayName)` — Resumable upload to Gemini Files API
  - Uses `X-Goog-Upload-Protocol: resumable` with two-step upload
  - Returns file metadata with `name` and `uri`
  - Handles Apps Script header case-insensitivity
  
- `waitForVideoProcessing_(fileName)` — Poll file status until ACTIVE or FAILED
  - Max 60 attempts × 2s = 2 min timeout
  - Returns processed file metadata when state = ACTIVE
  
- `analyzeVideoWithGemini_(fileUri)` — Generate structured video analysis
  - Model: `gemini-3.5-flash`
  - Structured prompt requesting: summary, products, talking points, visual scenes, timestamps, use case, CTA
  - Response format: JSON (`responseMimeType: 'application/json'`)
  - Temperature: 0.1 for consistency
  
- `deleteGeminiFile_(fileName)` — Cleanup uploaded file (called in finally block)

- `generateMetadataFromVideoAnalysis_(videoAnalysis, videoUrl)` — Map video analysis to Intake metadata
  - Returns draft object matching existing `IA_Gemini.js` normalizeDraft structure
  - Includes confidence levels and fields_needing_creator_confirmation
  - Preserves tour_highlights pattern (repurposed for visual scenes)

**Test Results** (from PoC logs):
- Test video: `https://interact.redhat.com/share/videos/ljOZ4Pj7sASOVcAkzhge`
- MP4 URL pattern: `https://cdn.arcade.software/mp4s/{id}_{hash}.mp4`
- File size: ~15-20 MB typical
- Timing breakdown (158s video):
  - Download: 2-5s
  - Upload: 3-8s
  - Processing: 15-30s
  - Analysis: 10-20s
  - Total: ~40-60s end-to-end

**Runtime Constraints Verified:**
- Apps Script execution limit: 6 minutes (PoC well under)
- File upload size: tested up to 20MB (Gemini Files API supports 2GB)
- Processing timeout: bounded at 2 minutes polling
- Cleanup: guaranteed via try/finally

---

### 1.2 Existing Schema Support

**Creator_Form_Raw / Request_Master columns** (already defined):
- `Asset Type`: enum ['Interactive Demo', 'AI Video']
- `AI Video Subtype`: enum ['NA', 'Arcade AI Video', 'Synthetic Video', 'Other AI-Generated Video']

**IA_Config.js** (lines 209-219):
```javascript
assetTypes: ['Interactive Demo', 'AI Video'],
aiVideoSubtypes: ['NA', 'Arcade AI Video', 'Synthetic Video', 'Other AI-Generated Video']
```

**Index.html** (lines 493-494):
```html
<input id="assetType" type="hidden" value="Interactive Demo">
<input id="aiVideoSubtype" type="hidden" value="NA">
```

**No schema migration required.** Fields exist, just need population logic.

---

### 1.3 Existing Metadata Pipeline

**Reusable components:**
- `IA_Gemini.js` normalizeDraft structure
- Confidence review UI (Index.html lines 1986-2007)
- Field highlighting and validation (Index.html validateForm)
- CTA link suggestions format
- Tour highlights → visual scenes repurposing
- Submission workflow via Creator_Form_Raw

**Integration points:**
- `generateDraft()` async function (Index.html line 2000)
- `populateFormFromDraft(draft)` (Index.html line 1946)
- `collectFormData()` (Index.html line 1206)
- `submitForReview()` (Index.html line 2348)

---

## 2. Required Changes

### 2.1 Intake Repository Changes

#### **Code.js**

**New functions:**
1. `extractArcadeVideoContent(url)` — Entry point for `/api/extract-guide`
   - Detect Arcade AI Video URL pattern: `https://interact.redhat.com/share/videos/{id}`
   - Alternative: `https://arcade.software/share/videos/{id}`
   - Extract video ID (22-char alphanumeric)
   - Fetch page metadata for title
   - Construct MP4 URL: `https://cdn.arcade.software/mp4s/{id}_{hash}.mp4`
   - Determine MP4 hash (from page metadata or API)
   - Extract duration from MP4 metadata
   
2. `uploadVideoToGemini_(videoBlob, displayName)` — Copy from PoC
   
3. `waitForVideoProcessing_(fileName)` — Copy from PoC
   
4. `analyzeArcadeVideoWithGemini_(fileUri)` — Adapted from PoC
   - Reuse Intake-specific prompt (align with existing metadata fields)
   - Add Content Type suggestion logic (optional, like YouTube)
   
5. `deleteGeminiFile_(fileName)` — Copy from PoC

6. `generateArcadeVideoMetadata_(videoAnalysis, videoUrl, videoId, duration)` — Map analysis to draft
   - Set `assetType: 'AI Video'`
   - Set `aiVideoSubtype: 'Arcade AI Video'`
   - Duration from MP4 metadata (not estimated)
   - Reuse existing confidence and confirmation patterns

**Modified functions:**
- **`extractYouTubeContent(url)`** rename/refactor:
  - Current: handles both Arcade demos and YouTube
  - Needs: route to `extractArcadeVideoContent` when video URL detected
  - Pattern: `if (url.includes('/share/videos/')) { return extractArcadeVideoContent(url); }`

**Estimated LOC:** +400 (mostly copied from PoC, adapted prompts)

---

#### **Index.html**

**Modified functions:**
1. `extractGuide()` (line 1417)
   - Already handles YouTube conditional logic
   - Add Arcade AI Video detection: `window._isArcadeVideo = currentExtractedGuide.isArcadeVideo === true`
   - Toggle form mode: `applyArcadeVideoFormMode(isArcadeVideo)`
   
2. `resetAssetSpecificFields()` (line 1416+)
   - Already clears YouTube metadata when URL changes
   - Add: clear `assetType`, `aiVideoSubtype` for new asset
   
3. `applyArcadeVideoFormMode(isArcadeVideo)` — NEW
   - Similar to `applyYouTubeFormMode` (line 1015)
   - Set hidden fields: `assetType = 'AI Video'`, `aiVideoSubtype = 'Arcade AI Video'`
   - Duration: read-only, from MP4 metadata (like YouTube)
   - Quarter: defaults to current (like Arcade demo)
   - Hide Arcade-specific: synthetic voice, translation, mobile-friendly checkboxes
   - Keep visible: Content Type, Journey Stage, taxonomy, CTA links, SEO
   
4. `populateFormFromDraft(draft)` (line 1946)
   - Already handles conditional YouTube logic
   - Add: conditional Arcade Video logic (similar pattern)
   - Duration: prefill from extraction, read-only
   
5. `validateForm(form)` (line 1296)
   - Already has YouTube conditionals
   - Add: Arcade Video conditionals
   - Duration: not required (auto-filled or manual fallback)
   - Quarter: required (defaults to current)

**Estimated LOC:** +150 (mostly parallel to YouTube logic)

---

#### **IA_Gemini.js**

**Modified functions:**
1. `generateMetadataDraft(extractedGuide)` — Server-side Gemini call
   - Already handles YouTube conditional (`isYouTube`)
   - Add: Arcade Video conditional (`isArcadeVideo`)
   - For Arcade Video: skip step-based extraction, use video analysis
   - Merge video analysis with existing normalization

**Estimated LOC:** +50 (conditional routing)

---

### 2.2 Hub Repository Changes

**No changes required for initial acceptance.**

**Verified safe:**
- Asset Type already captured (RM_CreatorIntake.js line 234)
- AI Video Subtype already captured (RM_CreatorIntake.js line 235)
- Version sync `extractArcadeId()` (RM_Datasync.js line 409) has fallback patterns
  - Pattern `/share/([A-Za-z0-9_-]+)/i` matches both demos and videos
  - If Arcade videos use same ID format, no change needed
  - If videos have different ID structure, pattern may need expansion

**Deferred changes (later phase):**
- Discovery filtering by Asset Type (DiscoveryWebApp.js)
- Metrics joins assuming interactive engagement (RM_Metrics.js)
- Drupal publishing workflow adaptations (if videos use different publishing flow)

---

## 3. Downstream Risks and Safeguards

### 3.1 Identified Risks

**High Priority (must address before accepting AI Video submissions):**

1. **Version Sync Arcade ID Extraction**
   - Risk: Videos may have different URL structure than demos
   - Current patterns: `/arcade/`, `/experience/`, `/share/`, `arcade.software/`
   - Video pattern: `/share/videos/{id}` (confirmed from PoC)
   - Mitigation: Test `extractArcadeId()` with video URLs; add `/share/videos/` pattern if needed
   - Blocking: **YES** (version sync will fail silently if ID extraction breaks)

2. **MP4 URL Construction**
   - Risk: MP4 hash derivation unknown
   - Current PoC: hardcoded test URL
   - Need: reliable method to construct `https://cdn.arcade.software/mp4s/{id}_{hash}.mp4`
   - Mitigation options:
     - Parse from page metadata (HTML scrape)
     - Arcade API endpoint (if available)
     - Fallback: allow manual MP4 URL entry
   - Blocking: **YES** (video analysis requires MP4 download)

3. **Duration Extraction**
   - Risk: MP4 metadata parsing not in PoC
   - Need: extract duration from MP4 blob
   - Mitigation: Apps Script Blob utilities or parse MP4 headers
   - Fallback: allow manual duration entry
   - Blocking: **NO** (can accept blank duration initially)

**Medium Priority (safe to defer):**

4. **Discovery Filtering**
   - Risk: Hub Discovery may show AI Videos in demo carousel
   - Current: no Asset Type filter in discovery query
   - Mitigation: Add Asset Type filter when needed
   - Blocking: **NO** (mix is acceptable short-term)

5. **Analytics Joins**
   - Risk: Engagement metrics assume interactive clicks
   - Current: no known hard dependency
   - Mitigation: Document assumption, add Asset Type guard in future metrics
   - Blocking: **NO** (metrics may be inaccurate but won't break)

6. **Drupal Publishing**
   - Risk: Publishing workflow may assume interactive embed
   - Current: manual review and approval before publishing
   - Mitigation: Document in approval checklist
   - Blocking: **NO** (human review catches this)

**Low Priority (acceptable risk):**

7. **Status Tracker Display**
   - Risk: "Interactive Demo" language in UI
   - Current: Status Tracker uses generic "request" terminology
   - Mitigation: Update labels to "Interactive Experience" (already planned Phase 1)
   - Blocking: **NO** (cosmetic)

---

### 3.2 Necessary Safeguards

**Before Milestone 3A (URL detection):**
- Test version sync `extractArcadeId()` with video URLs
- Add `/share/videos/` pattern if needed

**Before Milestone 3D (Gemini video analysis):**
- Solve MP4 URL construction (page scrape or API)
- Implement duration extraction or manual fallback
- Test file upload/cleanup in production environment
- Add execution timeout monitoring

**Before Milestone 3F (submission acceptance):**
- Document Asset Type in Hub approval checklist
- Add validation: reject if MP4 download fails
- Add error handling: allow manual metadata completion if Gemini fails

---

## 4. Implementation Sequence

### Milestone 3A: URL Detection and Asset Routing
**Goal:** Distinguish Arcade AI Videos from Interactive Demos

**Changes:**
- Code.js: `extractArcadeVideoContent(url)` stub (returns `{isArcadeVideo: true}`)
- Code.js: Route in `extractYouTubeContent` or main extraction handler
- Index.html: `window._isArcadeVideo` flag
- Index.html: `applyArcadeVideoFormMode()` basic implementation
- IA_Config.js: Verify asset type enums

**Tests:**
- URL pattern detection (video vs demo vs YouTube)
- Asset type routing (extractGuide calls correct handler)
- Form mode toggle (hidden fields populated)

**Acceptance:** Paste Arcade Video URL → assetType = 'AI Video', aiVideoSubtype = 'Arcade AI Video'

---

### Milestone 3B: MP4 Metadata Extraction
**Goal:** Extract title, duration, MP4 URL from Arcade Video page

**Changes:**
- Code.js: Page scraping for MP4 URL and title
- Code.js: Duration extraction from MP4 blob or metadata
- Index.html: Populate duration field (read-only)
- Index.html: Display source info summary (like YouTube)

**Tests:**
- MP4 URL construction
- Duration extraction accuracy
- Fallback when metadata unavailable

**Acceptance:** Extract Arcade Video → title, duration, MP4 URL populated

---

### Milestone 3C: Manual Metadata Completion (No Gemini)
**Goal:** Allow manual form completion without AI analysis

**Changes:**
- Index.html: Enable Generate Draft button for Arcade Videos
- Index.html: Skip Gemini call, populate minimal draft
- Index.html: Form validation for Arcade Videos
- Code.js: Submission handler accepts Asset Type = AI Video

**Tests:**
- Manual metadata entry
- Form validation
- Submission to Creator_Form_Raw

**Acceptance:** Submit Arcade Video with manual metadata → appears in Request_Master

---

### Milestone 3D: Gemini Video Analysis Integration
**Goal:** Generate AI metadata suggestions from video content

**Changes:**
- Code.js: Copy PoC upload/processing/analysis functions
- Code.js: Adapt Gemini prompt to Intake metadata fields
- Code.js: `generateArcadeVideoMetadata_()` mapping function
- IA_Gemini.js: Conditional routing for Arcade Videos
- Index.html: Populate draft from video analysis
- Index.html: Confidence review for video-derived fields

**Tests:**
- Gemini upload and processing
- Video analysis parsing
- Draft population and confidence UI
- File cleanup on success and failure

**Acceptance:** Generate Draft → AI suggestions from video analysis, confidence review UI

---

### Milestone 3E: Error Handling and Fallbacks
**Goal:** Graceful degradation when Gemini fails

**Changes:**
- Code.js: Try/catch around Gemini calls
- Code.js: Return partial draft on failure
- Index.html: Show error message, allow manual completion
- Index.html: Retry mechanism for transient failures

**Tests:**
- Gemini API timeout
- Video processing FAILED state
- File upload failure
- Partial metadata recovery

**Acceptance:** Gemini failure → error message, manual completion allowed

---

### Milestone 3F: Integration Testing and Acceptance
**Goal:** End-to-end workflow verification

**Changes:**
- Tests: Sequential extraction (Demo → Video → YouTube)
- Tests: Stale draft validation (URL switching)
- Tests: Submission to Creator_Form_Raw
- Tests: Version sync Arcade ID extraction
- Documentation: Hub approval checklist update

**Tests:**
- Full workflow: extract → generate → review → submit
- Cross-asset switching (no metadata carryover)
- Hub version sync with video URLs
- Asset Type filtering in Status Tracker

**Acceptance:** 
- Submit Arcade Video → Request_Master record with Asset Type = AI Video
- Version sync successful
- No breaking changes to existing demo workflow

---

## 5. Targeted Acceptance Tests

### 5.1 Unit Tests (Node.js, existing harness)

**New test file:** `tests/phase3-arcade-video.test.js`

1. **URL Detection**
   - Arcade demo URL → isArcadeVideo: false
   - Arcade video URL → isArcadeVideo: true
   - YouTube URL → isYouTube: true
   - Invalid URL → error

2. **Asset Type Assignment**
   - Interactive Demo: assetType = 'Interactive Demo', aiVideoSubtype = 'NA'
   - Arcade AI Video: assetType = 'AI Video', aiVideoSubtype = 'Arcade AI Video'
   - YouTube: assetType = 'Interactive Demo', aiVideoSubtype = 'NA'

3. **Form Mode Toggling**
   - applyArcadeVideoFormMode sets hidden fields
   - Duration becomes read-only
   - Arcade-specific fields hidden

4. **Metadata Field Reset**
   - Switch Demo → Video: clears demo-specific, sets video fields
   - Switch Video → YouTube: clears video-specific, sets YouTube fields
   - Preserves creator identity

5. **Validation Rules**
   - Arcade Video: Content Type required, Duration optional (auto-filled)
   - Interactive Demo: existing rules unchanged
   - YouTube: existing rules unchanged

---

### 5.2 Integration Tests (VM execution, existing harness)

**New test file:** `tests/phase3-arcade-video-vm.test.js`

1. **Gemini Upload and Processing** (mocked)
   - Upload returns file metadata
   - Processing poll returns ACTIVE
   - Cleanup deletes file

2. **Video Analysis Mapping**
   - Analysis JSON → draft object
   - Products → primary_product_suggestion
   - Visual scenes → tour_highlights
   - Confidence levels set correctly

3. **Error Handling**
   - Gemini timeout → partial draft
   - Processing FAILED → error, manual fallback
   - File cleanup on failure

---

### 5.3 Manual Acceptance (DEV environment)

**Test scenarios:**

1. **Basic Flow**
   - Paste Arcade Video URL
   - Extract metadata
   - Generate AI draft
   - Review confidence
   - Submit

2. **Fallback Flow**
   - Paste Arcade Video URL
   - Extract metadata
   - Skip AI generation (or Gemini fails)
   - Complete manually
   - Submit

3. **Asset Switching**
   - Extract Arcade Demo
   - Generate draft
   - Paste Arcade Video URL
   - Extract (should clear demo metadata)
   - Generate draft
   - Verify no carryover

4. **Submission Verification**
   - Check Creator_Form_Raw: Asset Type = 'AI Video'
   - Check Request_Master: appears after approval
   - Check Version sync: Arcade ID extracted correctly

---

## 6. Unresolved Product Decisions (Blocking)

### 6.1 MP4 URL Construction Method

**Question:** How to reliably construct MP4 URL from video ID?

**Options:**
1. Parse from page HTML (scrape `<video>` src or data attribute)
2. Arcade API endpoint (if available)
3. Manual URL entry fallback

**Blocking:** **YES** — cannot download video for Gemini without MP4 URL

**Recommendation:** Investigate page HTML structure first (simplest, no new dependencies)

---

### 6.2 Duration Extraction Method

**Question:** Extract duration from MP4 blob or rely on page metadata?

**Options:**
1. Parse MP4 container headers (requires binary parsing)
2. Scrape from page metadata
3. Manual entry fallback

**Blocking:** **NO** — can leave duration blank initially

**Recommendation:** Start with page metadata scraping, add MP4 parsing if unreliable

---

### 6.3 Gemini Model Selection

**Question:** Use `gemini-3.5-flash` (PoC) or `gemini-2.0-flash` (current Intake)?

**Options:**
1. `gemini-3.5-flash`: proven in PoC, multimodal video support
2. `gemini-2.0-flash`: current Intake model, may have better video understanding
3. Make configurable

**Blocking:** **NO** — either works, can test both

**Recommendation:** Use `gemini-2.0-flash` for consistency unless video quality significantly worse

---

## 7. Summary

### Existing Assets
- **Proven PoC:** Test_Video_Understanding.js (working upload/analysis/cleanup)
- **Schema ready:** Asset Type, AI Video Subtype columns exist
- **Pipeline reusable:** Gemini normalization, confidence UI, submission workflow

### Core Changes
- **Intake:** +600 LOC (mostly adapted from PoC)
- **Hub:** 0 LOC (initial acceptance)
- **Schema:** 0 columns (all exist)

### Critical Path
1. Solve MP4 URL construction (page scrape or API)
2. Test version sync Arcade ID extraction with video URLs
3. Copy PoC Gemini functions with Intake-specific prompts
4. Add asset type routing and form mode toggle
5. Implement error handling and manual fallbacks

### Risk Mitigation
- **High:** MP4 URL construction (investigate before Milestone 3B)
- **High:** Version sync ID extraction (test before Milestone 3A)
- **Medium:** Gemini timeouts (bounded polling, cleanup in finally)
- **Low:** Discovery mixing (acceptable short-term)

### Non-Blocking Decisions
- Gemini model selection (both work)
- Duration extraction method (manual fallback acceptable)
- Discovery filtering (defer to later phase)

---

**Next Step:** Confirm MP4 URL construction approach, then proceed with Milestone 3A implementation.
