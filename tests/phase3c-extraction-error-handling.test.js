/**
 * Phase 3C: Extraction / Generation Error Handling — Behavioral Tests
 *
 * These tests execute the ACTUAL client functions (extractGuide, generateDraft)
 * from Index.html inside a Node vm context, with mocked API responses and a
 * mocked DOM. They assert runtime behavior (not source text), covering:
 *
 *   - Server-side extraction responses with { success: false }
 *   - Opening Step 3 directly for manual completion when extraction/generation fails
 *   - Replacing the AI-generated draft banner with a manual-entry notice on failure
 *   - Restoring the AI notice after a successful generation
 *   - Preserving asset classification, source metadata, creator identity
 *   - Running required-field validation for manual completion
 *   - Clearing stale AI draft and confidence state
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

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Assertion failed');
  }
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

const extractGuideSrc = sliceFunction(indexHtml, 'async function extractGuide()');
const generateDraftSrc = sliceFunction(indexHtml, 'async function generateDraft()');

// Real helper functions invoked by the fallback / success paths. Loaded into
// the vm context so the behavioral tests exercise the actual implementations.
const helperSrc = [
  sliceFunction(indexHtml, 'function showManualEntryNotice()'),
  sliceFunction(indexHtml, 'function showAiDraftNotice()'),
  sliceFunction(indexHtml, 'function clearAiDraftState()')
].join('\n');

/**
 * Build a mock DOM element that records assignments.
 */
function makeElement(id) {
  return {
    id,
    value: '',
    textContent: '',
    innerHTML: '',
    checked: false,
    readOnly: false,
    disabled: false,
    href: '',
    src: '',
    className: '',
    style: {},
    options: [],
    classList: {
      _s: new Set(),
      add(c) { this._s.add(c); },
      remove(c) { this._s.delete(c); },
      contains(c) { return this._s.has(c); }
    },
    appendChild() {},
    removeChild() {},
    addEventListener() {},
    removeEventListener() {},
    setAttribute() {},
    getAttribute() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; }
  };
}

/**
 * Build a fresh vm context with a mock DOM and stubbed collaborators, then load
 * the real extractGuide / generateDraft functions into it.
 *
 * opts.apiPost — async function (path, payload) controlling server responses.
 */
function buildContext(opts) {
  opts = opts || {};
  const els = {};
  const calls = { highlightEmptyRequired: 0, attachRequiredFieldListeners: 0, clearConfidenceMarks: 0 };
  const statusCalls = [];

  function getEl(id) {
    if (!els[id]) els[id] = makeElement(id);
    return els[id];
  }

  const documentMock = {
    getElementById: getEl,
    createElement: (tag) => makeElement(tag),
    addEventListener() {},
    removeEventListener() {}
  };

  const windowMock = {};

  const ctx = {
    document: documentMock,
    window: windowMock,
    console: console,
    Array: Array,
    JSON: JSON,
    Math: Math,
    String: String,

    // state globals (assigned non-strict -> land on context)
    isExtracting: false,
    isGenerating: false,
    currentExtractedGuide: opts.currentExtractedGuide || null,
    currentAiMeta: {},
    aiDraftGenerated: opts.aiDraftGenerated === true,
    editedFields: { clear() {}, add() {} },

    // API
    apiPost: opts.apiPost || (async () => ({})),

    // collaborators (stubs / recorders)
    setStatus: (id, message, type) => { statusCalls.push({ id, message, type }); },
    resetAssetSpecificFields: () => {},
    toggleYouTubeFields: () => {},
    toggleYouTubeLivestreamFields: () => {},
    toggleArcadeVideoFields: () => {},
    applyYouTubeFormMode: () => {},
    setGuideSuccessStatus: () => {},
    getEditedExtractedGuide: () => opts.editedGuide || { title: 'Sample Title' },
    setSelectValue: () => {},
    getCurrentQuarter: () => 'Q1',
    populateFormFromDraft: () => {},
    attachFieldEditTracking: () => {},
    formatDuration_: (s) => String(s),
    highlightEmptyRequired: () => { calls.highlightEmptyRequired++; },
    attachRequiredFieldListeners: () => { calls.attachRequiredFieldListeners++; },
    clearConfidenceMarks: () => { calls.clearConfidenceMarks++; }
  };

  const context = vm.createContext(ctx);
  // Define the real helper functions as context globals.
  vm.runInContext(helperSrc, context);
  const extractGuide = vm.runInContext('(' + extractGuideSrc + ')', context);
  const generateDraft = vm.runInContext('(' + generateDraftSrc + ')', context);

  return { context, getEl, calls, statusCalls, extractGuide, generateDraft };
}

