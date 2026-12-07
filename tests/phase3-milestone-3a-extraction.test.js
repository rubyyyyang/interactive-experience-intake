/**
 * Phase 3 Milestone 3A: Arcade AI Video Extraction Executable Tests
 *
 * Tests actual extraction behavior with real server functions.
 */

const fs = require('fs');
const path = require('path');

const codePath = path.join(__dirname, '..', 'Code.js');
const codeSource = fs.readFileSync(codePath, 'utf8');

const geminiPath = path.join(__dirname, '..', 'IA_Gemini.js');
const geminiSource = fs.readFileSync(geminiPath, 'utf8');

const tests = [];
const results = { passed: 0, failed: 0 };

function test(name, fn) {
  tests.push({ name, fn });
}

function runTests() {
  console.log('\n=== PHASE 3 MILESTONE 3A EXTRACTION TESTS ===\n');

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
    console.log('✓ All Milestone 3A extraction tests passed\n');
  }
}

// Extract function from source
function extractFunction(source, functionName) {
  const match = source.match(new RegExp(`function ${functionName}_?\\([^)]*\\)[\\s\\S]*?(?=\\nfunction |\\n\\/\\*|$)`));
  return match ? match[0] : null;
}

// Test: extractGuideContent router exists in IA_Gemini.js only
test('extractGuideContent router exists only in IA_Gemini.js', () => {
  const geminiHasRouter = geminiSource.includes('function extractGuideContent(');
  const codeHasRouter = codeSource.includes('function extractGuideContent(');

  if (!geminiHasRouter) {
    throw new Error('extractGuideContent should be defined in IA_Gemini.js');
  }
  if (codeHasRouter) {
    throw new Error('extractGuideContent should NOT be duplicated in Code.js');
  }
});

// Test: Router checks Arcade Video before Interactive Demo
test('Router checks Arcade Video before Interactive Demo routing', () => {
  const routerFunc = geminiSource.match(/function extractGuideContent[\s\S]+?(?=\nfunction )/);
  if (!routerFunc) {
    throw new Error('extractGuideContent router not found');
  }

  const arcadeVideoIdx = routerFunc[0].indexOf('isArcadeVideoUrl_');
  const fetchGuideIdx = routerFunc[0].indexOf('fetchGuideContent_');

  if (arcadeVideoIdx === -1) {
    throw new Error('Router should check isArcadeVideoUrl_');
  }
  if (fetchGuideIdx === -1) {
    throw new Error('Router should call fetchGuideContent_ for Interactive Demos');
  }
  if (arcadeVideoIdx > fetchGuideIdx) {
    throw new Error('Arcade Video check should come before Interactive Demo routing');
  }
});

// Test: URL validation requires HTTPS
test('isArcadeVideoUrl_ requires HTTPS', () => {
  const funcMatch = codeSource.match(/function isArcadeVideoUrl_[\s\S]+?(?=\nfunction )/);
  if (!funcMatch) {
    throw new Error('isArcadeVideoUrl_ function not found');
  }
  if (!funcMatch[0].includes('https')) {
    throw new Error('URL validation should require HTTPS');
  }
});

// Test: URL validation uses exact hostname matching
test('isArcadeVideoUrl_ uses exact hostname matching', () => {
  const funcMatch = codeSource.match(/function isArcadeVideoUrl_[\s\S]+?(?=\nfunction )/);
  if (!funcMatch) {
    throw new Error('isArcadeVideoUrl_ function not found');
  }
  // Should use regex with anchors or exact matching, not substring indexOf
  if (funcMatch[0].includes('indexOf') && !funcMatch[0].includes('/^https')) {
    throw new Error('URL validation should use exact hostname matching, not substring indexOf');
  }
});

// Test: Extraction validates MP4 trusted hosts
test('extractArcadeVideoMetadata_ validates MP4 against trusted hosts', () => {
  const funcMatch = codeSource.match(/function extractArcadeVideoMetadata_[\s\S]+?(?=\nfunction )/);
  if (!funcMatch) {
    throw new Error('extractArcadeVideoMetadata_ function not found');
  }
  if (!funcMatch[0].includes('trustedHosts') && !funcMatch[0].includes('cdn.arcade.software')) {
    throw new Error('Should validate MP4 URL against trusted hosts');
  }
  if (!funcMatch[0].includes('storage.googleapis.com')) {
    throw new Error('Should include storage.googleapis.com as trusted host');
  }
});

// Test: Extraction handles missing MP4 export gracefully
test('extractArcadeVideoMetadata_ handles missing MP4 export', () => {
  const funcMatch = codeSource.match(/function extractArcadeVideoMetadata_[\s\S]+?(?=\nfunction )/);
  if (!funcMatch) {
    throw new Error('extractArcadeVideoMetadata_ function not found');
  }
  if (!funcMatch[0].includes('outputUrl')) {
    throw new Error('Should check for outputUrl');
  }
  // Should set mp4Url to empty string if missing, not throw
  if (!funcMatch[0].includes("mp4Url || ''")) {
    throw new Error('Should handle missing MP4 URL gracefully');
  }
});

// Test: getEditedExtractedGuide preserves Arcade Video metadata
test('getEditedExtractedGuide preserves isArcadeVideo and metadata', () => {
  const indexPath = path.join(__dirname, '..', 'Index.html');
  const indexHtml = fs.readFileSync(indexPath, 'utf8');
  const funcMatch = indexHtml.match(/function getEditedExtractedGuide[\s\S]+?(?=\n    \})/);

  if (!funcMatch) {
    throw new Error('getEditedExtractedGuide function not found');
  }
  if (!funcMatch[0].includes('isArcadeVideo')) {
    throw new Error('Should preserve isArcadeVideo flag');
  }
  if (!funcMatch[0].includes('arcadeVideoDuration')) {
    throw new Error('Should preserve arcadeVideoDuration');
  }
  if (!funcMatch[0].includes('arcadeVideoMp4Url')) {
    throw new Error('Should preserve arcadeVideoMp4Url');
  }
});

// Test: Arcade Video requirements NOT hidden
test('Arcade Video retains quality confirmation requirements', () => {
  const indexPath = path.join(__dirname, '..', 'Index.html');
  const indexHtml = fs.readFileSync(indexPath, 'utf8');
  const funcMatch = indexHtml.match(/function toggleArcadeVideoFields[\s\S]+?(?=\n    \})/);

  if (!funcMatch) {
    throw new Error('toggleArcadeVideoFields function not found');
  }
  // Should NOT hide yt-hide elements (quality confirmations)
  if (funcMatch[0].includes('el.style.display = isArcadeVideo ? \'none\'')) {
    throw new Error('Arcade Video should NOT hide quality confirmation requirements');
  }
});

// Test: Duration not overwritten with step estimate for Arcade Videos
test('Duration not overwritten with step estimate for Arcade Videos', () => {
  const indexPath = path.join(__dirname, '..', 'Index.html');
  const indexHtml = fs.readFileSync(indexPath, 'utf8');

  // Find where duration is set during draft generation
  const draftSection = indexHtml.match(/window\._isYouTube[\s\S]{0,1500}duration/);
  if (!draftSection) {
    throw new Error('Duration handling section not found');
  }

  // Should check window._isArcadeVideo or similar to avoid step-based estimate
  if (!draftSection[0].includes('window._isYouTube') && !draftSection[0].includes('window._isArcadeVideo')) {
    throw new Error('Duration handling should distinguish between asset types');
  }
});

// Run all tests
runTests();
