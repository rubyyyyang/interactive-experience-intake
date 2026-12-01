/**
 * Phase 1: UI Visual Refinement - Minor Corrections Test
 *
 * Verifies two specific corrections:
 * 1. Clear buttons use neutral secondary styling (not purple)
 * 2. AI suggestions summary shows "X fields to review" (not "X medium confidence")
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
  console.log('\n=== PHASE 1 UI CORRECTIONS TESTS ===\n');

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
    console.log('✓ All Phase 1 UI correction tests passed\n');
  }
}

// Test: Secondary buttons excluded from primary purple styling
test('Secondary buttons excluded from primary button purple style', () => {
  if (!html.includes(':not(.secondary)')) {
    throw new Error('Primary button selector should exclude .secondary class');
  }

  // Check that primary buttons exclude secondary in both base and hover states
  const primaryButtonRegex = /button:not\(\.navButton\):not\(\.mobileMenuToggle\):not\(\.navDropdownButton\):not\(\.secondary\)/;
  const matches = html.match(new RegExp(primaryButtonRegex, 'g'));

  if (!matches || matches.length < 2) {
    throw new Error('Both base and hover button styles should exclude .secondary');
  }
});

// Test: Secondary button styling is complete
test('Secondary button styling includes all necessary properties', () => {
  const secondaryButtonMatch = html.match(/button\.secondary\s*{([^}]+)}/);
  if (!secondaryButtonMatch) {
    throw new Error('button.secondary CSS rule not found');
  }

  const css = secondaryButtonMatch[1];

  if (!css.includes('background: #fff')) {
    throw new Error('Secondary buttons should have white background');
  }
  if (!css.includes('border: 1px solid #dadce0')) {
    throw new Error('Secondary buttons should have gray border');
  }
  if (!css.includes('margin-top:')) {
    throw new Error('Secondary buttons should have margin-top');
  }
  if (!css.includes('padding:')) {
    throw new Error('Secondary buttons should have padding');
  }
});

// Test: Clear buttons have secondary class
test('Clear buttons have secondary class in HTML', () => {
  const clearButtons = html.match(/class="secondary"[^>]*>Clear/g);
  if (!clearButtons || clearButtons.length < 2) {
    throw new Error('Clear buttons should have class="secondary"');
  }
});

// Test: AI suggestions summary shows "fields to review"
test('AI suggestions summary uses "fields to review" instead of "medium confidence"', () => {
  if (html.includes("' medium confidence</span>'")) {
    throw new Error('AI summary should not show "medium confidence" label');
  }
  if (html.includes("' low confidence</span>'")) {
    throw new Error('AI summary should not show "low confidence" label');
  }
  if (!html.includes("'fields to review'")) {
    throw new Error('AI summary should show "fields to review"');
  }
});

// Test: Singular "field to review" for count of 1
test('AI suggestions summary uses singular "field to review" for count of 1', () => {
  if (!html.includes("'field to review'")) {
    throw new Error('AI summary should use singular "field to review" for count of 1');
  }
  if (!html.includes("'fields to review'")) {
    throw new Error('AI summary should use plural "fields to review" for count > 1');
  }
});

// Test: Confidence data still tracked
test('Underlying confidence data tracking preserved', () => {
  if (!html.includes('const counts = { high: 0, medium: 0, low: 0 }')) {
    throw new Error('Confidence counts tracking should be preserved');
  }
  if (!html.includes('counts.medium + counts.low')) {
    throw new Error('Medium and low counts should still be calculated');
  }
});

// Test: Detailed confidence still available
test('Detailed confidence explanation preserved', () => {
  if (!html.includes('function markFieldConfidence')) {
    throw new Error('Field confidence marking should be preserved');
  }
  if (!html.includes('.confidence-medium') || !html.includes('.confidence-low')) {
    throw new Error('Confidence classes should still be applied');
  }
});

// Test: Primary buttons still purple
test('Primary buttons still use purple accent', () => {
  if (!html.includes('background: #6d28d9')) {
    throw new Error('Primary buttons should still use purple #6d28d9');
  }
});

// Run all tests
runTests();