const ARCADE_VIDEO_URL = 'https://interact.redhat.com/share/videos/abc123';

// ---------------------------------------------------------------------------
// Extraction failure: server returns { success: false }
// ---------------------------------------------------------------------------

test('extractGuide treats { success: false } as a failure and opens manual Step 3', async () => {
  const env = buildContext({
    apiPost: async () => ({ success: false, error: 'Extraction unavailable' })
  });
  env.getEl('arcadeUrl').value = ARCADE_VIDEO_URL;

  await env.extractGuide();

  assertEqual(env.getEl('formSection').style.display, 'block', 'Step 3 form should open');
  const errStatus = env.statusCalls.find(c => c.id === 'extractStatus' && c.type === 'error');
  assert(errStatus, 'An extractStatus error should be shown');
});

test('extractGuide preserves asset classification and source URL on failure', async () => {
  const env = buildContext({
    apiPost: async () => ({ success: false, error: 'boom' })
  });
  env.getEl('arcadeUrl').value = ARCADE_VIDEO_URL;

  await env.extractGuide();

  assertEqual(env.getEl('assetType').value, 'AI Video', 'Asset Type preserved');
  assertEqual(env.getEl('aiVideoSubtype').value, 'Arcade AI Video', 'AI Video Subtype preserved');
  assertEqual(env.getEl('creationLink').value, ARCADE_VIDEO_URL, 'Source URL preserved');
  assertEqual(env.context.window._isArcadeVideo, true, 'Arcade video flag set');
});

test('extractGuide preserves creator identity on failure', async () => {
  const env = buildContext({
    apiPost: async () => ({ success: false, error: 'boom' })
  });
  env.getEl('arcadeUrl').value = ARCADE_VIDEO_URL;
  env.getEl('email').value = 'creator@redhat.com';
  env.getEl('creatorName').value = 'Jane Creator';

  await env.extractGuide();

  assertEqual(env.getEl('email').value, 'creator@redhat.com', 'Creator email preserved');
  assertEqual(env.getEl('creatorName').value, 'Jane Creator', 'Creator name preserved');
});

test('extractGuide replaces AI banner with manual-entry notice on failure', async () => {
  const env = buildContext({
    apiPost: async () => ({ success: false, error: 'boom' })
  });
  env.getEl('arcadeUrl').value = ARCADE_VIDEO_URL;

  await env.extractGuide();

  assertEqual(env.getEl('draftGeneratedNotice').style.display, 'none', 'AI banner hidden');
  assertEqual(env.getEl('manualEntryNotice').style.display, 'block', 'Manual-entry notice shown');
});

test('extractGuide clears stale AI draft and confidence state on failure', async () => {
  const env = buildContext({
    aiDraftGenerated: true,
    apiPost: async () => ({ success: false, error: 'boom' })
  });
  env.getEl('arcadeUrl').value = ARCADE_VIDEO_URL;
  env.getEl('aiConfidenceNotes').value = 'stale notes';

  await env.extractGuide();

  assertEqual(env.context.window._videoAnalysisPerformed, false, 'Video analysis flag cleared');
  assertEqual(env.context.aiDraftGenerated, false, 'aiDraftGenerated cleared');
  assertEqual(env.getEl('aiConfidenceNotes').value, '', 'Confidence notes cleared');
  assert(env.calls.clearConfidenceMarks >= 1, 'clearConfidenceMarks invoked');
  assertEqual(env.context.currentExtractedGuide.title, '', 'Stale extracted title cleared');
});

test('extractGuide runs required-field validation on failure', async () => {
  const env = buildContext({
    apiPost: async () => ({ success: false, error: 'boom' })
  });
  env.getEl('arcadeUrl').value = ARCADE_VIDEO_URL;

  await env.extractGuide();

  assert(env.calls.highlightEmptyRequired >= 1, 'highlightEmptyRequired invoked');
  assert(env.calls.attachRequiredFieldListeners >= 1, 'attachRequiredFieldListeners invoked');
});

