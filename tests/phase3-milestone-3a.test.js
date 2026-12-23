/**
 * Phase 3 Milestone 3A: Arcade AI Video URL Detection and Metadata Extraction
 *
 * Tests Arcade AI Video detection, routing, and metadata extraction.
 */

const fs = require('fs');
const path = require('path');

const codePath = path.join(__dirname, '..', 'Code.js');
const code = fs.readFileSync(codePath, 'utf8');

const geminiPath = path.join(__dirname, '..', 'IA_Gemini.js');
const gemini = fs.readFileSync(geminiPath, 'utf8');

const indexPath = path.join(__dirname, '..', 'Index.html');
const indexHtml = fs.readFileSync(indexPath, 'utf8');

const tests = [];
const results = { passed: 0, failed: 0 };

function test(name, fn) {
  tests.push({ name, fn });
}

function runTests() {
  console.log('\n=== PHASE 3 MILESTONE 3A TESTS ===\n');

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
    console.log('✓ All Milestone 3A tests passed\n');
  }
}

// Test: isArcadeVideoUrl_ function exists
test('isArcadeVideoUrl_ detection function exists', () => {
  if (!code.includes('function isArcadeVideoUrl_')) {
    throw new Error('isArcadeVideoUrl_ function should be defined');
  }
});

// Test: extractArcadeVideoMetadata_ function exists
test('extractArcadeVideoMetadata_ extraction function exists', () => {
  if (!code.includes('function extractArcadeVideoMetadata_')) {
    throw new Error('extractArcadeVideoMetadata_ function should be defined');
  }
});

// Test: extractGuideContent router exists in IA_Gemini.js
test('extractGuideContent router function exists', () => {
  if (!gemini.includes('function extractGuideContent')) {
    throw new Error('extractGuideContent router function should be defined');
  }
});

// Test: Arcade Video URL detection pattern
test('Arcade Video URL pattern matches share/videos/', () => {
  const funcMatch = code.match(/function isArcadeVideoUrl_[\s\S]+?(?=\nfunction )/);
  if (!funcMatch) {
    throw new Error('isArcadeVideoUrl_ function not found');
  }
  if (!funcMatch[0].includes('/share/videos/') && !funcMatch[0].includes('\\/share\\/videos\\/')) {
    throw new Error('URL pattern should check for /share/videos/');
  }
  if (!funcMatch[0].includes('interact') && !funcMatch[0].includes('arcade')) {
    throw new Error('URL pattern should check for interact.redhat.com or arcade.software');
  }
});

// Test: __NEXT_DATA__ extraction
test('Metadata extraction uses __NEXT_DATA__ JSON', () => {
  const funcMatch = code.match(/function extractArcadeVideoMetadata_[\s\S]+?(?=\nfunction )/);
  if (!funcMatch) {
    throw new Error('extractArcadeVideoMetadata_ function not found');
  }
  if (!funcMatch[0].includes('__NEXT_DATA__')) {
    throw new Error('Should extract metadata from __NEXT_DATA__ JSON');
  }
});

// Test: serializedVideo path extraction
test('Extracts serializedVideo.name and duration', () => {
  const funcMatch = code.match(/function extractArcadeVideoMetadata_[\s\S]+?(?=\nfunction )/);
  if (!funcMatch) {
    throw new Error('extractArcadeVideoMetadata_ function not found');
  }
  if (!funcMatch[0].includes('serializedVideo')) {
    throw new Error('Should access serializedVideo from pageProps');
  }
  if (!funcMatch[0].includes('serializedVideo.name')) {
    throw new Error('Should extract video name');
  }
  if (!funcMatch[0].includes('serializedVideo.duration')) {
    throw new Error('Should extract video duration');
  }
});

// Test: serializedLatestExport.outputUrl extraction
test('Extracts serializedLatestExport.outputUrl for MP4', () => {
  const funcMatch = code.match(/function extractArcadeVideoMetadata_[\s\S]+?(?=\nfunction )/);
  if (!funcMatch) {
    throw new Error('extractArcadeVideoMetadata_ function not found');
  }
  if (!funcMatch[0].includes('serializedLatestExport')) {
    throw new Error('Should access serializedLatestExport from pageProps');
  }
  if (!funcMatch[0].includes('outputUrl')) {
    throw new Error('Should extract outputUrl for MP4');
  }
});

