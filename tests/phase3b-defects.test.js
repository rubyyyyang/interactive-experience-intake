/**
 * Phase 3B: Remaining Defects Tests
 *
 * Tests the 5 verified defects from commit 4017c94:
 * 1. Server-side URL validation and MP4 resolution from verified source
 * 2. Effective 45 MB pre-download check using verified metadata
 * 3. Functional manual completion on failure
 * 4. Report actual model including fallback
 * 5. Fix Step 3 duration label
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
  console.log('\n=== PHASE 3B DEFECTS TESTS ===\n');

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
    console.log('✓ All Phase 3B defects tests passed\n');
  }
}

// DEFECT 1: Server-side URL validation and MP4 resolution from verified source

test('Defect 1: extractArcadeVideoMetadata_ uses exact hostname validation', () => {
  const funcMatch = code.match(/function extractArcadeVideoMetadata_[\s\S]+?(?=\nfunction [a-zA-Z])/);
  if (!funcMatch) {
    throw new Error('extractArcadeVideoMetadata_ function not found');
  }
  const funcBody = funcMatch[0];

  // Should use exact hostname matching (not indexOf)
  if (funcBody.includes('mp4Host[1].indexOf(host)')) {
    throw new Error('Should use exact hostname matching, not indexOf substring matching');
  }

  // Should validate exact hostname or subdomain
  if (!funcBody.includes('endsWith') || !funcBody.includes('===')) {
    throw new Error('Should validate exact hostname match or subdomain');
  }
});

test('Defect 1: generateDraftFromArcadeVideo_ re-fetches source page server-side', () => {
  const funcMatch = gemini.match(/function generateDraftFromArcadeVideo_[\s\S]+?(?=\n(?:function [a-zA-Z]|\/\*\*))/);
  if (!funcMatch) {
    throw new Error('generateDraftFromArcadeVideo_ function not found');
  }
  const funcBody = funcMatch[0];

  // Should re-fetch sourceUrl server-side
  if (!funcBody.includes('UrlFetchApp.fetch(sourceUrl') && !funcBody.includes('UrlFetchApp.fetch(extractedGuide.sourceUrl')) {
    throw new Error('Should re-fetch source URL server-side to verify source content');
  }

  // Should parse __NEXT_DATA__ server-side
  if (!funcBody.includes('__NEXT_DATA__')) {
    throw new Error('Should parse __NEXT_DATA__ from verified source page');
  }
});

test('Defect 1: generateDraftFromArcadeVideo_ resolves MP4 URL from verified source', () => {
  const funcMatch = gemini.match(/function generateDraftFromArcadeVideo_[\s\S]+?(?=\n(?:function [a-zA-Z]|\/\*\*))/);
  if (!funcMatch) {
    throw new Error('generateDraftFromArcadeVideo_ function not found');
  }
  const funcBody = funcMatch[0];

  // Should extract outputUrl from serializedLatestExport
  if (!funcBody.includes('serializedLatestExport') || !funcBody.includes('outputUrl')) {
    throw new Error('Should extract MP4 URL from verified serializedLatestExport.outputUrl');
  }

  // Should validate hostname of resolved MP4 URL server-side
  if (!funcBody.includes('cdn.arcade.software') || !funcBody.includes('storage.googleapis.com')) {
    throw new Error('Should validate MP4 URL hostname server-side');
  }
});

// DEFECT 2: Effective 45 MB pre-download check using verified metadata

test('Defect 2: generateDraftFromArcadeVideo_ extracts fileSize from verified source', () => {
  const funcMatch = gemini.match(/function generateDraftFromArcadeVideo_[\s\S]+?(?=\n(?:function [a-zA-Z]|\/\*\*))/);
  if (!funcMatch) {
    throw new Error('generateDraftFromArcadeVideo_ function not found');
  }
  const funcBody = funcMatch[0];

  // Should extract fileSize from serializedLatestExport
  if (!funcBody.includes('fileSize')) {
    throw new Error('Should extract file size from verified source metadata');
  }
});

test('Defect 2: generateDraftFromArcadeVideo_ validates fileSize before download', () => {
  const funcMatch = gemini.match(/function generateDraftFromArcadeVideo_[\s\S]+?(?=\n(?:function [a-zA-Z]|\/\*\*))/);
  if (!funcMatch) {
    throw new Error('generateDraftFromArcadeVideo_ function not found');
  }
  const funcBody = funcMatch[0];

  // Should check file size against MAX_FILE_SIZE
  if (!funcBody.includes('MAX_FILE_SIZE') || !funcBody.includes('file too large') || !funcBody.includes('45 MB')) {
    throw new Error('Should validate file size against 45 MB limit before download');
  }

  // Size check should happen BEFORE download
  const sizeCheckIdx = funcBody.indexOf('file too large');
  const downloadIdx = funcBody.indexOf('UrlFetchApp.fetch(mp4Url');
  if (sizeCheckIdx === -1 || downloadIdx === -1) {
    throw new Error('Could not find size check or download');
  }
  if (sizeCheckIdx > downloadIdx) {
    throw new Error('Size validation must happen BEFORE download');
  }
});

// DEFECT 3: Functional manual completion on failure

test('Defect 3: Index.html extraction error handler provides manual fallback for Arcade Videos', () => {
  // Should set window._isArcadeVideo flag for manual entry mode
  if (!html.includes('window._isArcadeVideo = true')) {
    throw new Error('Should set window._isArcadeVideo flag on extraction failure');
  }

  // Should set currentExtractedGuide for manual entry
  const manualEntrySection = html.match(/else if \(isArcadeVideoUrl\)[\s\S]{0,800}currentExtractedGuide/);
  if (!manualEntrySection) {
    throw new Error('Should set currentExtractedGuide for manual entry when extraction fails');
  }
});

test('Defect 3: Index.html draft generation error handler provides manual fallback for Arcade Videos', () => {
  // Should provide manual entry message
  if (!html.includes('metadata form below is ready for manual entry')) {
    throw new Error('Draft generation error handler should provide manual entry message');
  }

  // Should open form section on failure - check within draft generation error handler
  const generateMatch = html.match(/async function generateDraft\(\)[\s\S]+?finally/);
  if (!generateMatch) {
    throw new Error('generateDraft function not found');
  }
  const funcBody = generateMatch[0];

  if (!funcBody.includes("window._isArcadeVideo") || !funcBody.includes("'formSection').style.display = 'block'")) {
    throw new Error('Should open form section on draft generation failure for Arcade Videos');
  }
});

// DEFECT 4: Report actual model including fallback

test('Defect 4: callGemini_ returns object with modelUsed field', () => {
  const funcMatch = gemini.match(/function callGemini_[\s\S]+?(?=\n(?:function [a-zA-Z]|\/\*\*))/);
  if (!funcMatch) {
    throw new Error('callGemini_ function not found');
  }
  const funcBody = funcMatch[0];

  // Should return object with modelUsed
  if (!funcBody.includes('modelUsed')) {
    throw new Error('Should return object containing modelUsed field');
  }

  // Should set modelUsed to FALLBACK_MODEL_ID when deprecated
  if (!funcBody.includes('FALLBACK_MODEL_ID')) {
    throw new Error('Should use FALLBACK_MODEL_ID when model is deprecated');
  }
});

test('Defect 4: Interactive Demo generation uses returned modelUsed', () => {
  // Interactive Demo generation is in generateDraftFromGuide after routing
  const funcMatch = gemini.match(/function generateDraftFromGuide[\s\S]+?(?=\n(?:function [a-zA-Z]|\/\*\*))/);
  if (!funcMatch) {
    throw new Error('generateDraftFromGuide function not found');
  }
  const funcBody = funcMatch[0];

  // Should extract modelUsed from callGemini_ result
  if (!funcBody.includes('geminiResult') || !funcBody.includes('.modelUsed')) {
    throw new Error('Should use geminiResult.modelUsed from callGemini_');
  }

  // Should use actualModel
  if (!funcBody.includes('actualModel')) {
    throw new Error('Should define actualModel from geminiResult.modelUsed');
  }
});

test('Defect 4: generateDraftFromArcadeVideo uses returned modelUsed', () => {
  const funcMatch = gemini.match(/function generateDraftFromArcadeVideo_[\s\S]+?(?=\n(?:function [a-zA-Z]|\/\*\*))/);
  if (!funcMatch) {
    throw new Error('generateDraftFromArcadeVideo_ function not found');
  }
  const funcBody = funcMatch[0];

  // Should extract modelUsed from callGemini_ result
  if (!funcBody.includes('geminiResult') || !funcBody.includes('.modelUsed')) {
    throw new Error('Should use geminiResult.modelUsed from callGemini_');
  }

  // Should use actualModel in return value
  if (!funcBody.includes('actualModel')) {
    throw new Error('Should define actualModel from geminiResult.modelUsed');
  }

  // Should include actualModel in analytics
  if (!funcBody.includes('modelUsed: actualModel')) {
    throw new Error('Should include actualModel in analytics metadata');
  }
});

test('Defect 4: refineDraft uses returned modelUsed', () => {
  const funcMatch = gemini.match(/function refineDraft[\s\S]+?(?=\n(?:function [a-zA-Z]|\/\*\*))/);
  if (!funcMatch) {
    throw new Error('refineDraft function not found');
  }
  const funcBody = funcMatch[0];

  // Should extract modelUsed from callGemini_ result
  if (!funcBody.includes('geminiResult') || !funcBody.includes('.modelUsed')) {
    throw new Error('Should use geminiResult.modelUsed from callGemini_');
  }

  // Should use actualModel in return value
  if (!funcBody.includes('actualModel')) {
    throw new Error('Should define actualModel from geminiResult.modelUsed');
  }
});

test('Defect 4: YouTube generation uses returned modelUsed', () => {
  const funcMatch = gemini.match(/function generateDraftFromYouTube_[\s\S]+$/);
  if (!funcMatch) {
    throw new Error('generateDraftFromYouTube_ function not found');
  }
  const funcBody = funcMatch[0];

  // Should extract modelUsed from callGemini_ result
  if (!funcBody.includes('geminiResult') || !funcBody.includes('.modelUsed')) {
    throw new Error('Should use geminiResult.modelUsed from callGemini_');
  }

  // Should use actualModel in return value
  if (!funcBody.includes('actualModel')) {
    throw new Error('Should define actualModel from geminiResult.modelUsed');
  }
});

// DEFECT 5: Fix Step 3 duration label

test('Defect 5: Duration label shows "Actual duration" for Arcade AI Videos', () => {
  // Find toggleArcadeVideoFields or similar function that sets duration label
  const toggleMatch = html.match(/durationLabel[\s\S]{0,300}Actual duration/);
  if (!toggleMatch) {
    throw new Error('Duration label should be set to "Actual duration" for Arcade Videos');
  }

  const labelSection = toggleMatch[0];

  // Should check for Arcade Video flag
  if (!labelSection.includes('_isArcadeVideo') && !labelSection.includes('isArcadeVideo')) {
    throw new Error('Should check window._isArcadeVideo when setting duration label');
  }

  // Should set to "Actual duration" for both YouTube and Arcade Videos
  if (!labelSection.includes('isYt || isArcadeVideo') && !labelSection.includes('isArcadeVideo || isYt')) {
    throw new Error('Duration label should be "Actual duration" for both YouTube and Arcade Videos');
  }
});

runTests();
