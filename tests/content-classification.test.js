/**
 * Content classification tests (Phase 2 terminology hardening)
 *
 * Covers the two pure classification units added/fixed in this pass:
 *   - classifyStatusTrackerLabel_()  (IA_StatusTracker.js) — backend 3-label scheme
 *   - detectYouTubeFormat_()         (Code.js)             — options-object signature
 *
 * Both functions are self-contained (no Apps Script API calls), so they are
 * extracted directly from source and evaluated in isolation. This tests the
 * ACTUAL shipped function bodies, not a reimplementation.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

console.log('Running content classification tests...\n');

// --- extract a top-level `function name(...) { ... }` from a source file ---
function extractFunction(file, name) {
  const src = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  const marker = 'function ' + name + '(';
  const start = src.indexOf(marker);
  assert.notStrictEqual(start, -1, 'Could not find ' + name + ' in ' + file);
  // find the opening brace of the body
  let i = src.indexOf('{', start);
  assert.notStrictEqual(i, -1, 'No body brace for ' + name);
  let depth = 0;
  let end = -1;
  for (; i < src.length; i++) {
    const c = src[i];
    if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (depth === 0) { end = i + 1; break; }
    }
  }
  assert.notStrictEqual(end, -1, 'Unbalanced braces for ' + name);
  const source = src.slice(start, end);
  // eslint-disable-next-line no-new-func
  return new Function(source + '\n return ' + name + ';')();
}

const classifyStatusTrackerLabel_ = extractFunction('IA_StatusTracker.js', 'classifyStatusTrackerLabel_');
const detectYouTubeFormat_ = extractFunction('Code.js', 'detectYouTubeFormat_');

let passed = 0;
function check(label, actual, expected) {
  assert.strictEqual(actual, expected, label + ' — expected "' + expected + '", got "' + actual + '"');
  console.log('✓ ' + label);
  passed++;
}

// === classifyStatusTrackerLabel_ : frozen 3-label scheme ===
console.log('=== classifyStatusTrackerLabel_ (3-label scheme) ===');
check('YouTube watch URL → YouTube',
  classifyStatusTrackerLabel_('https://www.youtube.com/watch?v=abc123', ''), 'YouTube');
check('youtu.be short URL → YouTube',
  classifyStatusTrackerLabel_('', 'https://youtu.be/abc123'), 'YouTube');
check('interact.redhat.com /share/videos/ → Video Demo',
  classifyStatusTrackerLabel_('https://interact.redhat.com/share/videos/xyz', ''), 'Video Demo');
check('arcade.software /share/videos/ → Video Demo',
  classifyStatusTrackerLabel_('https://arcade.software/share/videos/xyz', ''), 'Video Demo');
check('/share/videos/ detected via creationLink fallback → Video Demo',
  classifyStatusTrackerLabel_('', 'https://interact.redhat.com/share/videos/xyz'), 'Video Demo');
check('plain Arcade share link → Interactive Demo',
  classifyStatusTrackerLabel_('https://interact.redhat.com/share/abc123', ''), 'Interactive Demo');
check('empty links default → Interactive Demo',
  classifyStatusTrackerLabel_('', ''), 'Interactive Demo');
check('YouTube wins over a video-demo-looking creation link',
  classifyStatusTrackerLabel_('https://www.youtube.com/watch?v=abc', 'https://interact.redhat.com/share/videos/xyz'), 'YouTube');

// === detectYouTubeFormat_ : options-object signature (regression fix) ===
console.log('\n=== detectYouTubeFormat_ (options-object signature) ===');
// Regression: the previous positional call passed liveBroadcastContent as the
// options object, so the function always returned 'Video'. With the corrected
// signature, a non-live video must still resolve to 'Video' via the proper field.
check("liveBroadcastContent 'none' + no live details → Video",
  detectYouTubeFormat_({ liveBroadcastContent: 'none', hasLiveStreamingDetails: false, title: 'Intro to OpenShift' }), 'Video');
check("liveBroadcastContent 'live' → Livestream",
  detectYouTubeFormat_({ liveBroadcastContent: 'live' }), 'Livestream');
check("liveBroadcastContent 'upcoming' → Livestream",
  detectYouTubeFormat_({ liveBroadcastContent: 'upcoming' }), 'Livestream');
check('hasLiveStreamingDetails true → Livestream',
  detectYouTubeFormat_({ liveBroadcastContent: 'none', hasLiveStreamingDetails: true }), 'Livestream');
check('/shorts/ URL → Short',
  detectYouTubeFormat_({ url: 'https://www.youtube.com/shorts/abc123' }), 'Short');
check('[live] title marker → Livestream',
  detectYouTubeFormat_({ title: '[LIVE] Red Hat Summit Keynote' }), 'Livestream');
check('ordinary title → Video',
  detectYouTubeFormat_({ title: 'How to configure a live migration' }), 'Video');
check('no opts → Video (safe default)',
  detectYouTubeFormat_(), 'Video');

console.log('\n=== TEST SUMMARY ===');
console.log('Total: ' + passed);
console.log('Passed: ' + passed);
console.log('Failed: 0');
console.log('\n✓ All content classification tests passed');
