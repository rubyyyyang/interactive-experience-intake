# Phase 2: YouTube Integration - Progress Tracker

## Milestone Structure

Phase 2 is split into three independently committed milestones:

- **2A**: YouTube URL parsing, routing, and source metadata extraction
- **2B**: AI metadata generation, conditional UI fields, and creator validation
- **2C**: Repository mapping, submission flow, duplicate detection, and integration testing

---

## Milestone 2A: Extraction ✓ COMPLETE

### Implementation

**Location:** `Code.js` lines 86-1346 (new extraction functions before existing routing)

**Client Endpoint:**
- `extractYouTubeContent(url)` — Client-callable endpoint (line 86)
  - Validates YouTube URL format
  - Returns extraction result or error object
  - Ready for Milestone 2B UI integration

**URL Parsing Functions:**
- `isYouTubeUrl_(url)` — Validates YouTube URL format (line 1162)
  - Supports: standard watch URLs, youtu.be shortened, /shorts/, /embed/
  - Regex: `/(?:youtu\.be\/|youtube\.com\/(?:watch\?.*?v=|embed\/|shorts\/)|[?&]v=)([A-Za-z0-9_\-]{11})/`

- `extractYouTubeVideoId_(url)` — Extracts 11-character video ID (line 1172)
  - Handles all supported URL formats
  - Returns videoId string or null

**Metadata Extraction:**
- `extractYouTubeMetadata_(url)` — Main extraction function (line 1184)
  - Calls YouTube.Videos.list API with snippet, contentDetails, liveStreamingDetails parts
  - Returns structured metadata object (see contract below)
  - Graceful error handling for unavailable metadata and API failures

**Helper Functions:**
- `parseDurationISO8601_(duration)` — Parse PT#H#M#S format to seconds (line 1278)
- `formatDuration_(seconds)` — Format as M:SS or H:MM:SS (line 1297)
- `calculateQuarter_(dateStr)` — Calculate fiscal quarter CY##Q# from YYYY-MM-DD (line 1309)
- `detectYouTubeFormat_(opts)` — Detect 'Video', 'Short', or 'Livestream' (line 1324)
  - Based on API liveBroadcastContent ('live', 'upcoming', 'none')
  - URL /shorts/ pattern detection
  - Heuristics from title/description for recorded livestreams (may need creator correction)

### Extraction Response Contract

**Success Response:**
```javascript
{
  success: true,
  videoId: string,              // 11-character YouTube video ID
  title: string,                // Video title
  description: string,          // Full description
  channel: string,              // Channel title
  channelId: string,            // Channel ID
  duration: string,             // Formatted duration (M:SS or H:MM:SS)
  durationSeconds: number,      // Raw duration in seconds
  publishedAt: string,          // ISO 8601 date (YYYY-MM-DD)
  publishedQuarter: string,     // Fiscal quarter (CY##Q#)
  format: string,               // 'Video', 'Short', or 'Livestream'
  liveStatus: string | null,    // 'live', 'upcoming', or null for recorded
  thumbnailUrl: string          // Default thumbnail URL
}
```

**Error Response:**
```javascript
{
  success: false,
  error: string,                // Human-readable error message
  errorType: string,            // 'invalid_url', 'api_no_results', or 'api_error'
  videoId: string | null        // Video ID if extracted before error
}
```

### Test Coverage

**File:** `tests/phase2-milestone-2a.test.js`

**Tests (20 total, all passing):**
- URL validation (standard, shortened, Shorts, embed)
- Video ID extraction
- Format detection (Video, Short, Livestream)
- Duration parsing and formatting
- Error handling (invalid URL, API failures)
- Extraction response contract verification
- Preservation of existing Arcade extraction (`fetchGuideContent_`)
- Preservation of existing submission flow

### Supported YouTube URL Formats

1. **Standard watch URLs**
   - `https://www.youtube.com/watch?v=VIDEO_ID`
   - `https://www.youtube.com/watch?v=VIDEO_ID&other=params`

2. **Shortened URLs**
   - `https://youtu.be/VIDEO_ID`

3. **Shorts URLs**
   - `https://www.youtube.com/shorts/VIDEO_ID`

4. **Embed URLs**
   - `https://www.youtube.com/embed/VIDEO_ID`

