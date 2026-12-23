/**
 * Record identity guard tests
 *
 * Numbers are assigned per-sheet, so a YouTube_Responses record and a
 * Request_Master record can share the same Number. The Status Tracker response
 * workflow is Request_Master-only. When the client sends the record's Global ID,
 * submitCreatorResponse() verifies it matches the resolved Master row before
 * writing, failing closed on a cross-record/cross-repository collision.
 *
 * This mirrors the guard's decision contract (see IA_StatusTracker.js
 * "RECORD IDENTITY GUARD"), following the inline-behavioral pattern used by
 * tests/retirement-guard.test.js.
 */

const assert = require('assert');

console.log('Running record identity guard tests...\n');

// Mirror of the guard condition in submitCreatorResponse().
// Returns an error object when the write must be blocked, else null (proceed).
function identityGuard(payload, masterGlobalIdIdx, targetRowData) {
  if (payload.globalId && masterGlobalIdIdx !== -1) {
    const masterGlobalId = String(targetRowData[masterGlobalIdIdx] || '').trim();
    if (masterGlobalId && masterGlobalId !== String(payload.globalId).trim()) {
      return {
        success: false,
        error: 'Record identity mismatch for #' + payload.number + '. Please refresh and try again.'
      };
    }
  }
  return null;
}

// Mirror of the SOURCE REPOSITORY GUARD in submitCreatorResponse(). This runs
// BEFORE any Request_Master row is resolved. It rejects actions the client
// reports as originating from a non-Request_Master repository (e.g.
// YouTube_Responses), which is what prevents a same-Number collision from
// targeting the wrong record even when Global ID is absent. Returns an error
// object when the action must be blocked, else null (proceed).
function sourceGuard(payload) {
  if (payload.sourceRepository && String(payload.sourceRepository).trim() !== 'Request_Master') {
    return {
      success: false,
      error: 'Lifecycle actions are not available for ' + String(payload.sourceRepository).trim() + ' records.'
    };
  }
  return null;
}

let passed = 0;
function ok(label, cond) {
  assert.ok(cond, label);
  console.log('✓ ' + label);
  passed++;
}

const GID_IDX = 3;

// Blocks on mismatch (collision): client holds a different record's Global ID
const mismatch = identityGuard(
  { number: '42', globalId: 'ARC-0001' }, GID_IDX, ['42', 'x', 'y', 'YT-0009']);
ok('blocks write when Global IDs differ (Number collision)', mismatch && mismatch.success === false);
ok('mismatch error is creator-safe and actionable', mismatch.error.indexOf('refresh') !== -1);

// Proceeds on match
ok('proceeds when Global IDs match',
  identityGuard({ number: '42', globalId: 'ARC-0001' }, GID_IDX, ['42', 'x', 'y', 'ARC-0001']) === null);

// Backward-compatible: payload has no Global ID (legacy client)
ok('proceeds when payload has no Global ID (legacy client)',
  identityGuard({ number: '42', globalId: '' }, GID_IDX, ['42', 'x', 'y', 'ARC-0001']) === null);

// Backward-compatible: Master has no Global ID column
ok('proceeds when Master lacks a Global ID column',
  identityGuard({ number: '42', globalId: 'ARC-0001' }, -1, ['42', 'x', 'y']) === null);

// Backward-compatible: Master row has blank Global ID (legacy row)
ok('proceeds when Master row Global ID is blank (legacy row)',
  identityGuard({ number: '42', globalId: 'ARC-0001' }, GID_IDX, ['42', 'x', 'y', '']) === null);

// Whitespace tolerance on both sides
ok('matches despite surrounding whitespace',
  identityGuard({ number: '42', globalId: '  ARC-0001 ' }, GID_IDX, ['42', 'x', 'y', 'ARC-0001 ']) === null);

// --- Source repository guard: the same-Number collision with a missing Global ID ---
// This is the case the identity guard alone cannot catch: the client has no
// Global ID to compare, and the Number (42) exists in BOTH sheets. The source
// guard rejects the YouTube-originated action before any Request_Master row is
// resolved, so it cannot target the colliding Request_Master #42.
const ytCollision = sourceGuard({ number: '42', sourceRepository: 'YouTube_Responses', globalId: '' });
ok('blocks YouTube-originated action on same-Number collision with missing Global ID',
  ytCollision && ytCollision.success === false);
ok('source guard would fire even though the identity guard passes (no Global ID to compare)',
  ytCollision && identityGuard({ number: '42', globalId: '' }, GID_IDX, ['42', 'x', 'y', 'ARC-0001']) === null);
ok('source-guard error names the offending repository',
  ytCollision.error.indexOf('YouTube_Responses') !== -1);

// Request_Master-originated actions proceed past the source guard
ok('proceeds for Request_Master-originated actions',
  sourceGuard({ number: '42', sourceRepository: 'Request_Master', globalId: '' }) === null);

// Backward-compatible: legacy client sends no sourceRepository → source guard is a no-op,
// downstream Global ID / recommendation guards still apply
ok('proceeds when payload has no sourceRepository (legacy client)',
  sourceGuard({ number: '42', globalId: 'ARC-0001' }) === null);

// Whitespace tolerance on the repository marker
ok('blocks when sourceRepository has surrounding whitespace',
  sourceGuard({ number: '42', sourceRepository: '  YouTube_Responses ', globalId: '' }) !== null);

console.log('\n=== TEST SUMMARY ===');
console.log('Total: ' + passed);
console.log('Passed: ' + passed);
console.log('Failed: 0');
console.log('\n✓ All record identity guard tests passed');
