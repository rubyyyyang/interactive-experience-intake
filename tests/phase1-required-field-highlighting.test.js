/**
 * Phase 1: Required Field Highlighting Test
 *
 * Verifies that required fields show subtle pale-yellow background when empty,
 * and background is removed when field is populated.
 */

const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'Index.html');
const html = fs.readFileSync(indexPath, 'utf8');

const tests = [];
const results = { passed: 0, failed: 0 };

function test(name, fn) {
  tests.push({ name, fn });
}

function runTests() {
  console.log('\n=== PHASE 1 REQUIRED FIELD HIGHLIGHTING TESTS ===\n');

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
    console.log('✓ All required field highlighting tests passed\n');
  }
}

// Test: needs-input CSS class exists with pale-yellow background
test('needs-input class has subtle pale-yellow background', () => {
  if (!html.includes('.needs-input { background: #fefce8 !important; }')) {
    throw new Error('needs-input class should have pale-yellow background #fefce8');
  }
});

// Test: highlightEmptyRequired function restores logic
test('highlightEmptyRequired function adds needs-input to empty fields', () => {
  if (!html.includes('function highlightEmptyRequired')) {
    throw new Error('highlightEmptyRequired function should exist');
  }
  if (!html.includes("el.classList.add('needs-input')")) {
    throw new Error('highlightEmptyRequired should add needs-input class');
  }
  if (!html.includes("el.classList.remove('needs-input')")) {
    throw new Error('highlightEmptyRequired should remove needs-input class when populated');
  }
});

// Test: attachRequiredFieldListeners function restores logic
test('attachRequiredFieldListeners attaches input/change listeners', () => {
  if (!html.includes('function attachRequiredFieldListeners')) {
    throw new Error('attachRequiredFieldListeners function should exist');
  }
  if (!html.includes("el.addEventListener('input'")) {
    throw new Error('attachRequiredFieldListeners should attach input listener');
  }
  if (!html.includes("el.addEventListener('change'")) {
    throw new Error('attachRequiredFieldListeners should attach change listener');
  }
});

// Test: Empty field gets needs-input class
test('Empty required fields get needs-input class', () => {
  const hasEmptyCheck = html.includes("!el.value || el.value.trim() === ''");
  if (!hasEmptyCheck) {
    throw new Error('Should check if field value is empty or whitespace');
  }
});

// Test: Populated field removes needs-input class
test('Populated fields remove needs-input class', () => {
  const hasPopulatedCheck = html.includes("el.value && el.value.trim() !== ''");
  if (!hasPopulatedCheck) {
    throw new Error('Should check if field value is populated');
  }
});

// Test: updateDistChannelHighlight restores logic
test('updateDistChannelHighlight toggles needs-input on distribution group', () => {
  if (!html.includes('function updateDistChannelHighlight')) {
    throw new Error('updateDistChannelHighlight function should exist');
  }
  if (!html.includes("group.classList.add('needs-input')")) {
    throw new Error('updateDistChannelHighlight should add needs-input when no channels selected');
  }
  if (!html.includes("group.classList.remove('needs-input')")) {
    throw new Error('updateDistChannelHighlight should remove needs-input when channel selected');
  }
});

// Test: CREATOR_REQUIRED_FIELDS constant exists
test('CREATOR_REQUIRED_FIELDS constant exists', () => {
  if (!html.includes('const CREATOR_REQUIRED_FIELDS')) {
    throw new Error('CREATOR_REQUIRED_FIELDS constant should exist');
  }
  if (!html.includes("'email'") || !html.includes("'creatorName'")) {
    throw new Error('CREATOR_REQUIRED_FIELDS should include email and creatorName');
  }
});

// Test: Confidence borders still work (amber for medium/low)
test('Confidence borders preserved (amber for medium/low)', () => {
  if (!html.includes('.confidence-medium { border-left: 3px solid #f59e0b')) {
    throw new Error('Medium confidence amber border should be preserved');
  }
  if (!html.includes('.confidence-low { border-left: 3px solid #f59e0b')) {
    throw new Error('Low confidence amber border should be preserved');
  }
});

// Test: No persistent green borders for high confidence
test('No persistent green borders for high confidence', () => {
  if (html.includes('.confidence-high { border-left: 4px solid #16a34a')) {
    throw new Error('High confidence green border should NOT be present');
  }
});

// Test: Validation error styling preserved
test('Validation error styling preserved', () => {
  if (!html.includes('.error')) {
    throw new Error('Error class should exist');
  }
  if (!html.includes('color: #c5221f')) {
    throw new Error('Error class should use red color');
  }
});

// Test: Success styling preserved
test('Success styling preserved', () => {
  if (!html.includes('.success')) {
    throw new Error('Success class should exist');
  }
  if (!html.includes('color: #137333')) {
    throw new Error('Success class should use green color');
  }
});

// Test: Autofill uses neutral background
test('Autofill states use neutral white background', () => {
  if (!html.includes('input:-webkit-autofill')) {
    throw new Error('Autofill styling should be defined');
  }
  if (!html.includes('-webkit-box-shadow: 0 0 0 1000px #fff inset')) {
    throw new Error('Autofill should force white background');
  }
});

// Test: Populated fields without needs-input use neutral background
test('Populated fields use neutral background', () => {
  if (!html.includes('input:not(:placeholder-shown):not(.needs-input)')) {
    throw new Error('Populated input selector should exist');
  }
  if (!html.includes('textarea:not(:placeholder-shown):not(.needs-input)')) {
    throw new Error('Populated textarea selector should exist');
  }
});

// Test: Pilot mode warning preserved
test('Pilot mode warning preserved', () => {
  if (!html.includes('Pilot mode')) {
    throw new Error('Pilot mode warning should be present');
  }
  if (!html.includes('border-left:4px solid #b45309; background:#fff7ed')) {
    throw new Error('Pilot mode warning should have amber styling');
  }
});

// Run all tests
runTests();