5. **Livestreams**
   - Live: `liveBroadcastContent === 'live'`
   - Upcoming: `liveBroadcastContent === 'upcoming'`
   - Recorded livestreams: Detected via heuristics (may need creator correction)

### Known Limitations

1. **Format Detection Heuristics**
   - Recorded livestreams detected via title/description keywords
   - May require creator correction in ambiguous cases
   - Livestream vs Video distinction not always reliable for older content

2. **API Availability**
   - Requires YouTube Data API v3 enabled in Apps Script project
   - API quota limits apply (10,000 units/day default)
   - Graceful degradation if API unavailable

3. **Metadata Completeness**
   - Some older videos may lack complete metadata
   - Private/deleted videos return `api_no_results` error
   - Region-restricted content handled as API error

---

## Milestone 2B: UI & AI Integration ✓ COMPLETE

### Implementation

**Location:** Index.html (YouTube conditional fields), IA_Gemini.js (AI integration), IA_Config.js (field options), Code.js (submission guard)

**Conditional YouTube Fields (Index.html lines 593-645):**
- ✓ Video Format selector (Video/Short/Livestream) - auto-populated from extraction, creator-editable
- ✓ YouTube Channel (readonly, auto-populated from API)
- ✓ Publish Date (readonly, auto-populated from API)
- ✓ Duration (auto-populated from API, creator-editable for corrections)
- ✓ YouTube Series (optional) - for playlist grouping
- ✓ Language and Captions - describes audio language and subtitle availability
- ✓ Access Classification (Public/Unlisted/Private)
- ✓ Livestream conditional fields (Event Name, Speakers, Live Date) - shown only when format is Livestream
- ✓ Conditional visibility: `.yt-only` class shows fields for YouTube, `.yt-hide` class hides Arcade-only fields (Primary Topic, Language multi-select)
- ✓ `toggleYouTubeFields()` and `toggleYouTubeLivestreamFields()` control visibility based on extraction result and format selection

**AI Metadata Generation (IA_Gemini.js):**
- ✓ Updated `extractYouTubeContent_()` to call Milestone 2A `extractYouTubeMetadata_()` function
- ✓ Updated `extractGuideContent()` to use `isYouTubeUrl_()` for detection
- ✓ AI prompt clarifies YouTube metadata is API-only (title, description, channel) - video content and transcript NOT analyzed
- ✓ AI instructed to skip Topics for YouTube (Primary Topic and Other Topics are Arcade-only)
- ✓ AI confidence notes include source disclosure: "Analysis based on YouTube API metadata only (title, description, channel). Video content and transcript were not analyzed."
- ✓ Journey Stage, Products, TDP, Sales Tactic, Marketing Program generated from title/description
- ✓ Taxonomy Mapping Notes generation preserved
- ✓ Existing Arcade Interactive AI logic unchanged
- ✓ Same confidence scoring system (high/medium/low)

**Form Data Collection and Validation (Index.html):**
- ✓ YouTube fields collected only when `window._isYouTube` is true
- ✓ Required fields for YouTube: Video Format, YouTube Channel, Publish Date
- ✓ Primary Topic NOT required for YouTube
- ✓ Language multi-select NOT required for YouTube (use Language and Captions field instead)
- ✓ Arcade-only fields (Primary Topic, Language) conditionally hidden for YouTube
- ✓ Validation messages clear and specific

**Submission Guard (Code.js submitIntakeForReview):**
- ✓ YouTube submissions blocked until Milestone 2C complete
- ✓ Clear error message: "YouTube submissions are not yet enabled. Milestone 2C (repository mapping and submission flow) is required before YouTube content can be submitted."
- ✓ Guard checks `extractedGuide.isYouTube === true` early in submission flow
- ✓ Prevents incomplete YouTube data from reaching Creator_Form_Raw or Request_Master

