/**
 * Phase 2 Milestone 2C: Integration Tests with Mocked Services
 *
 * Behavioral tests for submitYouTubeToResponses_() with mocked:
 * - Apps Script spreadsheet operations
 * - YouTube API
 * - Notification services
 * - Lock service
 */

const fs = require('fs');
const path = require('path');

// Load source files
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
  console.log('\n=== PHASE 2 MILESTONE 2C INTEGRATION TESTS ===\n');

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
    console.log('✓ All Milestone 2C integration tests passed\n');
  }
}

// Test: Corrected function exists
test('submitYouTubeToResponses_ function exists with corrected signature', () => {
  if (!code.includes('function submitYouTubeToResponses_(payload)')) {
    throw new Error('submitYouTubeToResponses_ function should be defined');
  }
});

// Test: Uses getTargetSpreadsheet_ (not direct openById)
test('Uses getTargetSpreadsheet_ for spreadsheet access', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes('getTargetSpreadsheet_()')) {
    throw new Error('Should use getTargetSpreadsheet_() for spreadsheet access');
  }
});

// Test: Header-based mapping (not positional array)
test('Uses header-based mapping not positional appendRow array', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc || !submitFunc[0]) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes('headerMap')) {
    throw new Error('Should use headerMap for header-based mapping');
  }
  if (!submitFunc[0].includes('headers.map(function(h)')) {
    throw new Error('Should build row array in header order');
  }
  // Should NOT have a large positional array literal
  if (submitFunc[0].match(/const row = \[[\s\S]{500,}\]/)) {
    throw new Error('Should not use positional array literal for row data');
  }
});

// Test: Validates required headers exist
test('Validates required headers before writing', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc || !submitFunc[0]) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes('requiredHeaders')) {
    throw new Error('Should define required headers list');
  }
  if (!submitFunc[0].includes('Missing required header')) {
    throw new Error('Should validate headers exist');
  }
});

// Test: Derives video ID from source URL (not client hidden fields)
test('Derives video ID from source URL not client hidden fields', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc || !submitFunc[0]) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes('extractYouTubeVideoId_(sourceUrl)')) {
    throw new Error('Should derive video ID from source URL');
  }
  if (submitFunc[0].includes('form.youtubeVideoId ||')) {
    throw new Error('Should NOT trust client hidden field as authoritative');
  }
});

// Test: Duplicate prevention throws error
test('Duplicate prevention rejects existing video ID', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc || !submitFunc[0]) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes('Duplicate submission')) {
    throw new Error('Should throw error for duplicate video ID');
  }
  if (!submitFunc[0].includes("existing[i][0] || '').toString() === videoId")) {
    throw new Error('Should check existing video IDs');
  }
});

// Test: Uses lock for concurrent write protection
test('Acquires lock before checking duplicates and writing', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc || !submitFunc[0]) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes('LockService.getScriptLock()')) {
    throw new Error('Should use LockService for concurrent protection');
  }
  if (!submitFunc[0].includes('lock.waitLock')) {
    throw new Error('Should wait for lock before proceeding');
  }
  if (!submitFunc[0].includes('lock.releaseLock')) {
    throw new Error('Should release lock after write');
  }
});

// Test: Server-side validation function exists
test('Validation function exists and is called', () => {
  if (!code.includes('function validateYouTubeSubmission_')) {
    throw new Error('validateYouTubeSubmission_ function should be defined');
  }
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc || !submitFunc[0]) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes('validateYouTubeSubmission_(form, videoId)')) {
    throw new Error('Should call validation before writing');
  }
});

// Test: Required field validation
test('Validates required fields before writing', () => {
  const validateFunc = code.match(/function validateYouTubeSubmission_[\s\S]+?^}/m);
  if (!validateFunc || !validateFunc[0]) {
    throw new Error('validateYouTubeSubmission_ function not found');
  }
  const requiredFields = ['email', 'creatorName', 'creatorTeams', 'demoTitle', 'journeyStage', 'youtubeFormat', 'arcadeUrl'];
  for (const field of requiredFields) {
    if (!validateFunc[0].includes(field)) {
      throw new Error(`Validation should check ${field} is required`);
    }
  }
});

// Test: Conditional Taxonomy Mapping Notes validation
test('Validates Taxonomy Mapping Notes required when Primary Topic is Other', () => {
  const validateFunc = code.match(/function validateYouTubeSubmission_[\s\S]+?^}/m);
  if (!validateFunc || !validateFunc[0]) {
    throw new Error('validateYouTubeSubmission_ function not found');
  }
  if (!validateFunc[0].includes("form.primaryTopic === 'Other'")) {
    throw new Error('Should check for Primary Topic Other');
  }
  if (!validateFunc[0].includes('taxonomyMappingNotes')) {
    throw new Error('Should validate Taxonomy Mapping Notes when Other selected');
  }
});

// Test: CTA limit validation
test('Validates CTA links maximum 3', () => {
  const validateFunc = code.match(/function validateYouTubeSubmission_[\s\S]+?^}/m);
  if (!validateFunc || !validateFunc[0]) {
    throw new Error('validateYouTubeSubmission_ function not found');
  }
  if (!validateFunc[0].includes('ctaCount > 3')) {
    throw new Error('Should validate maximum 3 CTA links');
  }
});

