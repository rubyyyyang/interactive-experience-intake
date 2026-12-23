/**
 * Phase 2: Sequential Extraction Regression Tests
 *
 * Tests asset-specific field reset when switching between different sources.
 * Prevents metadata carryover bugs found in DEV browser testing.
 */

const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'Index.html');
const indexHtml = fs.readFileSync(indexPath, 'utf8');

const codePath = path.join(__dirname, '..', 'Code.js');
const code = fs.readFileSync(codePath, 'utf8');

const tests = [];
const results = { passed: 0, failed: 0 };

function test(name, fn) {
  tests.push({ name, fn });
}

function runTests() {
  console.log('\n=== PHASE 2 SEQUENTIAL EXTRACTION TESTS ===\n');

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
    console.log('✓ All sequential extraction tests passed\n');
  }
}

// Test: resetAssetSpecificFields function exists
test('resetAssetSpecificFields function exists', () => {
  if (!indexHtml.includes('function resetAssetSpecificFields()')) {
    throw new Error('resetAssetSpecificFields function should be defined');
  }
});

// Test: Reset called before extraction
test('resetAssetSpecificFields called before extraction', () => {
  const extractFunc = indexHtml.match(/async function extractGuide\(\)[\s\S]+?(?=\n\s{0,2}async function |$)/);
  if (!extractFunc) {
    throw new Error('extractGuide function not found');
  }
  if (!extractFunc[0].includes('resetAssetSpecificFields()')) {
    throw new Error('resetAssetSpecificFields should be called in extractGuide');
  }
});

// Test: URL change detection clears draft state
test('URL change detection clears AI draft state', () => {
  if (!indexHtml.includes('currentDraft = null')) {
    throw new Error('Should reset currentDraft on URL change');
  }
  if (!indexHtml.includes('aiDraftGenerated = false')) {
    throw new Error('Should reset aiDraftGenerated on URL change');
  }
});

// Test: Creator identity preserved during reset
test('Creator identity fields preserved during URL change', () => {
  const resetFunc = indexHtml.match(/function resetAssetSpecificFields\(\)[\s\S]+?(?=\n\s{0,2}(async )?function |$)/);
  if (!resetFunc) {
    throw new Error('resetAssetSpecificFields function not found');
  }
  // Should NOT clear email, creatorName, creatorTeams
  if (resetFunc[0].includes("getElementById('email').value = ''")) {
    throw new Error('Should NOT reset email field');
  }
  if (resetFunc[0].includes("getElementById('creatorName').value = ''")) {
    throw new Error('Should NOT reset creatorName field');
  }
  if (resetFunc[0].includes("getElementById('creatorTeams').value = ''")) {
    throw new Error('Should NOT reset creatorTeams field');
  }
});

// Test: Asset-specific fields cleared during reset
test('Asset-specific fields cleared on URL change', () => {
  const resetFunc = indexHtml.match(/function resetAssetSpecificFields\(\)[\s\S]+?(?=\n\s{0,2}(async )?function |$)/);
  if (!resetFunc) {
    throw new Error('resetAssetSpecificFields function not found');
  }
  const fieldsToCheck = [
    'demoTitle',
    'descriptionWithoutGid',
    'duration',
    'youtubeSeries'
  ];
  for (const field of fieldsToCheck) {
    if (!resetFunc[0].includes(`getElementById('${field}').value = ''`)) {
      throw new Error(`Should clear ${field} on URL change`);
    }
  }
});

// Test: Language cleared on URL change
test('Language field cleared on URL change', () => {
  const resetFunc = indexHtml.match(/function resetAssetSpecificFields\(\)[\s\S]+?(?=\n\s{0,2}(async )?function |$)/);
  if (!resetFunc) {
    throw new Error('resetAssetSpecificFields function not found');
  }
  if (!resetFunc[0].includes("setMultiSelectValues('language', [])")) {
    throw new Error('Should clear language field on URL change');
  }
});

// Test: Confidence indicators cleared
test('Confidence indicators cleared on URL change', () => {
  const resetFunc = indexHtml.match(/function resetAssetSpecificFields\(\)[\s\S]+?(?=\n\s{0,2}(async )?function |$)/);
  if (!resetFunc) {
    throw new Error('resetAssetSpecificFields function not found');
  }
  if (!resetFunc[0].includes('clearConfidenceMarks()')) {
    throw new Error('Should call clearConfidenceMarks on URL change');
  }
});