// Test: Trusted host validation
test('Validates MP4 URL against trusted hosts', () => {
  const funcMatch = code.match(/function extractArcadeVideoMetadata_[\s\S]+?(?=\nfunction )/);
  if (!funcMatch) {
    throw new Error('extractArcadeVideoMetadata_ function not found');
  }
  if (!funcMatch[0].includes('cdn.arcade.software') || !funcMatch[0].includes('storage.googleapis.com')) {
    throw new Error('Should validate against trusted hosts (cdn.arcade.software, storage.googleapis.com)');
  }
});

// Test: Returns isArcadeVideo flag
test('Extraction returns isArcadeVideo: true', () => {
  const funcMatch = code.match(/function extractArcadeVideoMetadata_[\s\S]+?(?=\nfunction )/);
  if (!funcMatch) {
    throw new Error('extractArcadeVideoMetadata_ function not found');
  }
  if (!funcMatch[0].includes('isArcadeVideo: true')) {
    throw new Error('Should set isArcadeVideo: true in response');
  }
});

// Test: Router checks Arcade Video before Interactive Demo
test('Router checks Arcade Video URL before Interactive Demo', () => {
  const funcMatch = gemini.match(/function extractGuideContent[\s\S]+?(?=\nfunction )/);
  if (!funcMatch) {
    throw new Error('extractGuideContent router not found');
  }
  const arcadeVideoIdx = funcMatch[0].indexOf('isArcadeVideoUrl_');
  const fetchGuideIdx = funcMatch[0].indexOf('fetchGuideContent_');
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

// Test: Client sets window._isArcadeVideo flag
test('Client sets window._isArcadeVideo flag', () => {
  if (!indexHtml.includes('window._isArcadeVideo')) {
    throw new Error('Client should set window._isArcadeVideo flag');
  }
});

// Test: Client sets Asset Type hidden fields
test('Client sets Asset Type = AI Video for Arcade Videos', () => {
  if (!indexHtml.includes("'assetType').value = 'AI Video'")) {
    throw new Error('Client should set assetType to AI Video');
  }
  if (!indexHtml.includes("'aiVideoSubtype').value = 'Arcade AI Video'")) {
    throw new Error('Client should set aiVideoSubtype to Arcade AI Video');
  }
});

// Test: formatDuration_ helper exists
test('formatDuration_ helper function exists', () => {
  if (!indexHtml.includes('function formatDuration_')) {
    throw new Error('formatDuration_ helper should be defined');
  }
});

// Test: toggleArcadeVideoFields helper exists
test('toggleArcadeVideoFields helper function exists', () => {
  if (!indexHtml.includes('function toggleArcadeVideoFields')) {
    throw new Error('toggleArcadeVideoFields helper should be defined');
  }
});

// Test: resetAssetSpecificFields clears asset type
test('resetAssetSpecificFields clears asset type on URL change', () => {
  const funcMatch = indexHtml.match(/function resetAssetSpecificFields[\s\S]+?(?=\n\s{0,2}(async )?function |$)/);
  if (!funcMatch) {
    throw new Error('resetAssetSpecificFields function not found');
  }
  if (!funcMatch[0].includes('assetType')) {
    throw new Error('Should clear assetType field');
  }
  if (!funcMatch[0].includes('aiVideoSubtype')) {
    throw new Error('Should clear aiVideoSubtype field');
  }
});

// Test: Duration field set to read-only for Arcade Videos
test('Duration field set to read-only for Arcade Videos', () => {
  const arcadeVideoSection = indexHtml.match(/else if \(window\._isArcadeVideo\)[\s\S]{0,800}duration/);
  if (!arcadeVideoSection) {
    throw new Error('Arcade Video section should handle duration field');
  }
  if (!arcadeVideoSection[0].includes('readOnly = true')) {
    throw new Error('Duration should be read-only for Arcade Videos');
  }
});

// Run all tests
runTests();