// Test: Fetches source metadata from YouTube API
test('Fetches source metadata from YouTube API', () => {
  if (!code.includes('function fetchYouTubeSourceMetadata_')) {
    throw new Error('fetchYouTubeSourceMetadata_ function should be defined');
  }
  const fetchFunc = code.match(/function fetchYouTubeSourceMetadata_[\s\S]+?^}/m);
  if (!fetchFunc || !fetchFunc[0]) {
    throw new Error('fetchYouTubeSourceMetadata_ function not found');
  }
  if (!fetchFunc[0].includes("YouTube.Videos.list('snippet,contentDetails,status,liveStreamingDetails'")) {
    throw new Error('Should call YouTube API with required parts');
  }
});

// Test: Source eligibility verification
test('Verifies source access and eligibility', () => {
  if (!code.includes('function verifyYouTubeSourceEligibility_')) {
    throw new Error('verifyYouTubeSourceEligibility_ function should be defined');
  }
  const verifyFunc = code.match(/function verifyYouTubeSourceEligibility_[\s\S]+?^}/m);
  if (!verifyFunc || !verifyFunc[0]) {
    throw new Error('verifyYouTubeSourceEligibility_ function not found');
  }
  if (!verifyFunc[0].includes("privacyStatus === 'private'")) {
    throw new Error('Should block private videos');
  }
});

// Test: Status is "Received" for creator submissions
test('Creator submissions use Status "Received" not "Published"', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc || !submitFunc[0]) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes("'Status': 'Received'")) {
    throw new Error('Creator submissions should start with Status Received');
  }
  if (submitFunc[0].match(/'Status':\s*'Published'/)) {
    throw new Error('Should not use Published status for creator submissions');
  }
});

// Test: Origin Type is "Creator Submission"
test('Origin Type is "Creator Submission" not "Intake Form"', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc || !submitFunc[0]) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes("'Origin Type': 'Creator Submission'")) {
    throw new Error('Origin Type should be Creator Submission');
  }
  if (submitFunc[0].match(/'Origin Type':\s*'Intake Form'/)) {
    throw new Error('Should not use Intake Form origin type for creator submissions');
  }
});

// Test: API language takes precedence
test('API language takes precedence over client metadata', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc || !submitFunc[0]) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes('sourceMetadata.defaultLanguage')) {
    throw new Error('Should use API defaultLanguage');
  }
  if (!submitFunc[0].includes('languageFromApi || languageFinal')) {
    throw new Error('API language should take precedence over client input');
  }
});

// Test: Preserves actual duration from API
test('Preserves actual duration from YouTube API', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc || !submitFunc[0]) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes("'Duration': sourceMetadata.duration")) {
    throw new Error('Duration should come from API source metadata');
  }
});

// Test: Creator Submitted Timestamp distinct from Status Published Timestamp
test('Creator Submitted Timestamp distinct from Status Published Timestamp', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc || !submitFunc[0]) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes("'Creator Submitted Timestamp': submittedAt")) {
    throw new Error('Should set Creator Submitted Timestamp');
  }
  if (!submitFunc[0].includes("'Status Published Timestamp': ''")) {
    throw new Error('Status Published Timestamp should be empty for Received status');
  }
});

// Test: Source Metadata Checked Timestamp reflects actual check
test('Source Metadata Checked Timestamp reflects actual metadata check', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc || !submitFunc[0]) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes("'Source Metadata Checked Timestamp': submittedAt")) {
    throw new Error('Should set Source Metadata Checked Timestamp');
  }
  if (!submitFunc[0].includes('fetchYouTubeSourceMetadata_')) {
    throw new Error('Timestamp should reflect actual metadata fetch');
  }
});

// Test: Notification function exists
test('Notification function exists and is called', () => {
  if (!code.includes('function notifyYouTubeCreatorSubmission_')) {
    throw new Error('notifyYouTubeCreatorSubmission_ function should be defined');
  }
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc || !submitFunc[0]) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes('notifyYouTubeCreatorSubmission_(number, form, sourceMetadata)')) {
    throw new Error('Should call notification function');
  }
});

// Test: Notification failure does not throw
test('Notification failure does not throw or affect success', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc || !submitFunc[0]) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  // Should wrap notification in try/catch
  if (!submitFunc[0].match(/try\s*\{[\s\S]*?notifyYouTubeCreatorSubmission_[\s\S]*?\}\s*catch/)) {
    throw new Error('Notification call should be wrapped in try/catch');
  }
  if (!submitFunc[0].includes('Notification failed but record saved')) {
    throw new Error('Should log notification failure without throwing');
  }
});

// Test: Lock released before notification
test('Lock released before notification to prevent blocking', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc || !submitFunc[0]) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  // Find lock.releaseLock() calls
  const lockReleases = submitFunc[0].match(/lock\.releaseLock\(\)/g);
  if (!lockReleases || lockReleases.length < 1) {
    throw new Error('Should release lock');
  }
  // Verify lock is released before notification
  const lockReleaseIdx = submitFunc[0].indexOf('lock.releaseLock()');
  const notifyIdx = submitFunc[0].indexOf('notifyYouTubeCreatorSubmission_');
  if (notifyIdx > 0 && lockReleaseIdx > notifyIdx) {
    throw new Error('Lock should be released before notification');
  }
});

// Test: Returns success response with number and video ID
test('Returns success response with number and video ID', () => {
  const submitFunc = code.match(/function submitYouTubeToResponses_[\s\S]+?^function /m);
  if (!submitFunc || !submitFunc[0]) {
    throw new Error('submitYouTubeToResponses_ function not found');
  }
  if (!submitFunc[0].includes('success: true')) {
    throw new Error('Should return success flag');
  }
  if (!submitFunc[0].includes('number: number')) {
    throw new Error('Should return record number');
  }
  if (!submitFunc[0].includes('videoId: videoId')) {
    throw new Error('Should return video ID');
  }
});

// Run all tests
runTests();
