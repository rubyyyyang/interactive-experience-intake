/**
 * Phase 3B: Video Analysis Workflow Tests
 *
 * Tests video generation, URL validation, error handling, cleanup, and regressions.
 */

const fs = require('fs');
const path = require('path');

const codePath = path.join(__dirname, '..', 'Code.js');
const code = fs.readFileSync(codePath, 'utf8');

const geminiPath = path.join(__dirname, '..', 'IA_Gemini.js');
const gemini = fs.readFileSync(geminiPath, 'utf8');

const indexPath = path.join(__dirname, '..', 'Index.html');
const html = fs.readFileSync(indexPath, 'utf8');

const tests = [];
const results = { passed: 0, failed: 0 };

function test(name, fn) {
  tests.push({ name, fn });
}

function runTests() {
  console.log('\n=== PHASE 3B VIDEO WORKFLOW TESTS ===\n');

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
    console.log('✓ All Phase 3B workflow tests passed\n');
  }
}

// URL Validation Tests

test('Exact hostname validation for MP4 URLs', () => {
  const funcMatch = code.match(/function extractArcadeVideoMetadata_[\s\S]+?(?=\nfunction [a-zA-Z])/);
  if (!funcMatch) {
    throw new Error('extractArcadeVideoMetadata_ function not found');
  }
  const funcBody = funcMatch[0];

  // Should not use substring matching (indexOf)
  if (funcBody.includes('mp4Host[1].indexOf(host)')) {
    throw new Error('Should use exact hostname matching, not indexOf substring matching');
  }

  // Should validate exact hostname or subdomain
  if (!funcBody.includes('endsWith') || !funcBody.includes('===')) {
    throw new Error('Should validate exact hostname match or subdomain');
  }
});

test('HTTPS validation for MP4 URLs', () => {
  const funcMatch = code.match(/function extractArcadeVideoMetadata_[\s\S]+?(?=\nfunction [a-zA-Z])/);
  if (!funcMatch) {
    throw new Error('extractArcadeVideoMetadata_ function not found');
  }
  const funcBody = funcMatch[0];

  // Should require HTTPS
  if (!funcBody.includes('https:') || !funcBody.includes('HTTPS')) {
    throw new Error('Should validate HTTPS protocol for MP4 URLs');
  }
});

test('Redirect destination validation exists', () => {
  const funcMatch = code.match(/function extractArcadeVideoMetadata_[\s\S]+?(?=\nfunction [a-zA-Z])/);
  if (!funcMatch) {
    throw new Error('extractArcadeVideoMetadata_ function not found');
  }
  const funcBody = funcMatch[0];

  // Should validate redirect destination
  if (!funcBody.includes('finalUrl') && !funcBody.includes('redirect')) {
    throw new Error('Should validate redirect destination');
  }
});

test('File size validation exists', () => {
  const funcMatch = gemini.match(/function generateDraftFromArcadeVideo_[\s\S]+?(?=\n(?:function [a-zA-Z]|\/\*\*))/);
  if (!funcMatch) {
    throw new Error('generateDraftFromArcadeVideo_ function not found');
  }
  const funcBody = funcMatch[0];

  if (!funcBody.includes('MAX_FILE_SIZE') && !funcBody.includes('file too large')) {
    throw new Error('Should validate file size before processing');
  }
});

test('Empty file validation exists', () => {
  const funcMatch = gemini.match(/function generateDraftFromArcadeVideo_[\s\S]+?(?=\n(?:function [a-zA-Z]|\/\*\*))/);
  if (!funcMatch) {
    throw new Error('generateDraftFromArcadeVideo_ function not found');
  }
  const funcBody = funcMatch[0];

  if (!funcBody.includes('=== 0') || !funcBody.includes('empty')) {
    throw new Error('Should validate file is not empty (0 bytes)');
  }
});

// Cleanup Tests

