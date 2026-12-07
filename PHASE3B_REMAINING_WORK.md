# Phase 3B Remaining Implementation

## Completed (Tasks 1-2)

✅ **Server-Side Architecture** - Unified metadata generation pipeline
- Extended `buildMetadataPrompt()` for Arcade AI Video with appropriate video analysis instructions
- Rewrote `generateDraftFromArcadeVideo_()` to use `callGemini_()` with video fileData
- Uses existing `normalizeDraft()`, `parseModelJson()`, MODEL_ID, PROMPT_VERSION
- Removed all heuristic mapping functions (mapVideoAnalysisToDraft_, mapContentTypeInference_, etc.)
- Preserved video upload/processing/cleanup workflow functions in Code.js
- All 223 tests passing including 10 new Phase 3B architecture tests

✅ **Deployment Safety** - Test file exclusion
- Added `Test_*.js` pattern to `.claspignore`
- Prevents Test_Video_Understanding.js POC from being deployed

## Remaining Work

### Task 3: Step 2 UI for Arcade AI Videos

**Location:** `Index.html`

**Requirements:**
1. **Conditional rendering** based on `window._isArcadeVideo` flag (already set at line 1582)
2. **Display fields** for Arcade AI Videos in Step 2:
   ```html
   <div id="arcade-video-source-info" style="display: none;">
     <!-- Show when window._isArcadeVideo === true -->
     
     <div class="source-video-thumbnail">
       <!-- Display extractedGuide.arcadeVideoThumbnailUrl if available -->
       <img src="..." alt="Video thumbnail">
     </div>
     
     <div class="source-video-link">
       <a href="extractedGuide.guideUrl" target="_blank">View original video</a>
     </div>
     
     <div class="video-metadata">
       <p>Asset Type: Arcade AI Video</p>
       <p>Duration: <span id="video-duration-display"></span> seconds</p>
       <p>Created: <span id="video-creation-date"></span></p>
     </div>
     
     <div class="video-availability">
       <p class="mp4-available" style="display: none;">
         ✓ Video available for AI analysis
       </p>
       <p class="mp4-unavailable" style="display: none;">
         ✗ MP4 export not available - cannot analyze video
       </p>
     </div>
     
     <div class="additional-context-field">
       <label for="additionalContextInput">Additional Context (Optional)</label>
       <textarea id="additionalContextInput" 
                 placeholder="Any additional context to help AI understand this video..."></textarea>
       <p class="field-help">
         This optional information will be included in the AI analysis prompt.
       </p>
     </div>
     
     <div class="ai-analysis-explanation">
       <p><strong>What happens when you Generate Draft:</strong></p>
       <p>The AI will analyze the actual video content - visuals, narration, UI screens shown,
          and demonstrated workflows - to generate metadata suggestions.</p>
     </div>
   </div>
   ```

3. **Hide Extracted Step Text section** for Arcade AI Videos only:
   ```javascript
   // In displayExtractedContent() or equivalent function
   if (window._isArcadeVideo) {
     document.getElementById('extracted-step-text-section').style.display = 'none';
   } else {
     document.getElementById('extracted-step-text-section').style.display = 'block';
   }
   ```

4. **Update populateFormFromExtraction()** (around line 1715):
   ```javascript
   else if (window._isArcadeVideo) {
     // Show Arcade Video source info
     document.getElementById('arcade-video-source-info').style.display = 'block';
     
     // Populate video metadata
     document.getElementById('video-duration-display').textContent = 
       currentExtractedGuide.arcadeVideoDuration || 'Unknown';
     document.getElementById('video-creation-date').textContent = 
       currentExtractedGuide.arcadeVideoCreatedAt || 'Unknown';
     
     // Show MP4 availability
     if (currentExtractedGuide.arcadeVideoMp4Url) {
       document.querySelector('.mp4-available').style.display = 'block';
       document.querySelector('.mp4-unavailable').style.display = 'none';
     } else {
       document.querySelector('.mp4-available').style.display = 'none';
       document.querySelector('.mp4-unavailable').style.display = 'block';
     }
     
     // Hide step text section
     document.getElementById('extracted-step-text-section').style.display = 'none';
   }
   ```

### Task 4: Form Behavior and Safety

**Location:** `Index.html` (generateDraft function and related)

**Requirements:**

1. **Pass Additional Context to server:**
   ```javascript
   function generateDraft() {
     const additionalContext = window._isArcadeVideo 
       ? document.getElementById('additionalContextInput').value.trim()
       : '';
     
     google.script.run
       .withSuccessHandler(onDraftGenerated)
       .withFailureHandler(onDraftGenerationFailed)
       .generateDraftFromGuide({
         extractedGuide: currentExtractedGuide,
         sessionId: SESSION_ID,
         additionalContext: additionalContext  // New parameter
       });
   }
   ```