test('extractGuide manual fallback also triggers when apiPost throws', async () => {
  const env = buildContext({
    apiPost: async () => { throw new Error('network down'); }
  });
  env.getEl('arcadeUrl').value = ARCADE_VIDEO_URL;

  await env.extractGuide();

  assertEqual(env.getEl('formSection').style.display, 'block', 'Step 3 form opens on thrown error');
  assertEqual(env.getEl('manualEntryNotice').style.display, 'block', 'Manual-entry notice shown');
});

// ---------------------------------------------------------------------------
// Generation failure: open Step 3 for manual completion
// ---------------------------------------------------------------------------

function arcadeVideoGuide() {
  return {
    isArcadeVideo: true,
    sourceUrl: ARCADE_VIDEO_URL,
    guideUrl: ARCADE_VIDEO_URL,
    arcadeVideoDuration: 0,
    title: 'Sample Title'
  };
}

test('generateDraft opens manual Step 3 and shows manual-entry notice when generation fails', async () => {
  const env = buildContext({
    currentExtractedGuide: arcadeVideoGuide(),
    editedGuide: arcadeVideoGuide(),
    apiPost: async () => { throw new Error('Gemini API error'); }
  });
  env.context.window._isArcadeVideo = true;

  await env.generateDraft();

  assertEqual(env.getEl('formSection').style.display, 'block', 'Step 3 form opens on generation failure');
  assertEqual(env.getEl('draftGeneratedNotice').style.display, 'none', 'AI banner hidden');
  assertEqual(env.getEl('manualEntryNotice').style.display, 'block', 'Manual-entry notice shown');
  const errStatus = env.statusCalls.find(c => c.id === 'generateStatus' && c.type === 'error');
  assert(errStatus, 'A generateStatus error should be shown');
});

test('generateDraft preserves asset classification and clears confidence state on failure', async () => {
  const env = buildContext({
    currentExtractedGuide: arcadeVideoGuide(),
    editedGuide: arcadeVideoGuide(),
    aiDraftGenerated: true,
    apiPost: async () => { throw new Error('MP4 download failed'); }
  });
  env.context.window._isArcadeVideo = true;
  env.getEl('aiConfidenceNotes').value = 'stale notes';

  await env.generateDraft();

  assertEqual(env.getEl('assetType').value, 'AI Video', 'Asset Type preserved');
  assertEqual(env.getEl('aiVideoSubtype').value, 'Arcade AI Video', 'AI Video Subtype preserved');
  assertEqual(env.context.window._videoAnalysisPerformed, false, 'Video analysis flag cleared');
  assertEqual(env.getEl('aiConfidenceNotes').value, '', 'Confidence notes cleared');
  assert(env.calls.clearConfidenceMarks >= 1, 'clearConfidenceMarks invoked');
  assert(env.calls.highlightEmptyRequired >= 1, 'required-field validation invoked');
});

// ---------------------------------------------------------------------------
// Generation success: restore AI notice
// ---------------------------------------------------------------------------

test('generateDraft restores AI notice and hides manual-entry notice on success', async () => {
  const env = buildContext({
    currentExtractedGuide: arcadeVideoGuide(),
    editedGuide: arcadeVideoGuide(),
    apiPost: async () => ({
      draft: { content_type_suggestion: 'Demo' },
      modelUsed: 'gemini',
      promptVersion: '1.0',
      generatedAt: 'now'
    })
  });
  env.context.window._isArcadeVideo = true;

  // Simulate a prior failure state: AI banner hidden, manual notice shown.
  env.getEl('draftGeneratedNotice').style.display = 'none';
  env.getEl('manualEntryNotice').style.display = 'block';

  await env.generateDraft();

  assertEqual(env.getEl('draftGeneratedNotice').style.display, 'block', 'AI banner restored');
  assertEqual(env.getEl('manualEntryNotice').style.display, 'none', 'Manual-entry notice hidden');
  const okStatus = env.statusCalls.find(c => c.id === 'generateStatus' && c.type === 'success');
  assert(okStatus, 'A generateStatus success should be shown');
});

// ---------------------------------------------------------------------------
// Runner
// ---------------------------------------------------------------------------

async function runTests() {
  console.log('\n=== PHASE 3C EXTRACTION / GENERATION ERROR HANDLING (BEHAVIORAL) ===\n');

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
    console.log('✓ All Phase 3C behavioral tests passed\n');
  }
}

runTests();