test('Cleanup returns success/failure status', () => {
  const funcMatch = code.match(/function deleteGeminiFile_[\s\S]+?(?=\nfunction [a-zA-Z]|\n\/\*\*|$)/);
  if (!funcMatch) {
    throw new Error('deleteGeminiFile_ function not found');
  }
  const funcBody = funcMatch[0];

  if (!funcBody.includes('return true') || !funcBody.includes('return false')) {
    throw new Error('deleteGeminiFile_ should return boolean status');
  }
});

test('Cleanup status logged in caller', () => {
  const funcMatch = gemini.match(/function generateDraftFromArcadeVideo_[\s\S]+?(?=\n(?:function [a-zA-Z]|\/\*\*))/);
  if (!funcMatch) {
    throw new Error('generateDraftFromArcadeVideo_ function not found');
  }
  const funcBody = funcMatch[0];

  if (!funcBody.includes('cleanupSuccess') && !funcBody.includes('cleanup')) {
    throw new Error('Should log cleanup success/failure status');
  }
});

// Source Extraction Tests

test('Thumbnail URL extracted from serializedVideo', () => {
  const funcMatch = code.match(/function extractArcadeVideoMetadata_[\s\S]+?(?=\nfunction [a-zA-Z])/);
  if (!funcMatch) {
    throw new Error('extractArcadeVideoMetadata_ function not found');
  }
  const funcBody = funcMatch[0];

  if (!funcBody.includes('thumbnailUrl') || !funcBody.includes('thumbnail')) {
    throw new Error('Should extract thumbnail URL');
  }

  if (!funcBody.includes('arcadeVideoThumbnailUrl')) {
    throw new Error('Should include arcadeVideoThumbnailUrl in extractedGuide');
  }
});

test('Creation date extracted from serializedVideo', () => {
  const funcMatch = code.match(/function extractArcadeVideoMetadata_[\s\S]+?(?=\nfunction [a-zA-Z])/);
  if (!funcMatch) {
    throw new Error('extractArcadeVideoMetadata_ function not found');
  }
  const funcBody = funcMatch[0];

  if (!funcBody.includes('createdAt') || !funcBody.includes('created')) {
    throw new Error('Should extract creation date');
  }

  if (!funcBody.includes('arcadeVideoCreatedAt')) {
    throw new Error('Should include arcadeVideoCreatedAt in extractedGuide');
  }
});

// UI Tests

test('Arcade Video source info container exists in HTML', () => {
  if (!html.includes('id="arcadeVideoSourceInfo"')) {
    throw new Error('arcadeVideoSourceInfo container should exist');
  }
});

test('Additional Context field exists for Arcade Videos', () => {
  if (!html.includes('id="additionalContext"')) {
    throw new Error('additionalContext textarea should exist');
  }
  if (!html.includes('Additional Context (Optional)')) {
    throw new Error('Additional Context label should exist');
  }
});

test('Step text container hidden for Arcade Videos', () => {
  if (!html.includes('id="stepTextContainer"')) {
    throw new Error('stepTextContainer should exist for conditional display');
  }

  // Check that display is set to 'none' somewhere for video case
  if (!html.includes("stepTextContainer').style.display = 'none'")) {
    throw new Error('Should hide stepTextContainer for Arcade Videos');
  }

  // Check that display is set to 'block' for other cases
  if (!html.includes("stepTextContainer').style.display = 'block'")) {
    throw new Error('Should show stepTextContainer for non-video assets');
  }
});

test('Video source info populated on extraction', () => {
  if (!html.includes('videoThumbnail') || !html.includes('videoSourceLink')) {
    throw new Error('Should have elements for thumbnail and source link');
  }

  if (!html.includes('videoSourceDuration') || !html.includes('videoSourceCreated')) {
    throw new Error('Should have elements for duration and creation date');
  }

  if (!html.includes('mp4Available') || !html.includes('mp4Unavailable')) {
    throw new Error('Should have MP4 availability status elements');
  }
});

