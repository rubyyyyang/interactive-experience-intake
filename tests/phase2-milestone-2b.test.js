/**
 * Phase 2 Milestone 2B: YouTube UI and AI Integration Tests
 *
 * Tests conditional YouTube fields, AI metadata generation for YouTube,
 * field visibility, validation, and submission guard.
 */

const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'Index.html');
const indexHtml = fs.readFileSync(indexPath, 'utf8');

const configPath = path.join(__dirname, '..', 'IA_Config.js');
const config = fs.readFileSync(configPath, 'utf8');

const geminiPath = path.join(__dirname, '..', 'IA_Gemini.js');
const gemini = fs.readFileSync(geminiPath, 'utf8');

const codePath = path.join(__dirname, '..', 'Code.js');
const code = fs.readFileSync(codePath, 'utf8');

const tests = [];
const results = { passed: 0, failed: 0 };

function test(name, fn) {
  tests.push({ name, fn });
}

function runTests() {
  console.log('\n=== PHASE 2 MILESTONE 2B TESTS ===\n');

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
    console.log('✓ All Milestone 2B tests passed\n');
  }
}

// Config Tests
test('YouTube format options defined in IA_Config', () => {
  if (!config.includes('youtubeFormats:')) {
    throw new Error('youtubeFormats field options should be defined');
  }
  if (!config.includes("'Video'") || !config.includes("'Short'") || !config.includes("'Livestream'")) {
    throw new Error('YouTube format options should include Video, Short, Livestream');
  }
});

test('YouTube access classification options defined', () => {
  if (!config.includes('youtubeAccessClassifications:')) {
    throw new Error('youtubeAccessClassifications should be defined');
  }
  if (!config.includes("'Public'") || !config.includes("'Unlisted'")) {
    throw new Error('Access classification options incomplete');
  }
});

// UI Tests
test('YouTube format field exists in form', () => {
  if (!indexHtml.includes('id="youtubeFormat"')) {
    throw new Error('YouTube format field should exist');
  }
});

test('YouTube channel field exists and allows manual entry', () => {
  if (!indexHtml.includes('id="youtubeChannel"')) {
    throw new Error('YouTube channel field should exist');
  }
  // Should NOT be readonly to allow manual fallback
  if (indexHtml.match(/id="youtubeChannel"[^>]*readonly/)) {
    throw new Error('YouTube channel should allow manual entry when API fails');
  }
});

test('YouTube publish date field is backend-managed (Milestone 2C)', () => {
  if (!indexHtml.includes('id="youtubePublishedAt"')) {
    throw new Error('YouTube publish date field should exist');
  }
  // Milestone 2C: Backend-managed field is now hidden, not user-editable
  if (!indexHtml.match(/type="hidden"[^>]*id="youtubePublishedAt"|id="youtubePublishedAt"[^>]*type="hidden"/)) {
    throw new Error('YouTube publish date should be hidden field (backend-managed)');
  }
});

test('YouTube series field exists', () => {
  if (!indexHtml.includes('id="youtubeSeries"')) {
    throw new Error('YouTube series field should exist');
  }
});

test('YouTube livestream conditional fields exist', () => {
  if (!indexHtml.includes('id="youtubeLivestreamFields"')) {
    throw new Error('Livestream conditional container should exist');
  }
  if (!indexHtml.includes('id="youtubeLivestreamEvent"')) {
    throw new Error('Livestream event field should exist');
  }
  if (!indexHtml.includes('id="youtubeSpeakers"')) {
    throw new Error('Livestream speakers field should exist');
  }
});

test('YouTube language and captions field exists', () => {
  if (!indexHtml.includes('id="youtubeLanguageCaptions"')) {
    throw new Error('Language and captions field should exist');
  }
});

test('YouTube fields use yt-only class for conditional visibility', () => {
  if (!indexHtml.match(/class="yt-only"/)) {
    throw new Error('YouTube-only fields should use yt-only class');
  }
});

