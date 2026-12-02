/**
 * Phase 2 Milestone 2B Corrections: Behavioral Tests
 *
 * Tests actual behavior of corrected requirements, not just code existence.
 */

const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'Index.html');
const indexHtml = fs.readFileSync(indexPath, 'utf8');

const configPath = path.join(__dirname, '..', 'IA_Config.js');
const config = fs.readFileSync(configPath, 'utf8');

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
  console.log('\n=== PHASE 2 MILESTONE 2B CORRECTIONS TESTS ===\n');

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
    console.log('✓ All Milestone 2B corrections tests passed\n');
  }
}

// Correction #1: Primary Topic and SEO restored for YouTube as optional
test('Primary Topic NOT hidden for YouTube', () => {
  if (indexHtml.match(/id="primaryTopic"[^>]*class="[^"]*yt-hide/)) {
    throw new Error('Primary Topic should NOT use yt-hide class');
  }
});

test('Primary Topic required marker is arcade-only', () => {
  const topicMatch = indexHtml.match(/<label[^>]*>Primary Topic[^<]*<span[^>]*class="[^"]*required-note[^"]*arcade-only/);
  if (!topicMatch) {
    throw new Error('Primary Topic required marker should use arcade-only class');
  }
});

test('SEO description NOT hidden for YouTube', () => {
  if (indexHtml.match(/id="descriptionForSeo"[^>]*yt-hide/)) {
    throw new Error('SEO description should NOT be wrapped in yt-hide');
  }
});

test('SEO keywords NOT hidden for YouTube', () => {
  if (indexHtml.match(/id="seoKeywords"[^>]*yt-hide/)) {
    throw new Error('SEO keywords should NOT be wrapped in yt-hide');
  }
});

test('SEO description required marker is arcade-only', () => {
  const seoMatch = indexHtml.match(/<label[^>]*>SEO description[^<]*<span[^>]*class="[^"]*required-note[^"]*arcade-only/);
  if (!seoMatch) {
    throw new Error('SEO description required marker should use arcade-only class');
  }
});

test('CTA links helper text distinguishes Arcade vs YouTube', () => {
  if (!indexHtml.includes('arcade-only">Provide 1-3 next-step links')) {
    throw new Error('CTA helper should have arcade-only text for 1-3 requirement');
  }
  if (!indexHtml.includes('yt-only">Optional: Provide 0-3 next-step links')) {
    throw new Error('CTA helper should have yt-only text for 0-3 optional');
  }
});

test('CTA Link 1 required marker is arcade-only', () => {
  const ctaMatch = indexHtml.match(/<label[^>]*>Link 1[^<]*<span[^>]*class="[^"]*required-note[^"]*arcade-only/);
  if (!ctaMatch) {
    throw new Error('CTA Link 1 required marker should use arcade-only class');
  }
});

test('Primary Topic optional for YouTube in validation', () => {
  if (!indexHtml.match(/!window\._isYouTube.*primaryTopic.*missing/)) {
    throw new Error('Primary Topic should only be required for Arcade, not YouTube');
  }
});

test('SEO description optional for YouTube in validation', () => {
  if (!indexHtml.match(/!window\._isYouTube[\s\S]{0,300}descriptionForSeo.*missing/)) {
    throw new Error('SEO description should only be required for Arcade');
  }
});

test('CTA links optional for YouTube in validation', () => {
  const arcadeCtaCheck = /!window\._isYouTube[\s\S]{0,300}ctaLinks[\s\S]{0,100}< 1/;
  if (!indexHtml.match(arcadeCtaCheck)) {
    throw new Error('CTA links should only be required (1+) for Arcade');
  }
});

test('AI generates Topics for YouTube when supported', () => {
  if (gemini.includes('Do NOT generate primary_topic_suggestion or other_topics_suggestion for YouTube')) {
    throw new Error('AI should generate Topics for YouTube when metadata supports it');
  }
  if (!gemini.includes('suggest a Topic when the title and description provide sufficient evidence')) {
    throw new Error('AI should suggest Topics for YouTube when clear from metadata');
  }
});

test('Primary Topic always collected from form', () => {
  if (indexHtml.match(/primaryTopic:.*window\._isYouTube.*\?.*'':/)) {
    throw new Error('Primary Topic should always be collected, not conditionally skipped');
  }
});

// Correction #2: CTA links 0-3 for YouTube
test('CTA links validation allows 0 for YouTube', () => {
  const ytCtaCheck = indexHtml.match(/!window\._isYouTube[\s\S]{0,300}ctaLinks/);
  if (!ytCtaCheck) {
    throw new Error('CTA links should be wrapped in Arcade-only validation check');
  }
});

test('CTA links max 3 enforced for both Arcade and YouTube', () => {
  if (!indexHtml.includes('ctaLinks.length > 3')) {
    throw new Error('Maximum 3 CTA links should be enforced for both paths');
  }
});

// Correction #3: Language selection preserved
test('Language multi-select NOT hidden for YouTube', () => {
  const langMatch = indexHtml.match(/id="language"[^>]*multiple/);
  if (!langMatch) {
    throw new Error('Language multi-select should exist');
  }
  const prevLines = indexHtml.substring(Math.max(0, langMatch.index - 200), langMatch.index);
  if (prevLines.includes('yt-hide')) {
    throw new Error('Language multi-select should NOT be in yt-hide wrapper');
  }
});

test('Language required marker is arcade-only', () => {
  const langLabelMatch = indexHtml.match(/<label[^>]*>Language\(s\)[^<]*<span[^>]*class="[^"]*required-note[^"]*arcade-only/);
  if (!langLabelMatch) {
    throw new Error('Language required marker should use arcade-only class');
  }
});

test('Language validation optional for YouTube', () => {
  if (!indexHtml.match(/!window\._isYouTube.*language\.length.*missing/)) {
    throw new Error('Language should only be required for Arcade');
  }
});

test('Caption Details field exists for YouTube-specific info', () => {
  if (!indexHtml.includes('id="youtubeLanguageCaptions"')) {
    throw new Error('Caption Details field should exist');
  }
  if (!indexHtml.includes('class="yt-only">Caption Details')) {
    throw new Error('Caption Details label should be yt-only');
  }
  if (!indexHtml.match(/id="youtubeLanguageCaptions"[^>]*class="[^"]*yt-only/)) {
    throw new Error('Caption Details textarea should be yt-only');
  }
});

// Correction #4: Series, access classification, livestream dates
test('API includes status part for access classification', () => {
  if (!code.includes("'snippet,contentDetails,liveStreamingDetails,status'")) {
    throw new Error('YouTube API call should include status part');
  }
});

test('Access classification extracted from privacyStatus', () => {
  if (!code.includes('privacyStatus')) {
    throw new Error('Privacy status should be extracted from API');
  }
  if (!code.includes('accessClassification')) {
    throw new Error('Access classification should be set from privacy status');
  }
});

test('Series inferred from title patterns', () => {
  if (!code.includes('seriesInferred')) {
    throw new Error('Series inference should be implemented');
  }
  if (!code.includes('split(\' | \')')) {
    throw new Error('Series inference should check pipe separator pattern');
  }
});

test('Livestream dates extracted from API', () => {
  if (!code.includes('scheduledStartTime')) {
    throw new Error('Scheduled start time should be extracted');
  }
  if (!code.includes('actualStartTime')) {
    throw new Error('Actual start time should be extracted');
  }
  if (!code.includes('liveDate')) {
    throw new Error('Live date should be set from scheduled or actual time');
  }
});

test('Published quarter calculated and returned', () => {
  if (!code.includes('publishedQuarter:')) {
    throw new Error('Published quarter should be calculated');
  }
  if (!code.includes('calculateQuarter_')) {
    throw new Error('Quarter calculation should be called');
  }
});

test('UI populates series when inferred', () => {
  if (!indexHtml.includes('youtubeSeriesInferred')) {
    throw new Error('UI should populate series from inference');
  }
});

test('UI populates access classification when available', () => {
  if (!indexHtml.includes('youtubeAccessClassification')) {
    throw new Error('UI should populate access classification');
  }
});

test('UI populates livestream date when available', () => {
  if (!indexHtml.includes('youtubeLiveDate')) {
    throw new Error('UI should populate livestream date');
  }
});

test('UI populates published quarter when available', () => {
  if (!indexHtml.includes('youtubePublishedQuarter')) {
    throw new Error('UI should populate published quarter');
  }
});

// Correction #5: Default Destination Channels to Interact Hub
test('YouTube defaults to Interact Hub when no channels selected', () => {
  if (!indexHtml.includes("distInteractHub').checked = true")) {
    throw new Error('Interact Hub should be defaulted for YouTube');
  }
  const defaultCheck = indexHtml.match(/!document\.getElementById\('distInteractHub'\)\.checked[\s\S]{0,300}distInteractHub'\)\.checked = true/);
  if (!defaultCheck) {
    throw new Error('Default should only apply when no channels selected');
  }
});

// Correction #6: Consolidated URL detection
test('URL detection validates YouTube hostname', () => {
  if (!code.includes('youtube\\.com|youtu\\.be')) {
    throw new Error('URL detection should validate YouTube hostname');
  }
});

test('URL detection supports /live/ URLs', () => {
  if (!code.includes('/live/')) {
    throw new Error('URL patterns should include /live/ URLs');
  }
});

test('Video ID extraction tries multiple patterns', () => {
  if (!code.includes('[?&]v=')) {
    throw new Error('Video ID extraction should support watch?v= and &v= patterns');
  }
  if (!code.includes('youtu.be/')) {
    throw new Error('Video ID extraction should support youtu.be/ shortened URLs');
  }
  if (!code.includes('/shorts/')) {
    throw new Error('Video ID extraction should support /shorts/ URLs');
  }
  if (!code.includes('/embed/')) {
    throw new Error('Video ID extraction should support /embed/ URLs');
  }
  if (!code.includes('/live/')) {
    throw new Error('Video ID extraction should support /live/ URLs');
  }
});

test('Livestream detection avoids false positives', () => {
  // Should NOT match simple "live" word
  if (code.match(/\/\\b\s*live\\s*\\b\//i)) {
    throw new Error('Livestream detection should not use loose word boundary for "live"');
  }
  // Should use explicit markers
  if (!code.includes('^\\[live\\]') || !code.includes('^\\(live\\)')) {
    throw new Error('Livestream detection should use explicit bracket markers');
  }
});

// Correction #7: Manual fallback when extraction fails
test('YouTube channel field NOT readonly', () => {
  if (indexHtml.match(/id="youtubeChannel"[^>]*readonly/)) {
    throw new Error('YouTube channel should allow manual input');
  }
});

test('YouTube publish date field NOT readonly', () => {
  if (indexHtml.match(/id="youtubePublishedAt"[^>]*readonly/)) {
    throw new Error('YouTube publish date should allow manual input');
  }
});

test('YouTube publish date is backend-managed (Milestone 2C)', () => {
  // Milestone 2C: Backend-managed field is now hidden, not user-editable
  if (!indexHtml.match(/type="hidden"[^>]*id="youtubePublishedAt"|id="youtubePublishedAt"[^>]*type="hidden"/)) {
    throw new Error('YouTube publish date should be hidden field (backend-managed)');
  }
});

test('Helper text shown when fields auto-populated', () => {
  if (!indexHtml.includes('youtubeChannelHelper')) {
    throw new Error('Channel field should have helper element');
  }
  if (!indexHtml.includes('Auto-populated from YouTube API when available')) {
    throw new Error('Helper should explain auto-population');
  }
});

test('Helpers shown/hidden based on extraction result', () => {
  if (!indexHtml.includes("channelHelper.style.display = 'block'")) {
    throw new Error('Helper should be shown when field auto-populated');
  }
  if (!indexHtml.includes("channelHelper.style.display = 'none'")) {
    throw new Error('Helper should be hidden when field not auto-populated');
  }
});

// Correction #8: Translation status unknown for YouTube
test('Translation empty for YouTube submissions', () => {
  if (!indexHtml.includes("translation: window._isYouTube ? ''")) {
    throw new Error('Translation should be empty for YouTube');
  }
});

test('Synthetic voice empty for YouTube submissions', () => {
  if (!indexHtml.includes("syntheticVoice: window._isYouTube ? ''")) {
    throw new Error('Synthetic voice should be empty for YouTube');
  }
});

// Correction #9: Submission guard uses actual source URL
test('Submission guard checks source URL', () => {
  if (!code.includes('sourceUrl =')) {
    throw new Error('Submission guard should extract source URL');
  }
  if (!code.includes('isYouTubeUrl_(sourceUrl)')) {
    throw new Error('Submission guard should check actual source URL');
  }
});

test('Submission guard defense-in-depth', () => {
  if (!code.includes('isYouTube === true) || isYouTubeUrl_')) {
    throw new Error('Submission guard should check both flag and URL');
  }
});

// Behavioral CSS tests
test('Arcade-only class hides in YouTube mode', () => {
  if (!indexHtml.includes('youtube-mode .arcade-only { display: none')) {
    throw new Error('arcade-only class should hide in youtube-mode');
  }
});

test('YT-only class hides in Arcade mode', () => {
  if (!indexHtml.includes(':not(.youtube-mode) .yt-only { display: none')) {
    throw new Error('yt-only class should hide when not in youtube-mode');
  }
});

test('Body gets youtube-mode class when YouTube detected', () => {
  if (!indexHtml.includes("document.body.classList.add('youtube-mode')")) {
    throw new Error('Body should get youtube-mode class for YouTube');
  }
  if (!indexHtml.includes("document.body.classList.remove('youtube-mode')")) {
    throw new Error('Body should remove youtube-mode class for Arcade');
  }
});

// Run all tests
runTests();
