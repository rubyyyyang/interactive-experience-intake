/**
 * Phase 3B: Gemini Video Analysis Integration
 *
 * Tests that Arcade AI Video uses the shared metadata generation pipeline
 * with the same schema, normalization, and taxonomy as Interactive Demos.
 */

const fs = require('fs');
const path = require('path');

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
  console.log('\n=== PHASE 3B VIDEO ANALYSIS TESTS ===\n');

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
    console.log('✓ All Phase 3B video analysis tests passed\n');
  }
}

// Test: buildMetadataPrompt handles isArcadeVideo
test('buildMetadataPrompt handles Arcade AI Video case', () => {
  const funcMatch = gemini.match(/function buildMetadataPrompt[\s\S]+?(?=\nfunction [a-zA-Z])/);
  if (!funcMatch) {
    throw new Error('buildMetadataPrompt function not found');
  }
  const funcBody = funcMatch[0];

  // Should check for isArcadeVideo similar to isYouTube
  if (!funcBody.includes('isArcadeVideo') && !funcBody.includes('extractedGuide.isArcadeVideo')) {
    throw new Error('buildMetadataPrompt should handle isArcadeVideo case');
  }
});

// Test: Arcade Video uses shared draft generation pipeline
test('generateDraftFromArcadeVideo_ uses callGemini_ with fileData', () => {
  const funcMatch = gemini.match(/function generateDraftFromArcadeVideo_[\s\S]+?(?=\n(?:function [a-zA-Z]|\/\*\*))/);
  if (!funcMatch) {
    throw new Error('generateDraftFromArcadeVideo_ function not found');
  }
  const funcBody = funcMatch[0];

  // Should call buildMetadataPrompt
  if (!funcBody.includes('buildMetadataPrompt')) {
    throw new Error('Should call buildMetadataPrompt for unified prompt generation');
  }

  // Should call callGemini_
  if (!funcBody.includes('callGemini_')) {
    throw new Error('Should call callGemini_ for unified API invocation');
  }

  // Should use normalizeDraft
  if (!funcBody.includes('normalizeDraft')) {
    throw new Error('Should use normalizeDraft for unified draft normalization');
  }
});

// Test: NO separate mapVideoAnalysisToDraft_ function
test('mapVideoAnalysisToDraft_ function should NOT exist', () => {
  if (gemini.includes('function mapVideoAnalysisToDraft_')) {
    throw new Error('mapVideoAnalysisToDraft_ should be removed - use shared pipeline instead');
  }
});

// Test: NO hardcoded heuristic helper functions
test('Video-specific heuristic helpers should NOT exist', () => {
  const bannedFunctions = [
    'mapContentTypeInference_',
    'extractKeywordsFromVideoAnalysis_',
    'inferTdpFromVideoAnalysis_',
    'inferSalesTacticFromVideoAnalysis_',
    'formatVideoHighlights_'
  ];

  bannedFunctions.forEach(funcName => {
    if (gemini.includes(`function ${funcName}`)) {
      throw new Error(`${funcName} should be removed - metadata should come from unified Gemini response`);
    }
  });
});

// Test: Uses MODEL_ID and FALLBACK_MODEL_ID constants
test('Uses MODEL_ID constant instead of hardcoded model', () => {
  const funcMatch = gemini.match(/function generateDraftFromArcadeVideo_[\s\S]+?(?=\n(?:function [a-zA-Z]|\/\*\*))/);
  if (!funcMatch) {
    throw new Error('generateDraftFromArcadeVideo_ function not found');
  }
  const funcBody = funcMatch[0];

  // Should NOT hardcode gemini-2.0-flash or any specific model
  if (funcBody.includes("'gemini-2.0-flash'") || funcBody.includes('"gemini-2.0-flash"')) {
    throw new Error('Should use MODEL_ID constant instead of hardcoded gemini-2.0-flash');
  }
  if (funcBody.includes("'gemini-3.5-flash'") || funcBody.includes('"gemini-3.5-flash"')) {
    throw new Error('Should use MODEL_ID constant instead of hardcoded gemini-3.5-flash');
  }
});

// Test: Video file cleanup exists
test('deleteGeminiFile_ cleanup function exists', () => {
  if (!code.includes('function deleteGeminiFile_')) {
    throw new Error('deleteGeminiFile_ function should exist in Code.js');
  }
});

// Test: Cleanup called in finally block
test('Cleanup guaranteed in finally block', () => {
  const funcMatch = gemini.match(/function generateDraftFromArcadeVideo_[\s\S]+?(?=\n(?:function [a-zA-Z]|\/\*\*))/);
  if (!funcMatch) {
    throw new Error('generateDraftFromArcadeVideo_ function not found');
  }
  const funcBody = funcMatch[0];

  if (!funcBody.includes('finally')) {
    throw new Error('Should use finally block for cleanup');
  }
  if (!funcBody.includes('deleteGeminiFile_')) {
    throw new Error('Should call deleteGeminiFile_ in finally block');
  }
});

// Test: Preserves video download, upload, polling workflow
test('Preserves video upload and processing workflow', () => {
  const funcMatch = gemini.match(/function generateDraftFromArcadeVideo_[\s\S]+?(?=\n(?:function [a-zA-Z]|\/\*\*))/);
  if (!funcMatch) {
    throw new Error('generateDraftFromArcadeVideo_ function not found');
  }
  const funcBody = funcMatch[0];

  // Should call upload function
  if (!funcBody.includes('uploadVideoToGemini_')) {
    throw new Error('Should call uploadVideoToGemini_ to upload video');
  }

  // Should call processing wait function
  if (!funcBody.includes('waitForVideoProcessing_')) {
    throw new Error('Should call waitForVideoProcessing_ to wait for Gemini processing');
  }
});

// Test: Returns same structure as Interactive Demo generation
test('Returns same response structure as Interactive Demo generation', () => {
  const arcadeVideoMatch = gemini.match(/function generateDraftFromArcadeVideo_[\s\S]+?(?=\n(?:function [a-zA-Z]|\/\*\*))/);
  const demoMatch = gemini.match(/function generateDraftFromGuide[\s\S]+?(?=\nfunction buildRefinementPrompt)/);

  if (!arcadeVideoMatch || !demoMatch) {
    throw new Error('Cannot find functions to compare');
  }

  const arcadeBody = arcadeVideoMatch[0];
  const demoBody = demoMatch[0];

  // Both should return success, draft, modelUsed, promptVersion, generatedAt
  const requiredFields = ['success', 'draft', 'modelUsed', 'promptVersion', 'generatedAt'];
  requiredFields.forEach(field => {
    if (!arcadeBody.includes(field + ':')) {
      throw new Error(`Arcade Video response should include ${field} field`);
    }
  });
});

// Test: NO separate YouTube-specific routing unless necessary
test('YouTube generation preserved without unnecessary changes', () => {
  const youtubeMatch = gemini.match(/function generateDraftFromYouTube_[\s\S]+?(?=\n(?:function [a-zA-Z]|\/\*\*)|$)/);
  if (!youtubeMatch) {
    throw new Error('generateDraftFromYouTube_ function not found');
  }
  const funcBody = youtubeMatch[0];

  // Should use same shared pipeline
  if (!funcBody.includes('buildMetadataPrompt')) {
    throw new Error('YouTube should also use buildMetadataPrompt');
  }
  if (!funcBody.includes('callGemini_')) {
    throw new Error('YouTube should also use callGemini_');
  }
  if (!funcBody.includes('normalizeDraft')) {
    throw new Error('YouTube should also use normalizeDraft');
  }
});

runTests();
