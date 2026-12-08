/**
 * Phase 3C: Extraction Error Handling Tests
 *
 * Tests client-side handling of extraction API responses with success: false,
 * manual metadata completion fallback, banner visibility, and state clearing.
 */

const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'Index.html');
const indexHtml = fs.readFileSync(indexPath, 'utf8');

const tests = [];
const results = { passed: 0, failed: 0 };

function test(name, fn) {
  tests.push({ name, fn });
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Assertion failed');
  }
}

function runTests() {
  console.log('\n=== PHASE 3C EXTRACTION ERROR HANDLING TESTS ===\n');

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
    console.log('✓ All Phase 3C extraction error handling tests passed\n');
  }
}

// Test 1: success: false check exists before form population
test('Checks for success: false before populating form from extraction', () => {
  // Find the extraction success handler (after apiPost call)
  const extractionHandlerMatch = indexHtml.match(/const data = await apiPost\('\/api\/extract-guide'[\s\S]{100,800}currentExtractedGuide = data\.extractedGuide/);

  assert(extractionHandlerMatch, 'Extraction handler not found');

  const handler = extractionHandlerMatch[0];

  // Should check data.success === false before proceeding
  assert(
    handler.includes('data.success === false') || handler.includes('data && data.success === false'),
    'Should check for success: false in extraction response'
  );

  // Should throw error when success is false
  assert(
    handler.includes('throw new Error'),
    'Should throw error when extraction fails'
  );
});

// Test 2: Draft notice banner has ID attribute
test('Draft notice banner has id="draftGeneratedNotice"', () => {
  // Find the draft notice banner div - search for the outer div before the text
  const bannerMatch = indexHtml.match(/<div id="draftGeneratedNotice"[^>]*>/);

  assert(bannerMatch, 'Draft notice banner with id="draftGeneratedNotice" not found');

  const bannerTag = bannerMatch[0];

  // Verify it has the id attribute
  assert(
    bannerTag.includes('id="draftGeneratedNotice"'),
    'Draft notice banner should have id="draftGeneratedNotice"'
  );
});

// Test 3: Manual fallback hides draft notice banner
test('Manual fallback hides draftGeneratedNotice on extraction failure', () => {
  // Find the Arcade Video extraction error handler
  const errorHandlerMatch = indexHtml.match(/else if \(isArcadeVideoUrl\)[\s\S]{0,2000}error'\)/);

  assert(errorHandlerMatch, 'Arcade Video extraction error handler not found');

  const errorHandler = errorHandlerMatch[0];

  // Should access draftGeneratedNotice element
  assert(
    errorHandler.includes("getElementById('draftGeneratedNotice')"),
    'Should access draftGeneratedNotice element'
  );

  // Should hide the banner
  assert(
    errorHandler.includes("style.display = 'none'"),
    'Should hide draft notice banner on extraction failure'
  );
});

// Test 4: Manual fallback opens form directly for Arcade Videos
test('Opens Step 3 form directly when Arcade Video extraction fails', () => {
  const errorHandlerMatch = indexHtml.match(/else if \(isArcadeVideoUrl\)[\s\S]{0,2000}error'\)/);

  assert(errorHandlerMatch, 'Arcade Video extraction error handler not found');

  const errorHandler = errorHandlerMatch[0];

  // Should open formSection
  assert(
    errorHandler.includes("getElementById('formSection')") &&
    errorHandler.includes("style.display = 'block'"),
    'Should open formSection on extraction failure'
  );
});

// Test 5: Manual fallback preserves asset classification
test('Preserves Asset Type and AI Video Subtype on extraction failure', () => {
  const errorHandlerMatch = indexHtml.match(/else if \(isArcadeVideoUrl\)[\s\S]{0,2000}error'\)/);

  assert(errorHandlerMatch, 'Arcade Video extraction error handler not found');

  const errorHandler = errorHandlerMatch[0];

  // Should set Asset Type
  assert(
    errorHandler.includes("'assetType').value = 'AI Video'"),
    'Should set assetType to AI Video'
  );

  // Should set AI Video Subtype
  assert(
    errorHandler.includes("'aiVideoSubtype').value = 'Arcade AI Video'"),
    'Should set aiVideoSubtype to Arcade AI Video'
  );
});

// Test 6: Manual fallback clears stale AI state
test('Clears stale AI draft state on extraction failure', () => {
  const errorHandlerMatch = indexHtml.match(/else if \(isArcadeVideoUrl\)[\s\S]{0,2000}error'\)/);

  assert(errorHandlerMatch, 'Arcade Video extraction error handler not found');

  const errorHandler = errorHandlerMatch[0];

  // Should set _videoAnalysisPerformed to false
  assert(
    errorHandler.includes('window._videoAnalysisPerformed = false'),
    'Should clear video analysis state'
  );

  // Should create minimal currentExtractedGuide
  assert(
    errorHandler.includes('currentExtractedGuide = {'),
    'Should reset currentExtractedGuide'
  );

  // Should have empty title
  assert(
    errorHandler.includes("title: ''"),
    'Should clear title in extracted guide'
  );
});

// Test 7: Manual fallback preserves source URL
test('Preserves source URL in creationLink on extraction failure', () => {
  const errorHandlerMatch = indexHtml.match(/else if \(isArcadeVideoUrl\)[\s\S]{0,2000}error'\)/);

  assert(errorHandlerMatch, 'Arcade Video extraction error handler not found');

  const errorHandler = errorHandlerMatch[0];

  // Should set creationLink to arcadeUrl
  assert(
    errorHandler.includes("getElementById('creationLink').value = arcadeUrl"),
    'Should preserve source URL in creationLink'
  );
});

// Test 8: Manual fallback shows appropriate error message
test('Shows manual entry notice when extraction fails', () => {
  const errorHandlerMatch = indexHtml.match(/else if \(isArcadeVideoUrl\)[\s\S]{0,2000}error'\)/);

  assert(errorHandlerMatch, 'Arcade Video extraction error handler not found');

  const errorHandler = errorHandlerMatch[0];

  // Should call setStatus with error type
  assert(
    errorHandler.includes("setStatus('extractStatus'") &&
    errorHandler.includes("'error'"),
    'Should set error status'
  );

  // Should mention manual entry
  assert(
    errorHandler.includes('manual'),
    'Error message should mention manual entry'
  );
});

// Test 9: Manual fallback shows video source info section
test('Shows video source info section with failure notice', () => {
  const errorHandlerMatch = indexHtml.match(/else if \(isArcadeVideoUrl\)[\s\S]{0,2000}error'\)/);

  assert(errorHandlerMatch, 'Arcade Video extraction error handler not found');

  const errorHandler = errorHandlerMatch[0];

  // Should show arcadeVideoSourceInfo
  assert(
    errorHandler.includes("getElementById('arcadeVideoSourceInfo')") &&
    errorHandler.includes("style.display = 'block'"),
    'Should show video source info section'
  );

  // Should hide stepTextContainer
  assert(
    errorHandler.includes("getElementById('stepTextContainer')") &&
    errorHandler.includes("style.display = 'none'"),
    'Should hide step text container'
  );
});

// Test 10: Manual fallback shows MP4 unavailable status
test('Shows MP4 unavailable status on extraction failure', () => {
  const errorHandlerMatch = indexHtml.match(/else if \(isArcadeVideoUrl\)[\s\S]{0,2000}error'\)/);

  assert(errorHandlerMatch, 'Arcade Video extraction error handler not found');

  const errorHandler = errorHandlerMatch[0];

  // Should show mp4Unavailable
  assert(
    errorHandler.includes("getElementById('mp4Unavailable')") &&
    errorHandler.includes("style.display = 'block'"),
    'Should show mp4Unavailable'
  );

  // Should hide mp4Available
  assert(
    errorHandler.includes("getElementById('mp4Available')") &&
    errorHandler.includes("style.display = 'none'"),
    'Should hide mp4Available'
  );
});

runTests();