2. **Preserve video duration after draft generation:**
   ```javascript
   function populateFormFromDraft(draft) {
     // ... existing population logic ...
     
     // For Arcade AI Videos, preserve actual duration
     if (window._isArcadeVideo && currentExtractedGuide.arcadeVideoDuration) {
       document.getElementById('duration').value = currentExtractedGuide.arcadeVideoDuration;
       document.getElementById('duration').readOnly = true;
     }
   }
   ```

3. **Use "The video covers:" for Arcade AI Video descriptions:**
   - Already handled server-side in buildMetadataPrompt()
   - No client change needed

4. **Default Arcade AI Video destinations to The Interact Hub:**
   ```javascript
   // In form population or initialization
   if (window._isArcadeVideo) {
     document.getElementById('destination').value = 'The Interact Hub';
   }
   ```

5. **Clear asset-specific metadata when switching assets:**
   ```javascript
   function resetAssetSpecificFields() {
     // Existing reset logic
     
     // Clear Arcade Video specific fields
     if (document.getElementById('additionalContextInput')) {
       document.getElementById('additionalContextInput').value = '';
     }
     document.getElementById('arcade-video-source-info').style.display = 'none';
     
     // Show step text section by default
     document.getElementById('extracted-step-text-section').style.display = 'block';
   }
   ```

6. **Failure handling UI:**
   ```javascript
   function onDraftGenerationFailed(error) {
     // Parse stage from error message if available
     let errorMessage = error.message || 'Draft generation failed';
     let stage = 'Unknown stage';
     
     if (errorMessage.includes('MP4 download failed')) {
       stage = 'Video download';
     } else if (errorMessage.includes('upload failed')) {
       stage = 'Gemini upload';
     } else if (errorMessage.includes('processing')) {
       stage = 'Video processing';
     }
     
     showError(`Draft generation failed at: ${stage}\n\n${errorMessage}\n\nYou can complete the metadata form manually.`);
     
     // Clear video analysis flag
     window._videoAnalysisPerformed = false;
   }
   ```

**Validation (existing Code.js functions):**
- `isArcadeVideoUrl_()` already validates exact hostname matching for source URLs
- Need to add redirect destination validation in Code.js:
  ```javascript
  // In extractArcadeVideoMetadata_() after fetching source page
  const finalUrl = response.getHeaders()['location'] || sourceUrl;
  if (!isArcadeVideoUrl_(finalUrl)) {
    throw new Error('URL redirected to untrusted destination');
  }
  ```

### Task 5: Executable Tests

**Location:** New file `tests/phase3b-video-workflow.test.js`

**Requirements:**
- Mock Gemini File API responses
- Test full workflow: upload → process → analyze → cleanup
- Test error cases:
  - Download failure (bad MP4 URL)
  - Upload failure (Gemini API error)
  - Processing timeout
  - Analysis failure
  - Cleanup on success and failure
- Test existing YouTube/Demo behavior preserved
- Test UI state switching between asset types
- Test duration preservation after draft generation

**Approach:**
```javascript
// Mock UrlFetchApp and test workflow
test('Video upload and processing workflow', () => {
  // Mock successful upload
  // Mock successful processing
  // Mock successful analysis
  // Verify cleanup called
});

test('Cleanup called on upload failure', () => {
  // Mock upload failure
  // Verify cleanup attempted
  // Verify error thrown
});

test('Duration preserved for Arcade AI Video', () => {
  // Set window._isArcadeVideo = true
  // Set currentExtractedGuide.arcadeVideoDuration
  // Call populateFormFromDraft()
  // Verify duration field value and readOnly state
});
```

### Task 6: DEV Deployment and Verification

**Steps:**
1. Run all tests: `npm test` - should show 223+ passing
2. Deploy to DEV: `clasp push`
3. Manual test with Six Dimensions video: https://interact.redhat.com/share/videos/ljOZ4Pj7sASOVcAkzhge
4. **Verify and report:**
   - File size downloaded
   - Upload duration
   - Processing duration
   - Analysis duration
   - Total execution time
   - Model used (should be MODEL_ID value from IA_Config.js)
   - Metadata quality (description, products, tour highlights, TDP, Sales Tactic)
   - Cleanup success (check Apps Script execution logs)
5. If manual verification requires production access, provide exact steps for user instead

### Task 7: Final Commit and Push

**After all tests pass and DEV verification complete:**
```bash
git add -A
git commit -m "feat(phase3b): complete Arcade AI Video Step 2 UI and form behavior

- Add Arcade Video source info display in Step 2
- Include Additional Context field for creator input
- Preserve actual video duration after draft generation
- Default Arcade Video destination to The Interact Hub
- Clear asset-specific UI state when switching types
- Add failure handling UI with stage identification
- Add redirect destination validation
- Add executable video workflow tests

All tests passing
Manual DEV verification complete

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"

git push origin feat/phase2-youtube-integration
```

## Notes

- Server-side unified metadata pipeline is complete and tested
- Remaining work is primarily UI integration and manual verification
- No schema changes, Hub modifications, or production deployment required
- All Interactive Demo requirements preserved for Arcade AI Videos
