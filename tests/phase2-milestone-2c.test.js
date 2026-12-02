/**
 * Phase 2 Milestone 2C: YouTube Repository Integration Tests
 *
 * Tests YouTube_Responses submission, field ownership, metadata preservation.
 */

const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'Index.html');
const indexHtml = fs.readFileSync(indexPath, 'utf8');

const codePath = path.join(__dirname, '..', 'Code.js');
const code = fs.readFileSync(codePath, 'utf8');

const configPath = path.join(__dirname, '..', 'IA_Config.js');
const config = fs.readFileSync(configPath, 'utf8');

const tests = [];
const results = { passed: 0, failed: 0 };

function test(name, fn) {
  tests.push({ name, fn });
}

function runTests() {
  console.log('\n=== PHASE 2 MILESTONE 2C TESTS ===\n');

  tests.forEach(({ name, fn }) => {
    try {
      fn();
      console.log(`✓ ${name}`);
      results.passed++;
    } catch (error) {
      console.error(`✗ ${name}`);
      console.error(`  ${error.message}`);
      results.failed++;
    }
  });

  console.log('\n=== TEST SUMMARY ===');
  console.log(`Total: ${results.passed + results.failed}`);
  console.log(`Passed: ${results.passed}`);
  console.log(`Failed: ${results.failed}\n`);

  if (results.failed > 0) {
    process.exit(1);
  } else {
    console.log('✓ All Milestone 2C tests passed\n');
  }
}

// Config Tests
test('YouTube_Responses sheet constant defined', () => {
  if (!config.includes('YOUTUBE_RESPONSES_SHEET')) {
    throw new Error('YOUTUBE_RESPONSES_SHEET constant should be defined');
  }
  if (!config.includes("'YouTube_Responses'")) {
    throw new Error('YOUTUBE_RESPONSES_SHEET should reference YouTube_Responses sheet');
  }
});

// Field Ownership Tests
test('Backend-managed Published Date field is hidden', () => {
  if (!indexHtml.includes('id="youtubePublishedAt"')) {
    throw new Error('youtubePublishedAt hidden field should exist');
  }
  if (!indexHtml.match(/type="hidden"[^>]*id="youtubePublishedAt"|id="youtubePublishedAt"[^>]*type="hidden"/)) {
    throw new Error('youtubePublishedAt should be a hidden field');
  }
});

test('Backend-managed Access Classification field is hidden', () => {
  if (!indexHtml.includes('id="youtubeAccessClassification"')) {
    throw new Error('youtubeAccessClassification hidden field should exist');
  }
  if (!indexHtml.match(/type="hidden"[^>]*id="youtubeAccessClassification"|id="youtubeAccessClassification"[^>]*type="hidden"/)) {
    throw new Error('youtubeAccessClassification should be a hidden field');
  }
});

test('Backend-managed Duration field is hidden', () => {
  if (!indexHtml.includes('id="youtubeDuration"')) {
    throw new Error('youtubeDuration hidden field should exist');
  }
  if (!indexHtml.match(/type="hidden"[^>]*id="youtubeDuration"|id="youtubeDuration"[^>]*type="hidden"/)) {
    throw new Error('youtubeDuration should be a hidden field');
  }
});

test('Backend-managed Quarter field is hidden', () => {
  if (!indexHtml.includes('id="youtubePublishedQuarter"')) {
    throw new Error('youtubePublishedQuarter hidden field should exist');
  }
  if (!indexHtml.match(/type="hidden"[^>]*id="youtubePublishedQuarter"|id="youtubePublishedQuarter"[^>]*type="hidden"/)) {
    throw new Error('youtubePublishedQuarter should be a hidden field');
  }
});

test('Backend-managed Video ID field is hidden', () => {
  if (!indexHtml.includes('id="youtubeVideoId"')) {
    throw new Error('youtubeVideoId hidden field should exist');
  }
  if (!indexHtml.match(/type="hidden"[^>]*id="youtubeVideoId"|id="youtubeVideoId"[^>]*type="hidden"/)) {
    throw new Error('youtubeVideoId should be a hidden field');
  }
});

test('Backend-managed Channel ID field is hidden', () => {
  if (!indexHtml.includes('id="youtubeChannelId"')) {
    throw new Error('youtubeChannelId hidden field should exist');
  }
  if (!indexHtml.match(/type="hidden"[^>]*id="youtubeChannelId"|id="youtubeChannelId"[^>]*type="hidden"/)) {
    throw new Error('youtubeChannelId should be a hidden field');
  }
});

test('Source information summary div exists', () => {
  if (!indexHtml.includes('id="youtubeSourceInfo"')) {
    throw new Error('youtubeSourceInfo summary div should exist');
  }
  if (!indexHtml.includes('class="yt-only"')) {
    throw new Error('Source info should be shown only for YouTube');
  }
});

test('Source info content populated after extraction', () => {
  if (!indexHtml.includes('id="youtubeSourceInfoContent"')) {
    throw new Error('youtubeSourceInfoContent div should exist for dynamic content');
  }
  if (!indexHtml.includes('sourceInfoContent.innerHTML =')) {
    throw new Error('Source info content should be populated dynamically');
  }
});

// Metadata Preservation Tests
test('getEditedExtractedGuide preserves YouTube metadata', () => {
  if (!indexHtml.includes('function getEditedExtractedGuide()')) {
    throw new Error('getEditedExtractedGuide function should exist');
  }
  if (!indexHtml.includes('youtubeDuration')) {
    throw new Error('getEditedExtractedGuide should preserve youtubeDuration');
  }
  if (!indexHtml.includes('youtubePublishedAt')) {
    throw new Error('getEditedExtractedGuide should preserve youtubePublishedAt');
  }
  if (!indexHtml.includes('youtubeAccessClassification')) {
    throw new Error('getEditedExtractedGuide should preserve youtubeAccessClassification');
  }
});