test('Arcade-only fields use yt-hide class', () => {
  if (!indexHtml.match(/class="yt-hide"/)) {
    throw new Error('Arcade-only fields should use yt-hide class');
  }
});

test('Primary Topic NOT hidden for YouTube', () => {
  // Primary Topic is optional for YouTube but not hidden
  if (indexHtml.match(/id="primaryTopic"[^>]*class="[^"]*yt-hide/)) {
    throw new Error('Primary Topic should NOT be hidden - it is optional for YouTube');
  }
});

test('toggleYouTubeFields function exists', () => {
  if (!indexHtml.includes('function toggleYouTubeFields(')) {
    throw new Error('toggleYouTubeFields function should be defined');
  }
});

test('toggleYouTubeLivestreamFields function exists', () => {
  if (!indexHtml.includes('function toggleYouTubeLivestreamFields(')) {
    throw new Error('toggleYouTubeLivestreamFields function should be defined');
  }
});

test('YouTube format select is populated from options', () => {
  if (!indexHtml.match(/populateSelect\('youtubeFormat'/)) {
    throw new Error('YouTube format select should be populated from options');
  }
});

test('YouTube fields populated on extraction', () => {
  if (!indexHtml.includes("youtubeChannel').value")) {
    throw new Error('YouTube channel should be populated from extraction result');
  }
  if (!indexHtml.includes("youtubePublishedAt').value")) {
    throw new Error('YouTube publish date should be populated from extraction result');
  }
});

test('YouTube flag (_isYouTube) set on extraction', () => {
  if (!indexHtml.includes('window._isYouTube =')) {
    throw new Error('YouTube flag should be set based on extraction result');
  }
});

test('Form collection includes YouTube fields', () => {
  if (!indexHtml.includes('youtubeFormat:')) {
    throw new Error('Form collection should include youtubeFormat');
  }
  if (!indexHtml.includes('youtubeChannel:')) {
    throw new Error('Form collection should include youtubeChannel');
  }
  if (!indexHtml.includes('youtubeSeries:')) {
    throw new Error('Form collection should include youtubeSeries');
  }
});

test('YouTube fields only collected when _isYouTube is true', () => {
  if (!indexHtml.match(/window\._isYouTube.*youtubeFormat/)) {
    throw new Error('YouTube fields should be conditionally collected');
  }
});

test('YouTube validation requires format, channel, and publish date', () => {
  if (!indexHtml.match(/YouTube-specific validation/)) {
    throw new Error('YouTube validation section should exist');
  }
  if (!indexHtml.includes("!form.youtubeFormat") || !indexHtml.includes("'Video Format'")) {
    throw new Error('YouTube format should be validated when _isYouTube is true');
  }
  if (!indexHtml.includes("!form.youtubeChannel") || !indexHtml.includes("'YouTube Channel'")) {
    throw new Error('YouTube channel should be validated when _isYouTube is true');
  }
});

test('Primary Topic not required for YouTube', () => {
  if (!indexHtml.match(/!window\._isYouTube.*primaryTopic.*missing/)) {
    throw new Error('Primary Topic should NOT be required for YouTube');
  }
});

test('Language not required for YouTube', () => {
  if (!indexHtml.includes('!window._isYouTube')) {
    throw new Error('YouTube conditional validation should exist');
  }
  if (!indexHtml.match(/!window\._isYouTube[\s\S]{0,200}form\.language\.length/)) {
    throw new Error('Language should NOT be required for YouTube (use languageCaptions instead)');
  }
});

// AI Integration Tests
test('AI prompt distinguishes YouTube from Interactive Demo', () => {
  // Phase 3B adds Arcade AI Video as third case
  if (!gemini.includes('isYouTube ? \'YouTube video\'') || !gemini.includes('\'interactive demo\'')) {
    throw new Error('AI prompt should use correct content type phrase');
  }
});

test('AI prompt clarifies YouTube metadata is API-only', () => {
  if (!gemini.includes('YouTube Data API')) {
    throw new Error('AI prompt should clarify YouTube metadata source');
  }
  if (!gemini.includes('NOT analyzed the video content')) {
    throw new Error('AI prompt should clarify video content was not analyzed');
  }
});

test('AI prompt allows Topics for YouTube when supported', () => {
  // Topics are now optional for YouTube - generated when metadata supports it
  if (gemini.includes('Do NOT generate primary_topic_suggestion or other_topics_suggestion for YouTube')) {
    throw new Error('AI should generate Topics for YouTube when supported by metadata');
  }
  if (!gemini.includes('suggest a Topic when the title and description provide sufficient evidence')) {
    throw new Error('AI should suggest Topics for YouTube when clear from metadata');
  }
});

test('AI confidence notes clarify YouTube API metadata source', () => {
  if (!gemini.match(/YouTube.*first note.*API metadata/i)) {
    throw new Error('AI confidence notes should clarify YouTube metadata is API-only');
  }
});

test('extractGuideContent uses isYouTubeUrl_ for detection', () => {
  if (!gemini.includes('isYouTubeUrl_(inputUrl)')) {
    throw new Error('extractGuideContent should use isYouTubeUrl_ for YouTube detection');
  }
});

test('extractYouTubeContent_ calls extractYouTubeMetadata_', () => {
  if (!gemini.includes('extractYouTubeMetadata_(url)')) {
    throw new Error('extractYouTubeContent_ should call Milestone 2A extraction function');
  }
});

test('YouTube extraction preserves all Milestone 2A metadata', () => {
  if (!gemini.includes('youtubeFormat:')) {
    throw new Error('YouTube extraction should include format');
  }
  if (!gemini.includes('youtubeChannelId:')) {
    throw new Error('YouTube extraction should include channelId');
  }
  if (!gemini.includes('youtubePublishedQuarter:')) {
    throw new Error('YouTube extraction should include publishedQuarter');
  }
});

// Submission Guard Tests
test('YouTube submission routes to corrected writer (Milestone 2C complete)', () => {
  // Milestone 2C: Corrected writer verified and enabled
  if (!code.includes('return submitYouTubeToResponses_(payload)')) {
    throw new Error('YouTube submissions should route to corrected writer');
  }
  // Corrected writer function should exist
  if (!code.includes('function submitYouTubeToResponses_(payload)')) {
    throw new Error('submitYouTubeToResponses_ function should exist');
  }
});

test('Submission guard checks extractedGuide.isYouTube', () => {
  if (!code.includes('extractedGuide.isYouTube === true')) {
    throw new Error('Submission guard should check isYouTube flag');
  }
});

test('Submission guard placed early in submitIntakeForReview', () => {
  const submitFuncMatch = code.match(/function submitIntakeForReview[\s\S]{0,500}isYouTube/);
  if (!submitFuncMatch) {
    throw new Error('YouTube guard should be near beginning of submitIntakeForReview');
  }
});

// Regression Tests
test('Arcade Interactive extraction preserved', () => {
  if (!gemini.includes('fetchGuideContent_')) {
    throw new Error('Arcade extraction function should be preserved');
  }
});

test('Arcade Interactive form fields preserved', () => {
  if (!indexHtml.includes('id="primaryTopic"')) {
    throw new Error('Primary Topic field should be preserved for Arcade');
  }
  if (!indexHtml.includes('id="language"')) {
    throw new Error('Language multi-select should be preserved for Arcade');
  }
});

test('Phase 1 shared fields preserved', () => {
  if (!indexHtml.includes('id="journeyStage"')) {
    throw new Error('Journey Stage should be preserved');
  }
  if (!indexHtml.includes('id="taxonomyMappingNotes"')) {
    throw new Error('Taxonomy Mapping Notes should be preserved');
  }
});

test('Visual conventions preserved', () => {
  if (!indexHtml.match(/class="secondary"/)) {
    throw new Error('Secondary button class should be preserved');
  }
  if (!indexHtml.match(/\.needs-input|needs-input/)) {
    throw new Error('Required field highlighting should be preserved');
  }
});

// Run all tests
runTests();