// Test: Publishing selections cleared
test('Publishing selections cleared on URL change', () => {
  const resetFunc = indexHtml.match(/function resetAssetSpecificFields\(\)[\s\S]+?(?=\n\s{0,2}(async )?function |$)/);
  if (!resetFunc) {
    throw new Error('resetAssetSpecificFields function not found');
  }
  const distChannels = ['distInteractHub', 'distPublicSite', 'distEventCampaigns', 'distNone'];
  for (const channel of distChannels) {
    if (!resetFunc[0].includes(`getElementById('${channel}').checked = false`)) {
      throw new Error(`Should clear ${channel} on URL change`);
    }
  }
});

// Test: Series inference improvements
test('Series inference only for reliable patterns', () => {
  const extractFunc = code.match(/\/\/ Infer series from title[\s\S]{0,800}seriesInferred/);
  if (!extractFunc) {
    throw new Error('Series inference logic not found');
  }
  // Should NOT use generic colon pattern
  if (extractFunc[0].includes("titleStr.match(/^([^:]+):\\s/)")) {
    throw new Error('Should NOT infer series from generic colon pattern');
  }
  // Should check for pipe separator
  if (!extractFunc[0].includes("' | '")) {
    throw new Error('Should check for pipe separator pattern');
  }
});

// Test: Series length validation
test('Series inference validates candidate length', () => {
  const extractFunc = code.match(/\/\/ Infer series from title[\s\S]{0,800}seriesInferred/);
  if (!extractFunc) {
    throw new Error('Series inference logic not found');
  }
  if (!extractFunc[0].includes('candidateSeries.length > 3')) {
    throw new Error('Should validate series candidate length');
  }
});

// Test: No fabricated series in repository writer
test('Repository writer does not fabricate series', () => {
  const fetchMetadataFunc = code.match(/function fetchYouTubeSourceMetadata_[\s\S]+?^}/m);
  if (!fetchMetadataFunc) {
    throw new Error('fetchYouTubeSourceMetadata_ function not found');
  }
  // Should NOT use "Series (inferred from title)" fallback
  if (fetchMetadataFunc[0].includes('Series (inferred from title)')) {
    throw new Error('Should not fabricate series name in repository writer');
  }
});

// Test: YouTube description uses "video covers"
test('YouTube uses "The video covers:" for description highlights', () => {
  if (!indexHtml.includes('The video covers:')) {
    throw new Error('Should use "The video covers:" for YouTube descriptions');
  }
  const populateFunc = indexHtml.match(/function populateFormFromDraft[\s\S]+?(?=\n\s{0,2}(async )?function |$)/);
  if (!populateFunc) {
    throw new Error('populateFormFromDraft function not found');
  }
  if (!populateFunc[0].includes('window._isYouTube')) {
    throw new Error('Should conditionally use YouTube wording');
  }
});

// Test: Arcade preserves "tour highlights"
test('Arcade preserves "The tour highlights:" wording', () => {
  if (!indexHtml.includes('The tour highlights:')) {
    throw new Error('Should preserve "The tour highlights:" for Arcade');
  }
});

// Test: Word count handles both labels
test('Word count logic handles both highlight labels', () => {
  const updateFunc = indexHtml.match(/function updateSingleWordCount[\s\S]+?(?=\n\s{0,2}(async )?function |$)/);
  if (!updateFunc) {
    throw new Error('updateSingleWordCount function not found');
  }
  if (!updateFunc[0].includes('The tour highlights:')) {
    throw new Error('Should handle tour highlights label');
  }
  if (!updateFunc[0].includes('The video covers:')) {
    throw new Error('Should handle video covers label');
  }
});

// Test: Duration label updated for YouTube
test('Duration label changes to "Actual duration" for YouTube', () => {
  const applyModeFunc = indexHtml.match(/function applyYouTubeFormMode[\s\S]+?(?=\n\s{0,2}(async )?function |$)/);
  if (!applyModeFunc) {
    throw new Error('applyYouTubeFormMode function not found');
  }
  if (!applyModeFunc[0].includes('Actual duration')) {
    throw new Error('Should update duration label for YouTube');
  }
  if (!applyModeFunc[0].includes('Estimated duration')) {
    throw new Error('Should restore duration label for Arcade');
  }
});

// Test: Quarter disabled for YouTube
test('Quarter field disabled for YouTube', () => {
  const applyModeFunc = indexHtml.match(/function applyYouTubeFormMode[\s\S]+?(?=\n\s{0,2}(async )?function |$)/);
  if (!applyModeFunc) {
    throw new Error('applyYouTubeFormMode function not found');
  }
  if (!applyModeFunc[0].includes('quarterField.disabled = isYt')) {
    throw new Error('Should disable quarter field for YouTube');
  }
});

// Test: Duration has for attribute
test('Duration label has for attribute', () => {
  if (!indexHtml.includes('label for="duration"')) {
    throw new Error('Duration label should have for="duration" attribute');
  }
});

// Run all tests
runTests();