test('Additional Context passed to server on generateDraft', () => {
  const generateMatch = html.match(/async function generateDraft\(\)[\s\S]+?(?=\n\s{4}async function|$)/);
  if (!generateMatch) {
    throw new Error('generateDraft function not found');
  }
  const funcBody = generateMatch[0];

  if (!funcBody.includes('additionalContext')) {
    throw new Error('Should collect additionalContext value');
  }

  if (!funcBody.includes('payload.additionalContext')) {
    throw new Error('Should include additionalContext in API payload');
  }
});

test('Duration preserved for Arcade AI Video after draft', () => {
  const generateMatch = html.match(/async function generateDraft\(\)[\s\S]+?(?=\n\s{4}async function|$)/);
  if (!generateMatch) {
    throw new Error('generateDraft function not found');
  }
  const funcBody = generateMatch[0];

  if (!funcBody.includes('window._isArcadeVideo') || !funcBody.includes('arcadeVideoDuration')) {
    throw new Error('Should preserve actual video duration for Arcade AI Videos');
  }

  if (!funcBody.includes('readOnly = true')) {
    throw new Error('Duration field should be read-only for videos with extracted duration');
  }
});

test('Asset-specific state cleared on URL change', () => {
  const resetMatch = html.match(/function resetAssetSpecificFields\(\)[\s\S]+?(?=\nfunction [a-zA-Z])/);
  if (!resetMatch) {
    throw new Error('resetAssetSpecificFields function not found');
  }
  const funcBody = resetMatch[0];

  if (!funcBody.includes('additionalContext')) {
    throw new Error('Should clear additionalContext field');
  }

  if (!funcBody.includes('arcadeVideoSourceInfo')) {
    throw new Error('Should hide arcadeVideoSourceInfo');
  }

  if (!funcBody.includes('window._isArcadeVideo = false')) {
    throw new Error('Should reset _isArcadeVideo flag');
  }
});

test('Error handling identifies failure stage', () => {
  const generateMatch = html.match(/async function generateDraft\(\)[\s\S]+?(?=\n\s{4}async function|$)/);
  if (!generateMatch) {
    throw new Error('generateDraft function not found');
  }
  const funcBody = generateMatch[0];

  if (!funcBody.includes('Video download') || !funcBody.includes('Gemini upload') ||
      !funcBody.includes('Video processing') || !funcBody.includes('Video analysis')) {
    throw new Error('Should identify specific failure stages for Arcade AI Video');
  }

  if (!funcBody.includes('Complete the metadata form') && !funcBody.includes('manually')) {
    throw new Error('Should provide manual fallback message on failure');
  }
});

// Regression Tests

test('Interactive Demo flow preserved', () => {
  const generateMatch = html.match(/async function generateDraft\(\)[\s\S]+?(?=\n\s{4}async function|$)/);
  if (!generateMatch) {
    throw new Error('generateDraft function not found');
  }
  const funcBody = generateMatch[0];

  // Should still have Interactive Demo handling
  if (!funcBody.includes('stepCount') || !funcBody.includes('Interactive Demo')) {
    throw new Error('Interactive Demo duration estimation should be preserved');
  }
});

test('YouTube flow preserved', () => {
  const generateMatch = html.match(/async function generateDraft\(\)[\s\S]+?(?=\n\s{4}async function|$)/);
  if (!generateMatch) {
    throw new Error('generateDraft function not found');
  }
  const funcBody = generateMatch[0];

  // Should still have YouTube handling
  if (!funcBody.includes('window._isYouTube') || !funcBody.includes('youtubeDuration')) {
    throw new Error('YouTube duration handling should be preserved');
  }
});

test('Obsolete analyzeVideoWithGemini_ function removed', () => {
  if (code.includes('function analyzeVideoWithGemini_')) {
    throw new Error('analyzeVideoWithGemini_ function should be removed (obsolete)');
  }
});

runTests();
