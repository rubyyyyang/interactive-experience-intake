/**
 * Phase 3E: Stale AI metadata clearing — Behavioral Regression Test
 *
 * submitForReview() persists `aiMeta: currentAiMeta` into Creator_Form_Raw
 * (AI Model Used / AI Prompt Version / AI Generated At) separately from
 * collectFormData(). If a creator generates an AI draft and then falls back to
 * manual completion (extraction/generation failure), the stale AI metadata and
 * draft must NOT survive into a manual submission.
 *
 * This test executes the ACTUAL clearAiDraftState() from Index.html in a Node
 * vm context with a mocked DOM, seeds stale AI state, and asserts that the real
 * function clears currentAiMeta, currentDraft, and the #aiModelInfo field.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const indexPath = path.join(__dirname, '..', 'Index.html');
const indexHtml = fs.readFileSync(indexPath, 'utf8');

const tests = [];
const results = { passed: 0, failed: 0 };

function test(name, fn) {
  tests.push({ name, fn });
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(
      (message || 'Assertion failed') +
        ` (expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)})`
    );
  }
}

/**
 * Extract a full function declaration from source by signature, using brace
 * matching so we capture the real, current function body verbatim.
 */
function sliceFunction(src, signature) {
  const start = src.indexOf(signature);
  if (start === -1) {
    throw new Error(`Function not found in Index.html: ${signature}`);
  }
  const braceStart = src.indexOf('{', start);
  let depth = 0;
  for (let i = braceStart; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return src.slice(start, i + 1);
      }
    }
  }
  throw new Error(`Unbalanced braces while slicing: ${signature}`);
}

const clearAiDraftStateSrc = sliceFunction(indexHtml, 'function clearAiDraftState()');

function makeElement(id) {
  return {
    id,
    value: '',
    style: {},
  };
}

function buildContext(opts) {
  opts = opts || {};
  const els = {};
  function getEl(id) {
    if (!els[id]) els[id] = makeElement(id);
    return els[id];
  }

  const documentMock = { getElementById: getEl };
  const windowMock = { _videoAnalysisPerformed: true };

  const ctx = {
    document: documentMock,
    window: windowMock,
    console: console,
    // state globals seeded with stale AI draft data
    aiDraftGenerated: true,
    currentAiMeta: {
      modelUsed: 'gemini-2.0',
      promptVersion: 'v7',
      generatedAt: '2026-12-09T00:00:00Z'
    },
    currentDraft: { title: 'Stale AI Draft', content_type_suggestion: 'Demo' },
    clearConfidenceMarks: () => {}
  };

  const context = vm.createContext(ctx);
  vm.runInContext(clearAiDraftStateSrc, context);
  const clearAiDraftState = vm.runInContext('clearAiDraftState', context);
  return { context, getEl, clearAiDraftState };
}

// ---------------------------------------------------------------------------
// clearAiDraftState() clears stale AI metadata + draft
// ---------------------------------------------------------------------------

test('clearAiDraftState resets currentAiMeta to empty model/prompt/generatedAt', () => {
  const env = buildContext();
  env.clearAiDraftState();
  assertEqual(env.context.currentAiMeta.modelUsed, '', 'modelUsed cleared');
  assertEqual(env.context.currentAiMeta.promptVersion, '', 'promptVersion cleared');
  assertEqual(env.context.currentAiMeta.generatedAt, '', 'generatedAt cleared');
});

test('clearAiDraftState clears the stale currentDraft', () => {
  const env = buildContext();
  env.clearAiDraftState();
  assertEqual(env.context.currentDraft, null, 'currentDraft cleared');
});

test('clearAiDraftState clears the #aiModelInfo display field', () => {
  const env = buildContext();
  env.getEl('aiModelInfo').value = 'gemini-2.0 | v7 | 2026-12-09T00:00:00Z';
  env.clearAiDraftState();
  assertEqual(env.getEl('aiModelInfo').value, '', '#aiModelInfo cleared');
});

test('clearAiDraftState still clears the pre-existing draft/confidence state', () => {
  const env = buildContext();
  env.clearAiDraftState();
  assertEqual(env.context.window._videoAnalysisPerformed, false, 'video analysis flag cleared');
  assertEqual(env.context.aiDraftGenerated, false, 'aiDraftGenerated cleared');
});

// ---------------------------------------------------------------------------
// Runner
// ---------------------------------------------------------------------------

async function runTests() {
  console.log('\n=== PHASE 3E STALE AI METADATA CLEARING (BEHAVIORAL) ===\n');

  for (const { name, fn } of tests) {
    try {
      await fn();
      console.log(`✓ ${name}`);
      results.passed++;
    } catch (error) {
      console.error(`✗ ${name}`);
      console.error(`  ${error.message}`);
      results.failed++;
    }
  }

  console.log('\n=== TEST SUMMARY ===');
  console.log(`Total: ${results.passed + results.failed}`);
  console.log(`Passed: ${results.passed}`);
  console.log(`Failed: ${results.failed}\n`);

  if (results.failed > 0) {
    process.exit(1);
  } else {
    console.log('✓ All Phase 3E AI-metadata-clearing tests passed\n');
  }
}

runTests();