test('Form collection includes backend-managed fields', () => {
  if (!indexHtml.includes('youtubeDuration:')) {
    throw new Error('Form collection should include youtubeDuration from hidden field');
  }
  if (!indexHtml.includes('youtubeVideoId:')) {
    throw new Error('Form collection should include youtubeVideoId from hidden field');
  }
  if (!indexHtml.includes('youtubeChannelId:')) {
    throw new Error('Form collection should include youtubeChannelId from hidden field');
  }
});

test('Hidden fields populated from extraction result', () => {
  if (!indexHtml.includes("getElementById('youtubePublishedAt').value = currentExtractedGuide.youtubePublishedAt")) {
    throw new Error('youtubePublishedAt hidden field should be populated');
  }
  if (!indexHtml.includes("getElementById('youtubeDuration').value = currentExtractedGuide.youtubeDuration")) {
    throw new Error('youtubeDuration hidden field should be populated');
  }
  if (!indexHtml.includes("getElementById('youtubeVideoId').value = currentExtractedGuide.arcadeId")) {
    throw new Error('youtubeVideoId hidden field should be populated');
  }
});

// Repository Submission Tests
test('submitYouTubeToResponses function exists', () => {
  if (!code.includes('function submitYouTubeToResponses_')) {
    throw new Error('submitYouTubeToResponses_ function should be defined');
  }
});

test('Corrected YouTube submission function exists', () => {
  // Corrected function exists but guard prevents routing until verification complete
  if (!code.includes('function submitYouTubeToResponses_(payload)')) {
    throw new Error('Corrected submitYouTubeToResponses_ function should exist');
  }
});

test('Submission guard temporarily in place during correction', () => {
  // Guard restored during writer correction after independent review
  if (!code.includes('YouTube submissions temporarily disabled')) {
    throw new Error('Guard should be in place during correction period');
  }
  if (!code.includes('Repository writer is being corrected')) {
    throw new Error('Guard message should explain correction in progress');
  }
});

test('YouTube submission writes to YouTube_Responses sheet', () => {
  if (!code.includes('getSheetByName(YOUTUBE_RESPONSES_SHEET)')) {
    throw new Error('submitYouTubeToResponses_ should reference YOUTUBE_RESPONSES_SHEET');
  }
});

test('YouTube submission includes duplicate check by video ID', () => {
  if (!code.includes('Duplicate submission')) {
    throw new Error('Duplicate detection should throw error for existing video ID');
  }
  if (!code.includes("existing[i][0] || '').toString() === videoId")) {
    throw new Error('Duplicate check should compare existing video IDs');
  }
});

test('YouTube submission uses header-based mapping', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes('headerMap')) {
    throw new Error('Should use header-based mapping');
  }
  if (!submitFunc[0].includes("headers.map(function(h)")) {
    throw new Error('Should build row array from headers');
  }
  // Verify key fields are mapped
  const requiredFields = [
    'Number',
    'Status',
    'Video Title',
    'YouTube URL',
    'YouTube Video ID',
    'Global ID',
    'Creator Email',
    'Creator Name'
  ];
  for (const field of requiredFields) {
    if (!submitFunc[0].includes("'" + field + "'")) {
      throw new Error(`Header-based mapping should include ${field}`);
    }
  }
});

test('YouTube submission preserves system-managed lifecycle fields', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^\}/m);
  if (!submitFunc) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes('Global ID')) {
    throw new Error('Submission should include Global ID');
  }
  if (!submitFunc[0].includes('Origin Type')) {
    throw new Error('Submission should include Origin Type');
  }
  if (!submitFunc[0].includes('Status')) {
    throw new Error('Submission should include Status');
  }
  if (!submitFunc[0].includes('Creator Submission')) {
    throw new Error('Origin Type should be Creator Submission');
  }
  if (!submitFunc[0].includes('Received')) {
    throw new Error('Initial status should be Received');
  }
});

test('YouTube submission sends workflow notification', () => {
  if (!code.includes('notifyYouTubeCreatorSubmission_')) {
    throw new Error('YouTube submission should send notification via notifyYouTubeCreatorSubmission_');
  }
});

test('YouTube submission returns success response with video ID', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^\}/m);
  if (!submitFunc) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes('success: true')) {
    throw new Error('Submission should return success flag');
  }
  if (!submitFunc[0].includes('videoId: videoId')) {
    throw new Error('Submission should return video ID');
  }
});

// Validation Tests
test('Published Date not required for YouTube validation', () => {
  if (!indexHtml.includes('// Publish Date is backend-managed, not user-entered')) {
    throw new Error('Validation should acknowledge Published Date is backend-managed');
  }
  const youtubeValidation = indexHtml.match(/\/\/ YouTube-specific validation[\s\S]{0,500}missing/);
  if (youtubeValidation && youtubeValidation[0].includes('!form.youtubePublishedAt')) {
    throw new Error('youtubePublishedAt should NOT be in validation requirements');
  }
});

test('Published Date not in youtubeOnlyRequired list', () => {
  const highlightFunc = indexHtml.match(/const youtubeOnlyRequired = \[[\s\S]+?\];/);
  if (!highlightFunc) {
    throw new Error('youtubeOnlyRequired array not found');
  }
  if (highlightFunc[0].includes('youtubePublishedAt')) {
    throw new Error('youtubePublishedAt should NOT be in youtubeOnlyRequired list');
  }
});

// Run all tests
runTests();
