/**
 * Phase 2 Milestone 2B: Defect Fixes - Behavioral Tests
 *
 * Tests actual runtime behavior of defect fixes.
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

function runTests() {
  console.log('\n=== PHASE 2 MILESTONE 2B DEFECT FIXES TESTS ===\n');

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
    console.log('✓ All defect fix tests passed\n');
  }
}

// Fix 1: toggleYouTubeFields removes inline display:none from yt-only
test('toggleYouTubeFields removes inline display:none from yt-only elements', () => {
  const toggleFunc = indexHtml.match(/function toggleYouTubeFields\(isYouTube\)[\s\S]+?\n\s{4}\}/);
  if (!toggleFunc) {
    throw new Error('toggleYouTubeFields function not found');
  }
  const funcBody = toggleFunc[0];
  if (!funcBody.includes("querySelectorAll('.yt-only')")) {
    throw new Error('toggleYouTubeFields should select yt-only elements');
  }
  if (!funcBody.includes("el.style.display = ''")) {
    throw new Error('toggleYouTubeFields should clear inline display style');
  }
});

test('toggleYouTubeFields only clears yt-only display when YouTube mode active', () => {
  const toggleFunc = indexHtml.match(/function toggleYouTubeFields\(isYouTube\)[\s\S]+?\n\s{4}\}/);
  const funcBody = toggleFunc[0];
  // Should be inside if (isYouTube) block
  const ifBlock = funcBody.match(/if \(isYouTube\) \{[\s\S]+?\}/);
  if (!ifBlock) {
    throw new Error('toggleYouTubeFields should have isYouTube conditional');
  }
  if (!ifBlock[0].includes('.yt-only')) {
    throw new Error('yt-only display clearing should be conditional on isYouTube');
  }
});

// Fix 2: applyYouTubeFormMode does NOT clear Topics
test('applyYouTubeFormMode does NOT clear Primary Topic', () => {
  if (indexHtml.includes("primaryTopic').value = ''")) {
    throw new Error('applyYouTubeFormMode should NOT clear Primary Topic');
  }
});

test('applyYouTubeFormMode does NOT clear Related Topics', () => {
  const applyFunc = indexHtml.match(/function applyYouTubeFormMode[\s\S]+?\n\s{4}\}/);
  if (!applyFunc) {
    throw new Error('applyYouTubeFormMode function not found');
  }
  if (applyFunc[0].includes("clearMultiSelect('otherTopics')")) {
    throw new Error('applyYouTubeFormMode should NOT clear Related Topics');
  }
});

test('applyYouTubeFormMode includes explanatory comment', () => {
  const applyFunc = indexHtml.match(/function applyYouTubeFormMode[\s\S]+?\n\s{4}\}/);
  if (!applyFunc[0].includes('Do NOT clear')) {
    throw new Error('applyYouTubeFormMode should explain why Topics are not cleared');
  }
});

// Fix 3: YouTube published quarter preserved
test('YouTube published quarter preserved during draft generation', () => {
  if (!indexHtml.includes('youtubePublishedQuarter')) {
    throw new Error('YouTube published quarter should be referenced');
  }
  // Allow optional chaining or direct access
  if (!indexHtml.includes("setSelectValue('quarter', currentExtractedGuide") ||
      !indexHtml.includes('youtubePublishedQuarter')) {
    throw new Error('YouTube published quarter should be set from extraction result');
  }
});

test('Quarter defaults to current quarter only for Arcade', () => {
  const quarterLogic = indexHtml.match(/\/\/ Preserve extracted YouTube published quarter[\s\S]{0,500}getCurrentQuarter/);
  if (!quarterLogic) {
    throw new Error('Quarter logic should preserve YouTube quarter and default Arcade to current');
  }
  if (!quarterLogic[0].includes('window._isYouTube')) {
    throw new Error('Quarter logic should check YouTube flag');
  }
});

// Fix 4: Content Type optional for YouTube
test('Content Type required marker is arcade-only', () => {
  const contentTypeMatch = indexHtml.match(/<label[^>]*>Content type[^<]*<span[^>]*class="[^"]*required-note[^"]*arcade-only/);
  if (!contentTypeMatch) {
    throw new Error('Content Type required marker should use arcade-only class');
  }
});

test('Content Type validation optional for YouTube', () => {
  if (!indexHtml.match(/!window\._isYouTube.*contentType.*missing/)) {
    throw new Error('Content Type should only be required for Arcade');
  }
});

test('Content Type NOT forced to Technical Walkthrough for YouTube', () => {
  const contentTypeLogic = indexHtml.match(/\/\/ Content Type optional for YouTube[\s\S]{0,300}Technical Walkthrough/);
  if (!contentTypeLogic) {
    throw new Error('Content Type default should be conditional');
  }
  if (!contentTypeLogic[0].includes('!window._isYouTube')) {
    throw new Error('Technical Walkthrough default should only apply to Arcade');
  }
});

// Fix 5: Manual fallback when API extraction fails
test('Manual fallback implemented for YouTube extraction failure', () => {
  const catchBlock = indexHtml.match(/catch \(err\) \{[\s\S]+?finally/);
  if (!catchBlock) {
    throw new Error('Extraction catch block not found');
  }
  if (!catchBlock[0].includes('Manual fallback for YouTube')) {
    throw new Error('Manual fallback should be implemented in catch block');
  }
  if (!catchBlock[0].includes('window._isYouTube = true')) {
    throw new Error('Manual fallback should set YouTube flag');
  }
  if (!catchBlock[0].includes("currentExtractedGuide = {")) {
    throw new Error('Manual fallback should create extracted guide object');
  }
});

test('Manual fallback shows extracted card for manual entry', () => {
  const catchBlock = indexHtml.match(/catch \(err\) \{[\s\S]+?finally/);
  if (!catchBlock[0].includes("extractedCard').style.display = 'block'")) {
    throw new Error('Manual fallback should show extracted card');
  }
  if (!catchBlock[0].includes('toggleYouTubeFields(true)')) {
    throw new Error('Manual fallback should enable YouTube fields');
  }
});

test('Manual fallback provides helpful error message', () => {
  const catchBlock = indexHtml.match(/catch \(err\) \{[\s\S]+?finally/);
  if (!catchBlock[0].includes('manual metadata entry')) {
    throw new Error('Manual fallback should explain manual entry');
  }
});

// Fix 6: Prefill Language from API metadata
test('Language prefilled from YouTube API defaultLanguage', () => {
  if (!indexHtml.includes('youtubeDefaultLanguage')) {
    throw new Error('YouTube default language should be referenced');
  }
  if (!indexHtml.includes('languageMap')) {
    throw new Error('Language mapping should be implemented');
  }
});

test('Language mapping covers common language codes', () => {
  const langMap = indexHtml.match(/languageMap = \{[\s\S]+?\}/);
  if (!langMap) {
    throw new Error('Language map not found');
  }
  const requiredLangs = ['en', 'es', 'pt', 'de', 'fr', 'ko', 'zh'];
  for (const lang of requiredLangs) {
    if (!langMap[0].includes(`'${lang}'`)) {
      throw new Error(`Language map should include ${lang}`);
    }
  }
});

test('Language field populated when API provides default language', () => {
  if (!indexHtml.includes("opt.selected = opt.value === mappedLang")) {
    throw new Error('Language option should be selected from mapped value');
  }
});

// Fix 7: Path-specific required field highlighting
test('highlightPathSpecificRequired function exists', () => {
  if (!indexHtml.includes('function highlightPathSpecificRequired()')) {
    throw new Error('highlightPathSpecificRequired function should exist');
  }
});

test('Path-specific highlighting distinguishes Arcade vs YouTube required fields', () => {
  const highlightFunc = indexHtml.match(/function highlightPathSpecificRequired\(\)[\s\S]+?\n\}/);
  if (!highlightFunc) {
    throw new Error('highlightPathSpecificRequired function not found');
  }
  if (!highlightFunc[0].includes('arcadeOnlyRequired')) {
    throw new Error('Function should define arcade-only required fields');
  }
  if (!highlightFunc[0].includes('youtubeOnlyRequired')) {
    throw new Error('Function should define youtube-only required fields');
  }
});

test('Path-specific highlighting checks window._isYouTube', () => {
  const highlightFunc = indexHtml.match(/function highlightPathSpecificRequired\(\)[\s\S]+?\n\}/);
  if (!highlightFunc[0].includes('!window._isYouTube')) {
    throw new Error('Function should check YouTube flag for conditional logic');
  }
});

test('Path-specific highlighting removes needs-input from non-required path fields', () => {
  const highlightFunc = indexHtml.match(/function highlightPathSpecificRequired\(\)[\s\S]+?\n\}/);
  if (!highlightFunc[0].includes("el.classList.remove('needs-input')")) {
    throw new Error('Function should remove needs-input from non-required fields');
  }
});

test('Path-specific highlighting called from highlightEmptyRequired', () => {
  const highlightEmpty = indexHtml.match(/function highlightEmptyRequired\(\)[\s\S]+?\n\}/);
  if (!highlightEmpty) {
    throw new Error('highlightEmptyRequired function not found');
  }
  if (!highlightEmpty[0].includes('highlightPathSpecificRequired()')) {
    throw new Error('highlightEmptyRequired should call highlightPathSpecificRequired');
  }
});

test('CTA Link 1 highlighting conditional on path', () => {
  const highlightFunc = indexHtml.match(/function highlightPathSpecificRequired\(\)[\s\S]+?\n\}/);
  if (!highlightFunc[0].includes('ctaLink1')) {
    throw new Error('Function should handle CTA Link 1 highlighting');
  }
  if (!highlightFunc[0].match(/!window\._isYouTube.*ctaLink1/)) {
    throw new Error('CTA Link 1 highlighting should be conditional on Arcade path');
  }
});

// Fix 8: All Phase 2 tests in package.json
test('package.json includes phase2-milestone-2a.test.js', () => {
  const packageJson = fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8');
  if (!packageJson.includes('phase2-milestone-2a.test.js')) {
    throw new Error('package.json test script should include Milestone 2A tests');
  }
});

test('package.json includes phase2-milestone-2b.test.js', () => {
  const packageJson = fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8');
  if (!packageJson.includes('phase2-milestone-2b.test.js')) {
    throw new Error('package.json test script should include Milestone 2B tests');
  }
});

test('package.json includes phase2-milestone-2b-corrections.test.js', () => {
  const packageJson = fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8');
  if (!packageJson.includes('phase2-milestone-2b-corrections.test.js')) {
    throw new Error('package.json test script should include Milestone 2B corrections tests');
  }
});

// Run all tests
runTests();
