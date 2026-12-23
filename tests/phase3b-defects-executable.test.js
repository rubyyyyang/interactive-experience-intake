/**
 * Phase 3B Defects - Executable Tests
 *
 * Verifies behavior using Node VM and mocked dependencies.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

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
  console.log('\n=== PHASE 3B DEFECTS EXECUTABLE TESTS ===\n');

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
    console.log('✓ All Phase 3B executable tests passed\n');
  }
}

// Test: Invalid source URL rejected before fetch in IA_Gemini.js

test('Rejects invalid source URL before fetch in generateDraftFromArcadeVideo_', () => {
  const mockContext = {
    isArcadeVideoUrl_: (url) => {
      return /^https:\/\/(interact\.redhat\.com|arcade\.software)\/share\/videos\//.test(url);
    },
    UrlFetchApp: {
      fetch: () => {
        throw new Error('UrlFetchApp.fetch should not be called for invalid URLs');
      }
    },
    logAnalyticsEvent_: () => {},
    Logger: { log: () => {} },
    MODEL_ID: 'test-model',
    PROMPT_VERSION: '1.0',
    console: { error: () => {} }
  };

  const extractedGuide = {
    sourceUrl: 'https://evil.com/malicious',
    guideUrl: 'https://evil.com/malicious'
  };

  const funcMatch = geminiSource.match(/function generateDraftFromArcadeVideo_[\s\S]+$/);
  if (!funcMatch) {
    throw new Error('generateDraftFromArcadeVideo_ function not found');
  }

  const testCode = funcMatch[0] + '\ngenerateDraftFromArcadeVideo_';
  const script = new vm.Script(testCode);
  const context = vm.createContext(mockContext);
  const generateDraftFromArcadeVideo_ = script.runInContext(context);

  let errorThrown = false;
  let errorMessage = '';

  try {
    generateDraftFromArcadeVideo_(extractedGuide, 'test-session', '');
  } catch (err) {
    errorThrown = true;
    errorMessage = err.message;
  }

  if (!errorThrown) {
    throw new Error('Should reject invalid source URL');
  }

  if (!errorMessage.includes('Invalid') && !errorMessage.includes('untrusted')) {
    throw new Error('Error message should indicate invalid/untrusted URL, got: ' + errorMessage);
  }
});

// Test: Redirect responses rejected in Code.js

test('Rejects redirect responses in extractArcadeVideoMetadata_', () => {
  // Verify code structure: followRedirects: false and redirect rejection
  const funcMatch = codeSource.match(/function extractArcadeVideoMetadata_[\s\S]+?(?=\nfunction [a-zA-Z])/);
  if (!funcMatch) {
    throw new Error('extractArcadeVideoMetadata_ function not found');
  }

  const funcBody = funcMatch[0];

  // Should use followRedirects: false
  if (!funcBody.includes('followRedirects: false')) {
    throw new Error('Should disable followRedirects in UrlFetchApp.fetch');
  }

  // Should check for 3xx status codes
  if (!funcBody.includes('getResponseCode() >= 300') || !funcBody.includes('< 400')) {
    throw new Error('Should check for redirect status codes (3xx)');
  }

  // Should reject redirects
  if (!funcBody.includes('redirect')) {
    throw new Error('Should handle redirect rejection');
  }
});

// Test: Manual fallback opens form with correct asset classification

test('Manual fallback sets correct asset type and opens form', () => {
  const indexPath = path.join(__dirname, '..', 'Index.html');
  const indexHtml = fs.readFileSync(indexPath, 'utf8');

  // Extract the extraction error handler for Arcade Video - broader search
  const errorHandlerMatch = indexHtml.match(/else if \(isArcadeVideoUrl\)[\s\S]{0,2000}error'\)/);
  if (!errorHandlerMatch) {
    throw new Error('Arcade Video extraction error handler not found');
  }

  const errorHandler = errorHandlerMatch[0];

  // Should set Asset Type = AI Video
  if (!errorHandler.includes("'assetType').value = 'AI Video'")) {
    throw new Error('Should set assetType to AI Video');
  }

  // Should set AI Video Subtype = Arcade AI Video
  if (!errorHandler.includes("'aiVideoSubtype').value = 'Arcade AI Video'")) {
    throw new Error('Should set aiVideoSubtype to Arcade AI Video');
  }

  // Should open form directly
  if (!errorHandler.includes("'formSection')") || !errorHandler.includes("style.display = 'block'")) {
    throw new Error('Should open form section on extraction failure');
  }

  // Should clear AI state (via clearAiDraftState helper)
  if (!errorHandler.includes('clearAiDraftState()')) {
    throw new Error('Should clear AI analysis state');
  }

  // Should replace AI-generated draft banner with manual-entry notice
  if (!errorHandler.includes('showManualEntryNotice()')) {
    throw new Error('Should handle draft notice banner');
  }
});

runTests();