**Visual Conventions:**
- ✓ Reused `docs/VISUAL_CONVENTIONS.md` patterns
- ✓ Purple accent (#6d28d9) for Extract Content button
- ✓ Neutral styling for readonly populated YouTube fields
- ✓ Amber left border (3px #f59e0b) for AI suggestions needing review
- ✓ Pale yellow (#fefce8) for empty required fields
- ✓ Secondary buttons (neutral, not purple) preserved

**Field Options (IA_Config.js):**
- ✓ Added `youtubeFormats: ['Video', 'Short', 'Livestream']`
- ✓ Added `youtubeAccessClassifications: ['Public', 'Unlisted', 'Private']`

### Test Coverage

**File:** `tests/phase2-milestone-2b.test.js`

**Tests (35 total, all passing):**
- Config: YouTube format and access classification options
- UI: YouTube form fields existence, readonly attributes, conditional visibility classes
- UI: Toggle functions and field population from extraction
- UI: Form data collection and conditional inclusion
- Validation: YouTube-specific required fields, Arcade-only field exclusion
- AI: YouTube vs Interactive Demo distinction, API-only metadata clarification
- AI: Topics exclusion for YouTube, confidence note source disclosure
- AI: Integration with Milestone 2A extraction
- Submission: YouTube guard blocks submissions with clear error
- Regression: Arcade Interactive extraction, Phase 1 fields, visual conventions preserved

---

## Milestone 2C: Repository Integration ✓ COMPLETE (CORRECTED)

### Critical Correction (2026-12-02)

**Independent Review Findings:**
Initial implementation (commit c8b3d54) used positional appendRow array that did not match actual YouTube_Responses schema. Corrected to use header-based mapping extending existing `writeToYouTubeRepo_()` pattern.

**Submission Guard Status:**
Temporarily restored (commit 4a6d93d) pending verification of corrected writer. Will be removed after integration testing confirms correct mapping.

### Implementation

**Location:** Code.js (corrected submitYouTubeToResponses_ function), Index.html (backend-managed field separation)

**Field Ownership Contract:**

| Field Category | Ownership | Source | Editability |
|---|---|---|---|
| **Backend-Managed Source Metadata** | Server | YouTube API | Hidden, non-editable |
| - Published Date | Server | API publishedAt | Hidden field |
| - Duration | Server | API contentDetails.duration | Hidden field |
| - Access Classification | Server | API status.privacyStatus | Hidden field |
| - Quarter | Server | Derived from publishedAt | Hidden field |
| - Video ID | Server | Extracted from source URL | Hidden field |
| - Channel ID | Server | API channelId | Hidden field |
| **Creator-Editable Metadata** | Creator | Form input | Visible, editable |
| - Channel Name | Creator | Editable (populated from API) | Text input |
| - Format | Creator | Dropdown (populated from API) | Select |
| - Series | Creator | Optional text input | Text input |
| - Language/Captions | Creator | Optional description | Textarea |
| - Livestream details | Creator | Conditional on format | Text inputs |
| **Shared Required Fields** | Creator | Form input | Visible, required |
| - Video Title | Creator | Required (populated from API) | Text input |
| - Description | Creator | Required (populated from API) | Textarea |
| - Journey Stage | Creator | Required dropdown | Select |
| - Creator Name | Creator | Required text | Text input |
| - Creator Email | Creator | Required email | Email input |
| - Creator Team | Creator | Required text | Text input |
| **Optional Taxonomy Fields** | Creator | Form input | Visible, optional |
| - Content Type | Creator | Optional for YouTube | Select |
| - Primary Topic | Creator | Optional for YouTube | Select |
| - Products, TDP, Sales Tactic | Creator | Optional | Selects |

**YouTube_Responses Mapping Contract (52 columns):**

| Column | Source | Notes |
|---|---|---|
| Number | Auto-assigned | sheet.getLastRow() |
| Status | Server | 'Received' for creator submissions |
| Video Title | Creator/API | form.demoTitle or API title |
| YouTube URL | Creator | form.arcadeUrl (source URL) |
| Content Type | Creator | Optional for YouTube |
| Origin Type | Server | 'Creator Submission' (not 'Intake Form') |
| Global ID | Server | Utilities.getUuid() |
| Publish states | Server | Empty for new submissions |
| Status Published Timestamp | Server | Empty until published |
| Status Retired Timestamp | Server | Empty until retired |
| Creator Submission Email Sent? | Server | Managed by notification system |
| Creator Retired Email Sent? | Server | Managed by notification system |
| Creator Submitted Timestamp | Server | ISO timestamp at submission |
| Primary Product | Creator | AI-suggested or manual |
| Destination Channels | Creator | Multi-select (defaults to Interact Hub) |
| Marketing Program | Creator | Optional |
| TDP | Creator | Optional |
| Sales Tactic | Creator | Optional |
| Verticals | Creator | AI-suggested or manual |
| Event | Creator | Optional (with Other support) |
| Relevant Links / CTAs | Creator | 0-3 links for YouTube |
| Quarter | Server | Derived from API publishedAt |
| Creator Name | Creator | Required |
| Creator Email | Creator | Required |
| Creator Team | Creator | Required (with Other support) |
| Demo Description | Creator/API | form.description or API desc |
| Duration | Server | API contentDetails.duration formatted |
| YouTube Video ID | Server | Extracted from source URL |
| YouTube Channel | Server/Creator | API channelTitle (editable for corrections) |
| Note | Server | Empty for new submissions |
| Source Platform | Server | 'YouTube' |
| Video Format | Creator | form.youtubeFormat or API-detected |
| Product | Creator | Other products (comma-separated) |
| Language | Server/Creator | API defaultLanguage > form.language |
| YouTube Series | Creator | Optional (or inferred from title) |
| Access Classification | Server | API status.privacyStatus |
| SEOWords | Creator | Optional for YouTube |
| Description for SEO | Creator | Optional for YouTube |
| Journey Stage | Creator | Required |
| Primary Topic | Creator | Optional for YouTube |
| Topic | Creator | Related topics (comma-separated) |
| Source Published Date | Server | API publishedAt (YYYY-MM-DD) |
| YouTube Channel ID | Server | API channelId |
| YouTube Playlist ID | Server | Empty (future enhancement) |
| Livestream Event | Creator | Conditional on format |
| Livestream Speakers | Creator | Conditional on format |
| Livestream Date | Creator/API | form or API scheduledStartTime |
| Live Status | Server | API liveBroadcastContent |
| Source Metadata Checked Timestamp | Server | ISO timestamp at API fetch |
| YouTube Captions Note | Creator | Optional caption description |
| Translation Used? | Server | Empty for YouTube |
| Taxonomy Mapping Notes | Creator | Required when Primary Topic = Other |

**Server-Side Validation:**
- Required fields: Email, Creator Name, Creator Team, Video Title, Journey Stage, Video Format, YouTube URL
- Conditional Taxonomy Mapping Notes: Required when Primary Topic is "Other"
- CTA links: Maximum 3 allowed for YouTube
- Requirements confirmation: Must be checked
- Video ID: Must be extractable from source URL
- Duplicate prevention: Throws error if video ID already exists

**Source Access Verification:**
- Private videos: Blocked (not accessible to public)
- Unlisted videos: Allowed (internal content sharing use case)
- Upcoming livestreams: Allowed (pre-registration use case)

**Duplicate Prevention:**
- LockService.getScriptLock() acquired before duplicate check
- Checks existing YouTube Video ID column values
- Throws error on duplicate: "Duplicate submission: This YouTube video has already been submitted"
- Lock released after write completes

**Notification Integration:**
- notifyYouTubeCreatorSubmission_() called after successful write
- Integrates with existing WORKFLOW_WEBHOOK_URL and AI_WORKFLOW_SECRET
- Action: 'youtubeCreatorSubmission' (distinct from existing 'youtubeNotification')
- Failure does not throw or affect success response
- Record saved before notification sent (notification failure cannot lose record)

**API Language Precedence:**
- YouTube API defaultLanguage or defaultAudioLanguage takes precedence
- Fallback to creator-selected language if API field empty
- Preserves actual language from source rather than AI guessing

**Metadata Preservation:**
- getEditedExtractedGuide() preserves all YouTube source metadata
- Duration from API preserved (not overwritten by step-count estimate)
- Hidden fields populated from extraction result
- Form collection includes hidden backend fields for server use

### Test Coverage

**File:** `tests/phase2-milestone-2c.test.js` (23 tests, all passing)
**File:** `tests/phase2-milestone-2c-integration.test.js` (23 tests, all passing)

**Behavioral Tests:**
- Field ownership separation (backend-managed hidden, creator-editable visible)
- Source information summary display
- Metadata preservation through extraction → draft → form → submission flow
- Form collection includes hidden backend fields
- Validation removes Published Date from required YouTube fields

**Integration Tests:**
- Header-based mapping (not positional appendRow array)
- getTargetSpreadsheet_() usage
- Required header validation
- Video ID derivation from source URL (not client hidden fields)
- Duplicate prevention with error throw
- Lock acquisition and release
- Server-side validation (required fields, CTA limits, Taxonomy Mapping Notes)
- YouTube API source metadata fetch
- Source access and eligibility verification
- Status "Received" and Origin Type "Creator Submission"
- API language precedence
- Actual duration preservation
- Distinct timestamps (Creator Submitted, Status Published, Source Metadata Checked)
- Notification integration with failure handling
- Success response includes number and video ID

**Verification Requirements (Pre-Production):**
- Manual test: YouTube URL extraction and form population
- Manual test: YouTube submission creates YouTube_Responses row with correct schema
- Verify source info summary displays correctly
- Verify hidden fields preserve backend metadata
- Verify workflow notification sent
- Verify reordered headers still produce correct mappings
- Verify missing required headers cause zero writes
- Verify duplicate submissions cause zero additional writes
- Verify source access restrictions enforced
- Verify notification failure does not duplicate or lose record
- Verify existing Arcade behavior unchanged

---

## Preservation Checklist

**Phase 1 Architecture (preserved):**
- ✓ Asset Type + AI Video Subtype classification
- ✓ Journey Stage metadata
- ✓ Taxonomy Mapping Notes with "Needs mapping" vs "N/A"
- ✓ Server-side validation
- ✓ Visual conventions (purple accent, pale yellow required, amber AI)
- ✓ Arcade Interactive extraction (`fetchGuideContent_`)
- ✓ Existing submission flow (`submitIntakeForReview`)

**No Breaking Changes:**
- ✓ YouTube extraction does NOT modify existing Arcade functions
- ✓ No changes to Phase 1 field structure
- ✓ No changes to Global Header
- ✓ No changes to test infrastructure

---

## Git Workflow

**Milestone 2A:** Commit extraction functions only (no UI, no repository mapping)  
**Milestone 2B:** Commit UI fields and AI integration (dependent on 2A)  
**Milestone 2C:** Commit repository mapping and submission flow (dependent on 2A and 2B)

**Testing Strategy:**
- Unit tests per milestone (independent)
- Integration tests in Milestone 2C (combined)
- Regression tests throughout (preserve existing behavior)

**Deployment Strategy:**
- Do NOT deploy incomplete Phase 2 functionality to production
- DEV HEAD receives all milestones as they complete
- Production deployment only after Milestone 2C complete and E2E verified

---

## Milestone 2A: Completion Summary

**Changes:**
- 7 new extraction functions in `Code.js` (lines 1162-1346)
- 1 new client endpoint `extractYouTubeContent()` (line 86)
- 1 new test file `tests/phase2-milestone-2a.test.js` (20 tests, all passing)

**Files Modified:**
- `Code.js` (extraction logic only, no UI changes)

**Files Added:**
- `tests/phase2-milestone-2a.test.js`
- `docs/PHASE2_PROGRESS.md` (this file)

**No Changes to:**
- Index.html (UI changes in Milestone 2B)
- IA_Config.js (field options in Milestone 2B)
- IA_Gemini.js (AI integration in Milestone 2B)
- Hub repository (mapping in Milestone 2C)

**Test Results:**
- 20/20 Milestone 2A tests passing
- 0 regressions to existing tests (137 Intake tests still passing)

**Ready for:**
- Milestone 2B implementation (conditional UI fields, AI metadata generation)
- Independent commit and push to main

**Blockers:** None

---

## Milestone 2B: Completion Summary

**Changes:**
- Index.html: Added 10 YouTube conditional form fields with `.yt-only` and `.yt-hide` visibility classes
- Index.html: Added `toggleYouTubeFields()` and `toggleYouTubeLivestreamFields()` functions
- Index.html: Updated form data collection to include YouTube fields conditionally
- Index.html: Updated validation to require YouTube-specific fields, exclude Arcade-only fields
- Index.html: YouTube field population from Milestone 2A extraction result
- IA_Config.js: Added `youtubeFormats` and `youtubeAccessClassifications` options
- IA_Gemini.js: Updated `extractYouTubeContent_()` to call `extractYouTubeMetadata_()`
- IA_Gemini.js: Updated AI prompt to clarify API-only metadata, exclude Topics for YouTube
- IA_Gemini.js: Updated confidence notes to disclose YouTube metadata source
- Code.js: Added submission guard blocking YouTube until Milestone 2C complete

**Files Modified:**
- Index.html (YouTube conditional UI, form collection, validation)
- IA_Config.js (YouTube field options)
- IA_Gemini.js (YouTube extraction integration, AI prompt updates)
- Code.js (submission guard)

**Files Added:**
- tests/phase2-milestone-2b.test.js (35 tests, all passing)

**No Changes to:**
- Hub repository (Milestone 2C will add YouTube_Responses mapping)
- Phase 1 shared fields (preserved as-is)
- Arcade Interactive extraction and form flow (preserved as-is)
- Global Header (unchanged)
- Visual conventions (reused, not modified)

**Test Results:**
- 35/35 Milestone 2B tests passing
- 20/20 Milestone 2A tests passing (regression verified)
- 0 regressions to existing Phase 1 tests

**Ready for:**
- Milestone 2C implementation (YouTube_Responses mapping, submission flow, duplicate detection)
- DEV deployment for extraction and form review (submission path guarded)

**Blockers:** None

**Limitations:**
- YouTube submissions blocked until Milestone 2C complete
- Form accepts YouTube input and shows extracted metadata, but submit button returns clear error
- Creators can review extraction accuracy and AI suggestions, but cannot complete submission

---

---

## Milestone 2C: Completion Summary (CORRECTED)

**Changes:**
- Replaced incorrect positional appendRow implementation with header-based mapping
- Extended writeToYouTubeRepo_() pattern for creator submissions
- Added submitYouTubeToResponses_() with server-side validation, duplicate prevention, source access verification
- Added validateYouTubeSubmission_() for required fields, conditional rules, CTA limits
- Added fetchYouTubeSourceMetadata_() for API metadata retrieval
- Added verifyYouTubeSourceEligibility_() for source access checks
- Added notifyYouTubeCreatorSubmission_() for workflow notification
- Separated backend-managed fields (hidden) from creator-editable fields (visible)
- Added read-only source information summary display
- Updated getEditedExtractedGuide() to preserve YouTube metadata
- Removed youtubePublishedAt from required validation fields
- Temporarily restored submission guard pending verification

**Files Modified:**
- Code.js (corrected YouTube writer with header-based mapping, validation, eligibility checks)
- Index.html (backend-managed fields hidden, source info summary, metadata preservation)
- package.json (added phase2-milestone-2c-integration.test.js)
- tests/phase2-milestone-2c.test.js (updated for corrected implementation)
- tests/phase2-milestone-2b.test.js (updated guard expectations)
- tests/phase2-milestone-2b-corrections.test.js (updated Published Date field type)

**Files Added:**
- tests/phase2-milestone-2c-integration.test.js (23 behavioral integration tests)
- Code_YouTubeWriter_Corrected.js (source for corrected writer, merged into Code.js)

**Files Deleted:**
- Code_YouTubeSubmission.js (incorrect positional array implementation removed)

**Test Results:**
- 23/23 Milestone 2C tests passing
- 23/23 Milestone 2C integration tests passing
- 35/35 Milestone 2B tests passing (updated for corrections)
- 44/44 Milestone 2B corrections tests passing
- 25/25 Milestone 2B defect fixes tests passing
- 20/20 Milestone 2A tests passing
- 0 regressions to existing Phase 1 tests

**Ready for:**
- Pre-production verification (manual testing with actual YouTube URLs)
- Guard removal after verification complete
- Deployment to DEV HEAD
- Production deployment after E2E testing

**Blockers:**
- Submission guard in place until verification complete
- Independent review required before guard removal

**Critical Corrections Applied:**
1. Header-based mapping replaces positional array
2. getTargetSpreadsheet_() usage for spreadsheet access
3. Video ID derived from source URL (not client hidden fields)
4. Duplicate prevention throws error (not logs and allows)
5. Server-side validation enforced before write
6. Source access verification blocks private videos
7. API language takes precedence over client metadata
8. Lock acquired before duplicate check and write
9. Notification failure does not throw or affect success
10. Status "Received" and Origin Type "Creator Submission" for creator submissions

---

**Last Updated:** 2026-12-02  
**Current Milestone:** 2A and 2B complete, 2C corrected and awaiting verification  
**Next Step:** Manual verification, guard removal, DEV deployment
