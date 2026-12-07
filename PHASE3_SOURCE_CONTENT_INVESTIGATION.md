# Phase 3: Arcade AI Video Source Content Investigation

**Investigation Date:** 2026-12-07  
**Test URL:** `https://interact.redhat.com/share/videos/ljOZ4Pj7sASOVcAkzhge`  
**Video Title:** "Red Hat AI: Six Dimensions of AI"  
**Objective:** Identify extractable source content without Gemini video analysis

---

## Summary

**Finding:** Arcade AI Video share pages expose **minimal source content** beyond basic metadata. No voiceover scripts, captions, transcripts, or scene-level text are accessible from the share URL without authentication.

**Recommendation:** Proceed with Gemini video analysis as the primary metadata generation method. The extracted Step Text field will remain empty until AI analysis completes.

---

## Available Metadata from __NEXT_DATA__ JSON

### Extraction Path: `props.pageProps`

**Top-level keys:**
```json
[
  "aspectRatio",
  "dnt",
  "format",
  "ogImageUrl",
  "serializedHeaderData",
  "serializedLatestExport",
  "serializedVideo",
  "shareUrl",
  "userSerialized",
  "workspaceName"
]
```

---

### 1. Basic Video Metadata (serializedVideo)

**JSON Path:** `.props.pageProps.serializedVideo`

**Available fields:**
```json
{
  "id": "ljOZ4Pj7sASOVcAkzhge",
  "format": "wizard",
  "name": "Red Hat AI: Six Dimensions of AI",
  "targetLength": "120s",
  "duration": 158,
  "thumbnailUrl": "https://cdn.arcade.software/wizard-videos/uiV1g6l4z9gC2WkLXmsx/thumbnails/ljOZ4Pj7sASOVcAkzhge-3-216fc706-dd0e-494f-b7fa-c1d2f6f0e835.png",
  "wizardSessionId": "uiV1g6l4z9gC2WkLXmsx",
  "created": { "__arcadeIsoDate": "2026-10-22T08:41:16.033Z" },
  "publishedDate": { "__arcadeIsoDate": "2026-10-22T08:55:47.730Z" },
  "publishStatus": 2,
  "currentRevisionId": "editor-d75e8af6f448ed3a1b490cd7adddcf846f1b4129c54b509ba002e4c17f0ff017",
  "headVersion": 4,
  "editVersion": 4
}
```

