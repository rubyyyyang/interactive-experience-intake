/**
 * Phase 1: UI Visual Refinement Verification
 *
 * Verifies that visual refinements preserve functionality:
 * - Confidence indicators still work (medium/low amber)
 * - Needs mapping conditional visibility
 * - Journey Stage selection
 * - CTA validation
 * - Purple accent consistency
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
  console.log('\n=== PHASE 1 UI VISUAL REFINEMENT TESTS ===\n');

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
    console.log('✓ All Phase 1 UI visual refinement tests passed\n');
  }
}

// Test: Green high-confidence borders removed
test('High-confidence green borders removed', () => {
  if (html.includes('.confidence-high { border-left: 4px solid #16a34a')) {
    throw new Error('High-confidence green border still present - should be removed');
  }
  if (html.includes('confidence-high')) {
    // Class name still referenced in JS (clearing, etc.) - this is OK
    // But CSS rule should not exist
    const cssMatch = html.match(/\.confidence-high\s*{[^}]*border[^}]*}/);
    if (cssMatch) {
      throw new Error('confidence-high CSS rule found - should have no visual treatment');
    }
  }
});

// Test: Medium/low confidence use amber
test('Medium and low confidence use amber indicator', () => {
  if (!html.includes('.confidence-medium { border-left: 3px solid #f59e0b')) {
    throw new Error('Medium confidence should use amber #f59e0b');
  }
  if (!html.includes('.confidence-low { border-left: 3px solid #f59e0b')) {
    throw new Error('Low confidence should use amber #f59e0b');
  }
});

// Test: needs-input yellow background removed
test('needs-input class used for required field highlighting', () => {
  if (!html.includes('.needs-input { background: #fefce8')) {
    throw new Error('needs-input yellow background should be defined for required fields');
  }
  // Verify it's auto-removed when populated via event listeners
  if (!html.includes("classList.remove('needs-input')")) {
    throw new Error('needs-input should be auto-removed when field is populated');
  }
});

// Test: Review banner uses neutral background
test('Review banner good state uses neutral background', () => {
  if (html.includes('.review-banner-good { background: #f0fdf4')) {
    throw new Error('Review banner should use neutral background, not green');
  }
  if (!html.includes('.review-banner-good { background: #f8f9fa')) {
    throw new Error('Review banner should use neutral #f8f9fa background');
  }
});

// Test: AI-generated draft notice uses neutral background
test('AI-generated draft notice uses neutral background', () => {
  if (html.includes('background:#e8f0fe')) {
    throw new Error('AI draft notice should not use blue background');
  }
  if (!html.includes('background:#f8f9fa; border:1px solid #dadce0')) {
    throw new Error('AI draft notice should use neutral background');
  }
});

// Test: "AI suggestions to review" label
test('Confidence summary renamed to "AI suggestions to review"', () => {
  if (!html.includes('AI suggestions to review:')) {
    throw new Error('Confidence summary should be renamed to "AI suggestions to review"');
  }
  if (html.includes('Draft confidence:')) {
    throw new Error('Old "Draft confidence" label should be replaced');
  }
});

// Test: Purple accent for primary buttons
test('Primary buttons use purple accent', () => {
  if (!html.includes('background: #6d28d9')) {
    throw new Error('Primary buttons should use purple #6d28d9');
  }
  if (!html.includes('background: #5b21b6')) {
    throw new Error('Primary button hover should use darker purple #5b21b6');
  }
});

// Test: Secondary buttons are neutral
test('Secondary buttons are neutral', () => {
  if (!html.includes('button.secondary')) {
    throw new Error('Secondary button class should exist');
  }
  if (!html.includes("background: #fff")) {
    throw new Error('Secondary buttons should have white background');
  }
});

// Test: Checkbox accent color
test('Checkboxes use purple accent', () => {
  if (!html.includes('accent-color: #6d28d9')) {
    throw new Error('Checkboxes should use purple accent-color');
  }
});

// Test: Focus styles use purple
test('Focus styles use purple accent', () => {
  if (!html.includes('border-color: #6d28d9')) {
    throw new Error('Focus border should use purple');
  }
  if (!html.includes('rgba(109, 40, 217, 0.1)')) {
    throw new Error('Focus shadow should use purple with transparency');
  }
});

// Test: Links use purple
test('Links use purple accent', () => {
  if (html.includes('style="color:#b45309;"')) {
    throw new Error('Links should not use amber color');
  }
  if (!html.includes('style="color:#6d28d9;">Submit via Google Form')) {
    throw new Error('Google Form link should use purple');
  }
});

// Test: Journey Stage helper text updated
test('Journey Stage helper text is clear', () => {
  if (html.includes('Discover = intro/awareness')) {
    throw new Error('Old Journey Stage helper text should be replaced');
  }
  if (!html.includes('Discover: product intros and feature highlights')) {
    throw new Error('Journey Stage helper should be more descriptive');
  }
});

// Test: Confidence details text updated
test('Confidence details text simplified', () => {
  if (html.includes('How AI generated this draft')) {
    throw new Error('Old confidence details text should be simplified');
  }
  if (!html.includes('· Details ›')) {
    throw new Error('Confidence details should use simplified "Details" label');
  }
});

// Test: Journey Stage field still exists
test('Journey Stage field preserved', () => {
  if (!html.includes('<select id="journeyStage"></select>')) {
    throw new Error('Journey Stage field should be preserved');
  }
  if (!html.includes('Journey stage <span class="required-note">*</span>')) {
    throw new Error('Journey Stage label should be preserved');
  }
});

// Test: Taxonomy Mapping Notes field preserved
test('Taxonomy Mapping Notes field preserved', () => {
  if (!html.includes('id="taxonomyMappingNotes"')) {
    throw new Error('Taxonomy Mapping Notes field should be preserved');
  }
  if (!html.includes('id="taxonomyMappingNoteRow"')) {
    throw new Error('Taxonomy Mapping Notes row should be preserved');
  }
});

// Test: Confidence class application still exists
test('Confidence class application logic preserved', () => {
  if (!html.includes('function markFieldConfidence')) {
    throw new Error('markFieldConfidence function should be preserved');
  }
  if (!html.includes("el.classList.add('confidence-' + level)")) {
    throw new Error('Confidence class application should be preserved');
  }
});

// Test: Clear confidence function preserved
test('Clear confidence function preserved', () => {
  if (!html.includes('function clearConfidenceMarks')) {
    throw new Error('clearConfidenceMarks function should be preserved');
  }
  if (!html.includes(".querySelectorAll('.confidence-high, .confidence-medium, .confidence-low')")) {
    throw new Error('Confidence clearing should handle all levels');
  }
});

// Test: Review banner function preserved
test('Review banner function preserved', () => {
  if (!html.includes('function showReviewBanner')) {
    throw new Error('showReviewBanner function should be preserved');
  }
  if (!html.includes('fieldConfidence')) {
    throw new Error('Field confidence tracking should be preserved');
  }
});

// Test: Extract, Generate, Submit buttons preserved
test('Primary workflow buttons preserved', () => {
  if (!html.includes('id="extractButton"')) {
    throw new Error('Extract Content button should be preserved');
  }
  if (!html.includes('id="generateButton"')) {
    throw new Error('Generate Draft button should be preserved');
  }
  if (!html.includes('id="submitButton"')) {
    throw new Error('Submit for Review button should be preserved');
  }
});

// Run all tests
runTests();
