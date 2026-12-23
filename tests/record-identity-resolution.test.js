/**
 * Record identity resolution tests (frontend lookup + pendingResponse association)
 *
 * Numbers are assigned per-sheet, so a YouTube_Responses record and a
 * Request_Master record can share the same Number. Lifecycle actions are
 * Request_Master-only, so every lifecycle lookup and the admin pending-response
 * association must identify the record by sourceRepository + Number — never by
 * Number alone — otherwise a same-Number collision selects the wrong record.
 *
 * These mirror the decision contracts of:
 *   - StatusTracker.html  findLifecycleSubmission_() / isRequestMasterSub_()
 *   - IA_StatusTracker.js  getAllSubmissions() pendingResponse association
 *
 * following the inline-behavioral pattern used by tests/record-identity-guard.test.js.
 * Each collision case is exercised in BOTH record orderings so the result cannot
 * depend on which sheet happened to be read first.
 */

const assert = require('assert');

console.log('Running record identity resolution tests...\n');

const REQUEST_MASTER_SOURCE = 'Request_Master';

// Mirror of isRequestMasterSub_() in StatusTracker.html.
function isRequestMasterSub(s) {
  return (s.sourceRepository || REQUEST_MASTER_SOURCE) === REQUEST_MASTER_SOURCE;
}

// Mirror of findLifecycleSubmission_() in StatusTracker.html.
function findLifecycleSubmission(allSubmissions, num) {
  return allSubmissions.find(function (s) {
    return String(s.requestNumber) === String(num) && isRequestMasterSub(s);
  });
}

// Mirror of the pendingResponse association loop in getAllSubmissions().
// Mutates and returns the submissions array (as the backend does).
function associatePending(submissions, pendingByNumber) {
  for (let s = 0; s < submissions.length; s++) {
    if ((submissions[s].sourceRepository || REQUEST_MASTER_SOURCE) !== REQUEST_MASTER_SOURCE) continue;
    const num = submissions[s].requestNumber;
    if (num && pendingByNumber[num]) {
      submissions[s].pendingResponse = pendingByNumber[num];
    }
  }
  return submissions;
}

let passed = 0;
function ok(label, cond) {
  assert.ok(cond, label);
  console.log('✓ ' + label);
  passed++;
}

// Colliding records: identical Number ('42'), both with MISSING Global IDs.
function rmSub() {
  return { requestNumber: '42', sourceRepository: 'Request_Master', globalId: '', title: 'Master demo' };
}
function ytSub() {
  return { requestNumber: '42', sourceRepository: 'YouTube_Responses', globalId: '', title: 'YouTube video' };
}

// --- Frontend lifecycle lookup: resolves to Request_Master regardless of ordering ---
(function () {
  const ytFirst = [ytSub(), rmSub()];
  const resolvedA = findLifecycleSubmission(ytFirst, '42');
  ok('lookup resolves to Request_Master when YouTube row is first (missing Global IDs)',
    resolvedA && resolvedA.sourceRepository === 'Request_Master');

  const rmFirst = [rmSub(), ytSub()];
  const resolvedB = findLifecycleSubmission(rmFirst, '42');
  ok('lookup resolves to Request_Master when Request_Master row is first (missing Global IDs)',
    resolvedB && resolvedB.sourceRepository === 'Request_Master');
})();

// --- Frontend lookup never returns a YouTube-only record ---
(function () {
  const ytOnly = [ytSub()];
  ok('lookup returns nothing when only a colliding YouTube record exists',
    findLifecycleSubmission(ytOnly, '42') === undefined);
})();

// --- Backward-compatible: legacy submission without sourceRepository is Request_Master ---
(function () {
  const legacy = [{ requestNumber: '42', globalId: '', title: 'Legacy' }];
  const resolved = findLifecycleSubmission(legacy, '42');
  ok('legacy submission without sourceRepository resolves (treated as Request_Master)',
    resolved && resolved.title === 'Legacy');
  ok('isRequestMasterSub treats missing sourceRepository as Request_Master',
    isRequestMasterSub({ requestNumber: '42' }) === true);
  ok('isRequestMasterSub rejects YouTube_Responses',
    isRequestMasterSub({ sourceRepository: 'YouTube_Responses' }) === false);
})();

// --- pendingResponse association: only the Request_Master record gets the queue entry ---
(function () {
  const entry = { number: '42', queueRowIndex: 7, approval: '' };
  const pendingByNumber = { '42': entry };

  const ytFirst = [ytSub(), rmSub()];
  associatePending(ytFirst, pendingByNumber);
  const ytA = ytFirst[0], rmA = ytFirst[1];
  ok('pendingResponse attaches to Request_Master record (YouTube first)',
    rmA.pendingResponse === entry);
  ok('pendingResponse does NOT attach to colliding YouTube record (YouTube first)',
    ytA.pendingResponse === undefined);

  const rmFirst = [rmSub(), ytSub()];
  associatePending(rmFirst, pendingByNumber);
  const rmB = rmFirst[0], ytB = rmFirst[1];
  ok('pendingResponse attaches to Request_Master record (Request_Master first)',
    rmB.pendingResponse === entry);
  ok('pendingResponse does NOT attach to colliding YouTube record (Request_Master first)',
    ytB.pendingResponse === undefined);
})();

// --- Post-submission UI update: findIndex matches the Request_Master row only ---
(function () {
  // Mirror of the fast-path findIndex in submitLifecycleResponse's success handler.
  function findIndexRequestMaster(allSubmissions, number) {
    return allSubmissions.findIndex(function (s) {
      return String(s.requestNumber) === String(number) && isRequestMasterSub(s);
    });
  }
  const ytFirst = [ytSub(), rmSub()];
  ok('post-submission update targets the Request_Master index (YouTube first)',
    ytFirst[findIndexRequestMaster(ytFirst, '42')].sourceRepository === 'Request_Master');
  const rmFirst = [rmSub(), ytSub()];
  ok('post-submission update targets the Request_Master index (Request_Master first)',
    rmFirst[findIndexRequestMaster(rmFirst, '42')].sourceRepository === 'Request_Master');
})();

console.log('\n=== TEST SUMMARY ===');
console.log('Total: ' + passed);
console.log('Passed: ' + passed);
console.log('Failed: 0');
console.log('\n✓ All record identity resolution tests passed');
