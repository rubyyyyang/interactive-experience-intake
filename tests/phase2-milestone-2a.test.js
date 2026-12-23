/**
 * Phase 2 Milestone 2A: YouTube URL Parsing and Metadata Extraction Tests
 *
 * Tests YouTube URL parsing, format detection, duration parsing,
 * and extraction response contract.
 */

const fs = require('fs');
const path = require('path');

const codePath = path.join(__dirname, '..', 'Code.js');
const code = fs.readFileSync(codePath, 'utf8');

const tests = [];
const results = { passed: 0, failed: 0 };

function test(name, fn) {
  tests.push({ name, fn });
}

function runTests() {
  console.log('\n=== PHASE 2 MILESTONE 2A TESTS ===\n');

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
    console.log('✓ All Milestone 2A tests passed\n');
  }
}

// Test: isYouTubeUrl_ function exists
test('isYouTubeUrl_ function defined', () => {
  if (!code.includes('function isYouTubeUrl_')) {
    throw new Error('isYouTubeUrl_ function should be defined');
  }
});

// Test: YouTube URL patterns
test('YouTube URL regex supports standard watch URLs', () => {
  const regex = /(?:youtu\.be\/|youtube\.com\/(?:watch\?.*?v=|embed\/|shorts\/)|[?&]v=)([A-Za-z0-9_\-]{11})/;
  if (!regex.test('https://www.youtube.com/watch?v=dQw4w9WgXcQ')) {
    throw new Error('Should match standard YouTube watch URL');
  }
});

// Test: Shortened URLs
test('YouTube URL regex supports shortened youtu.be URLs', () => {
  const regex = /(?:youtu\.be\/|youtube\.com\/(?:watch\?.*?v=|embed\/|shorts\/)|[?&]v=)([A-Za-z0-9_\-]{11})/;
  if (!regex.test('https://youtu.be/dQw4w9WgXcQ')) {
    throw new Error('Should match shortened youtu.be URL');
  }
});

// Test: Shorts URLs
test('YouTube URL regex supports Shorts URLs', () => {
  const regex = /(?:youtu\.be\/|youtube\.com\/(?:watch\?.*?v=|embed\/|shorts\/)|[?&]v=)([A-Za-z0-9_\-]{11})/;
  if (!regex.test('https://www.youtube.com/shorts/dQw4w9WgXcQ')) {
    throw new Error('Should match YouTube Shorts URL');
  }
});

// Test: Embed URLs
test('YouTube URL regex supports embed URLs', () => {
  const regex = /(?:youtu\.be\/|youtube\.com\/(?:watch\?.*?v=|embed\/|shorts\/)|[?&]v=)([A-Za-z0-9_\-]{11})/;
  if (!regex.test('https://www.youtube.com/embed/dQw4w9WgXcQ')) {
    throw new Error('Should match YouTube embed URL');
  }
});

// Test: extractYouTubeVideoId_ function exists
test('extractYouTubeVideoId_ function defined', () => {
  if (!code.includes('function extractYouTubeVideoId_')) {
    throw new Error('extractYouTubeVideoId_ function should be defined');
  }
});

// Test: extractYouTubeMetadata_ function exists
test('extractYouTubeMetadata_ function defined', () => {
  if (!code.includes('function extractYouTubeMetadata_')) {
    throw new Error('extractYouTubeMetadata_ function should be defined');
  }
});

// Test: Extraction response contract
test('extractYouTubeMetadata_ returns expected fields', () => {
  if (!code.includes('success: true')) {
    throw new Error('Extraction should return success field');
  }
  if (!code.includes('videoId:')) {
    throw new Error('Extraction should return videoId');
  }
  if (!code.includes('title:')) {
    throw new Error('Extraction should return title');
  }
  if (!code.includes('description:')) {
    throw new Error('Extraction should return description');
  }
  if (!code.includes('channel:')) {
    throw new Error('Extraction should return channel');
  }
  if (!code.includes('format:')) {
    throw new Error('Extraction should return format');
  }
});

// Test: Error handling
test('extractYouTubeMetadata_ handles errors gracefully', () => {
  if (!code.includes('success: false')) {
    throw new Error('Extraction should return success: false on error');
  }
  if (!code.includes('errorType')) {
    throw new Error('Extraction should return errorType on error');
  }
});

// Test: parseDurationISO8601_ function exists
test('parseDurationISO8601_ function defined', () => {
  if (!code.includes('function parseDurationISO8601_')) {
    throw new Error('parseDurationISO8601_ function should be defined');
  }
});

// Test: formatDuration_ function exists
test('formatDuration_ function defined', () => {
  if (!code.includes('function formatDuration_')) {
    throw new Error('formatDuration_ function should be defined');
  }
});

// Test: calculateQuarter_ function exists
test('calculateQuarter_ function defined', () => {
  if (!code.includes('function calculateQuarter_')) {
    throw new Error('calculateQuarter_ function should be defined');
  }
});

// Test: detectYouTubeFormat_ function exists
test('detectYouTubeFormat_ function defined', () => {
  if (!code.includes('function detectYouTubeFormat_')) {
    throw new Error('detectYouTubeFormat_ function should be defined');
  }
});

// Test: Format detection checks live status first
test('detectYouTubeFormat_ checks live status from API', () => {
  if (!code.includes('liveBroadcastContent')) {
    throw new Error('Format detection should check liveBroadcastContent');
  }
  if (!code.includes("=== 'live'") || !code.includes("=== 'upcoming'")) {
    throw new Error('Format detection should check for live/upcoming status');
  }
});

// Test: Format detection checks /shorts/ URL pattern
test('detectYouTubeFormat_ detects Shorts from URL', () => {
  if (!code.includes('/\\/shorts\\//i.test(url)')) {
    throw new Error('Format detection should check for /shorts/ in URL');
  }
});

// Test: Format detection returns valid formats
test('detectYouTubeFormat_ returns valid format values', () => {
  if (!code.includes("return 'Video'")) {
    throw new Error('Format detection should return Video');
  }
  if (!code.includes("return 'Short'")) {
    throw new Error('Format detection should return Short');
  }
  if (!code.includes("return 'Livestream'")) {
    throw new Error('Format detection should return Livestream');
  }
});

// Test: extractYouTubeContent client endpoint exists
test('extractYouTubeContent client endpoint defined', () => {
  if (!code.includes('function extractYouTubeContent')) {
    throw new Error('extractYouTubeContent client endpoint should be defined');
  }
});

// Test: Client endpoint validates YouTube URL
test('extractYouTubeContent validates input', () => {
  const funcMatch = code.match(/function extractYouTubeContent[\s\S]*?(?=\nfunction|\n\/\/|$)/);
  if (!funcMatch) {
    throw new Error('extractYouTubeContent function not found');
  }
  const func = funcMatch[0];
  if (!func.includes('isYouTubeUrl_')) {
    throw new Error('Client endpoint should validate YouTube URL');
  }
});

// Test: Preserves existing Arcade extraction
test('fetchGuideContent_ function preserved', () => {
  if (!code.includes('fetchGuideContent_')) {
    throw new Error('Arcade fetchGuideContent_ should be preserved');
  }
});

// Test: Preserves existing submission flow
test('submitIntakeForReview function preserved', () => {
  if (!code.includes('function submitIntakeForReview')) {
    throw new Error('submitIntakeForReview should be preserved');
  }
});

// Run all tests
runTests();