**Extractable for Intake:**
- ✅ **Title** (`name`): "Red Hat AI: Six Dimensions of AI"
- ✅ **Duration** (`duration`): 158 seconds
- ✅ **Video ID** (`id`): "ljOZ4Pj7sASOVcAkzhge"
- ✅ **Created Date** (`created.__arcadeIsoDate`): "2026-10-22T08:41:16.033Z"
- ✅ **Published Date** (`publishedDate.__arcadeIsoDate`): "2026-10-22T08:55:47.730Z"
- ✅ **Thumbnail URL** (`thumbnailUrl`): Full URL to static thumbnail
- ⚠️ **Target Length** (`targetLength`): "120s" (creator's intended length, not actual)
- ⚠️ **Format** (`format`): "wizard" (indicates AI-generated video)
- ❌ **Wizard Session ID** (`wizardSessionId`): Internal ID, not useful for Intake

**Not available:**
- ❌ Voiceover script or narration text
- ❌ Scene descriptions or storyboard
- ❌ Transcript or captions
- ❌ Creator-provided description or highlights
- ❌ Topic or product tags

---

### 2. Export Metadata (serializedLatestExport)

**JSON Path:** `.props.pageProps.serializedLatestExport`

**Available fields:**
```json
{
  "id": "1Rz89OneSlyVriixaTeN",
  "version": 4,
  "outputUrl": "https://cdn.arcade.software/mp4s/ljOZ4Pj7sASOVcAkzhge_1Rz89OneSlyVriixaTeN.mp4",
  "fileSize": 19863108,
  "dimensions": { "width": 1920, "height": 1080 },
  "settings": { "format": "mp4", "width": 1920, "height": 1080, "fps": 30 },
  "status": "succeeded",
  "mux": {
    "assetId": "POkouSCGCrlxuuMyYP8PdJexjJYAGFIg29e6rVmPrv4",
    "sourceUrl": "https://cdn.arcade.software/mp4s/ljOZ4Pj7sASOVcAkzhge_1Rz89OneSlyVriixaTeN.mp4",
    "url": "https://stream.mux.com/dpPA01RslKa01NjJWmHpdd6mRm6yEJmDyvSS02R7O9xw4E.m3u8?min_resolution=720p"
  },
  "succeededAt": { "__arcadeIsoDate": "2026-10-22T09:45:24.871Z" }
}
```

**Extractable for Intake:**
- ✅ **MP4 URL** (`outputUrl`): Direct download URL
- ✅ **File Size** (`fileSize`): 19,863,108 bytes (~19 MB)
- ✅ **Dimensions** (`dimensions`): 1920×1080
- ✅ **FPS** (`settings.fps`): 30
- ✅ **Mux Streaming URL** (`mux.url`): HLS manifest for browser playback
- ⚠️ **Export Status** (`status`): "succeeded" (indicates MP4 is ready)

**Not available:**
- ❌ Caption tracks or VTT files
- ❌ Audio transcript or voice narration metadata

---

### 3. Workspace Branding (serializedHeaderData)

**JSON Path:** `.props.pageProps.serializedHeaderData`

**Available fields:**
```json
{
  "logoLinkUrl": "https://www.redhat.com/",
  "logoImageSrc": "https://cdn.arcade.software/watermark-logos/xDovi29nMhIdgOgQuvtC-1747159512235.png",
  "customCta": {
    "text": "Find out more",
    "linkUrl": "https://www.redhat.com/en",
    "buttonColor": "#EE0000",
    "textColor": "#FFFFFF"
  },
  "workspaceName": "Red Hat"
}
```

**Extractable for Intake:**
- ⚠️ **Workspace Name** (`workspaceName`): "Red Hat" (not necessarily the creator team)
- ⚠️ **Custom CTA** (`customCta.text`): "Find out more" (workspace branding, not video-specific)
- ⚠️ **Logo URL** (`logoImageSrc`): Red Hat logo (workspace branding)

**Not useful for Intake:**
- Logo and CTA are workspace-level branding, not video-specific metadata

---

## Investigated Additional Resources

### 1. oEmbed Endpoint

**URL:** `https://app.arcade.software/api/oembed?url=https://interact.redhat.com/share/videos/ljOZ4Pj7sASOVcAkzhge`

**Response:**
```json
{
  "type": "rich",
  "version": "1.0",
  "title": "Red Hat AI: Six Dimensions of AI",
  "provider_name": "Arcade",
  "provider_url": "https://arcade.software",
  "thumbnail_url": "https://interact.redhat.com/og/prompt-videos/ljOZ4Pj7sASOVcAkzhge/5f6c7e3d71d8cc2f",
  "html": "<iframe src=\"https://demo.arcade.software/video/ljOZ4Pj7sASOVcAkzhge?embed\" allowfullscreen width=\"1024\" height=\"576\" title=\"Red Hat AI: Six Dimensions of AI\"></iframe>",
  "width": 1024,
  "height": 576
}
```

**Extractable:**
- ✅ Title (duplicate of `serializedVideo.name`)
- ✅ Thumbnail URL (alternative OG image URL)

**Not available:**
- ❌ No additional content metadata beyond __NEXT_DATA__

---

### 2. Mux Streaming Manifest

**URL:** `https://stream.mux.com/dpPA01RslKa01NjJWmHpdd6mRm6yEJmDyvSS02R7O9xw4E.m3u8?min_resolution=720p`

**Response:**
```
#EXTM3U
#EXT-X-VERSION:5
#EXT-X-INDEPENDENT-SEGMENTS
#EXT-X-STREAM-INF:BANDWIDTH=1860100,AVERAGE-BANDWIDTH=1860100,CODECS="mp4a.40.2,avc1.64002a",RESOLUTION=1920x1080,CLOSED-CAPTIONS=NONE
...
```

**Finding:** `CLOSED-CAPTIONS=NONE`

**Conclusion:** Mux asset does NOT include caption tracks. No VTT or subtitle files available.

---

### 3. Predictable Caption Paths (Tested)

**Tested URLs:**
- `https://cdn.arcade.software/wizard-videos/{wizardSessionId}/captions/{videoId}.vtt` → **404**
- `https://cdn.arcade.software/wizard-videos/{wizardSessionId}/transcript/{videoId}.json` → **Not tested (unlikely)**
- Wizard session API endpoints → **Not tested (likely require authentication)**

**Conclusion:** No publicly accessible caption or transcript files via predictable CDN paths.

---

### 4. Revision Metadata

**Available fields:**
- `currentRevisionId`: "editor-d75e8af6f448ed3a1b490cd7adddcf846f1b4129c54b509ba002e4c17f0ff017"
- `headVersion`: 4
- `editVersion`: 4

**Not investigated:**
- Revision API endpoint (likely requires authentication)
- Wizard session API endpoint (likely requires authentication)

**Risk:** Attempting to access authenticated endpoints from Apps Script may:
1. Fail with 401/403 errors
2. Require API keys or OAuth tokens
3. Violate Arcade's Terms of Service

**Recommendation:** Do NOT attempt to access authenticated Arcade APIs.

---

## Content Availability Summary

| Content Type | Available? | Source | Reliability |
|--------------|------------|--------|-------------|
| **Video Title** | ✅ Yes | `serializedVideo.name` | High |
| **Duration (seconds)** | ✅ Yes | `serializedVideo.duration` | High |
| **MP4 URL** | ✅ Yes | `serializedLatestExport.outputUrl` | High (if export succeeded) |
| **Thumbnail URL** | ✅ Yes | `serializedVideo.thumbnailUrl` | High |
| **Created Date** | ✅ Yes | `serializedVideo.created` | High |
| **Published Date** | ✅ Yes | `serializedVideo.publishedDate` | High |
| **File Size** | ✅ Yes | `serializedLatestExport.fileSize` | High |
| **Dimensions** | ✅ Yes | `serializedLatestExport.dimensions` | High |
| **Workspace Name** | ⚠️ Limited | `serializedHeaderData.workspaceName` | Medium (branding, not creator team) |
| | | | |
| **Voiceover Script** | ❌ No | - | - |
| **Transcript/Captions** | ❌ No | - | - |
| **Scene Descriptions** | ❌ No | - | - |
| **Storyboard Metadata** | ❌ No | - | - |
| **Creator Description** | ❌ No | - | - |
| **Topic/Product Tags** | ❌ No | - | - |
| **Target Audience** | ❌ No | - | - |
| **Journey Stage** | ❌ No | - | - |

---

## Implications for Step 2 (Extracted Step Text)

**Current behavior (Interactive Demos):**
- Step 2 displays extracted step text from demo walkthrough
- Creators review and confirm before AI analysis

**Arcade AI Videos:**
- **No step text available** from share page
- **No voiceover script** accessible without authentication
- **No scene descriptions** or storyboard metadata

**Options:**

### Option A: Empty Step Text Field (Current Milestone 3A Implementation)
- Display: "No step text available - AI Video"
- Status: "Extracted Step Text" section shows empty or placeholder
- User flow: Creator proceeds directly to AI analysis (Milestone 3D)
- **Drawback:** Breaks the review-before-AI workflow

### Option B: Display Basic Metadata Summary
- Display extracted metadata as "source content":
  ```
  Title: Red Hat AI: Six Dimensions of AI
  Duration: 2:38
  Created: 2026-10-22
  Format: AI-Generated Video (Wizard)
  ```
- **Benefit:** Preserves Step 2 as a review stage
- **Drawback:** Not true "step text", just metadata confirmation

### Option C: Skip Step 2 for Arcade Videos
- For `window._isArcadeVideo`, collapse or hide "Extracted Step Text" section
- Display only "Source Information" with metadata
- Proceed directly to AI analysis
- **Benefit:** Clearest UX (no fake "step text")
- **Drawback:** Divergent workflow from Interactive Demos

### Option D: Gemini First, Then Review
- Reverse the workflow: AI analysis extracts transcript from MP4
- Display AI-generated transcript as "Extracted Step Text"
- Creator reviews AI-extracted content before metadata generation
- **Benefit:** Preserves review-before-metadata workflow
- **Drawback:** More complex, requires Gemini call before form population

---

## Recommended Approach

**For Milestone 3B/3C (before Gemini integration):**

**Use Option B: Display Basic Metadata Summary**

1. Populate `extractedGuide.stepTexts` with metadata summary:
   ```javascript
   stepTexts: [
     "Title: " + serializedVideo.name,
     "Duration: " + formatDuration(serializedVideo.duration),
     "Created: " + serializedVideo.created.__arcadeIsoDate.substring(0, 10),
     "Format: AI-Generated Video",
     "File Size: " + (serializedLatestExport.fileSize / 1024 / 1024).toFixed(1) + " MB"
   ]
   ```

2. Display in "Extracted Step Text" section with label:
   ```
   Source Video Information:
   • Title: Red Hat AI: Six Dimensions of AI
   • Duration: 2:38
   • Created: 2026-10-22
   • Format: AI-Generated Video
   • File Size: 19.0 MB
   ```

3. Preserves Step 2 as a review stage
4. Creator confirms source metadata before AI analysis
5. When Gemini integration added (Milestone 3D):
   - Replace metadata summary with AI-extracted transcript
   - Keep same UI section and workflow

**For Milestone 3D (Gemini integration):**

**Use Option D: Gemini-Extracted Transcript as Step Text**

1. After MP4 download, use Gemini to extract voiceover transcript
2. Populate `extractedGuide.stepTexts` with transcript segments
3. Display as "Extracted Voiceover Script" (not "Step Text")
4. Creator reviews AI-extracted transcript before metadata generation
5. Preserves review-before-AI workflow

---

## Extractable Metadata for Draft Generation (Without Gemini)

**Without Gemini video analysis, we can only infer:**

| Metadata Field | Extraction Method | Confidence |
|----------------|-------------------|------------|
| **Title** | Direct from `serializedVideo.name` | High |
| **Duration** | Direct from `serializedVideo.duration` | High |
| **Quarter** | Calculated from `publishedDate` | High |
| **Primary Product** | ❌ Not extractable | - |
| **Content Type** | ❌ Not extractable | - |
| **Journey Stage** | ❌ Not extractable | - |
| **Description** | ❌ Not extractable | - |
| **Tour Highlights** | ❌ Not extractable | - |
| **SEO Title** | Could default to video title | Medium |
| **SEO Description** | ❌ Not extractable | - |
| **CTA Links** | Could extract from `serializedHeaderData.customCta` | Low (workspace branding, not video-specific) |

**Conclusion:** Without Gemini, Arcade AI Videos cannot generate meaningful metadata drafts. Manual completion would be required for all content fields.

---

## Final Recommendation

1. **Milestone 3B:** Extract and display basic metadata summary in Step 2
   - Shows: title, duration, created date, format, file size
   - Preserves review stage without fake "step text"

2. **Milestone 3C:** Enable manual metadata completion
   - Skip AI draft generation (no step text to analyze)
   - Creator manually completes all content fields
   - Valid workflow for creators who don't want AI analysis

3. **Milestone 3D:** Gemini video analysis extracts transcript
   - Replace metadata summary with AI-extracted voiceover transcript
   - Display as "Extracted Voiceover Script"
   - Creator reviews before AI metadata generation
   - Preserves review-before-AI workflow

4. **Do NOT attempt:**
   - Authenticated Arcade API calls (ToS violation risk)
   - Wizard session endpoint access (requires auth)
   - Revision metadata fetching (requires auth)
   - Caption/transcript CDN path guessing (404s, unreliable)

---

## Test Case: Second Arcade AI Video (Optional)

**If a second test URL is readily available:**
- Verify consistent `__NEXT_DATA__` structure
- Confirm no captions in Mux manifest
- Check for any additional metadata fields

**Not required for this investigation.**

---

## Conclusion

Arcade AI Video share pages expose **only basic metadata** (title, duration, MP4 URL, thumbnail). No voiceover scripts, captions, or scene descriptions are accessible without authentication.

**Step 2 workflow** can be preserved by displaying a metadata summary instead of step text, then replacing it with Gemini-extracted transcript in Milestone 3D.

**Gemini video analysis remains essential** for meaningful metadata generation.
