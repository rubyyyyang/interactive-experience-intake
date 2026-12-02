/**
 * Phase 2 Milestone 2C: VM Execution Tests
 *
 * Execution-based integration tests with mocked Apps Script services.
 * Tests actual function execution and asserts real results.
 */

const vm = require('vm');
const fs = require('fs');
const path = require('path');

// Mock Apps Script global services
const mockSpreadsheet = {
  data: [],
  headers: [
    'Number', 'Status', 'Video Title', 'YouTube URL', 'Content Type', 'Origin Type', 'Global ID',
    'Publish states', 'Status Published Timestamp', 'Status Retired Timestamp',
    'Creator Submission Email Sent?', 'Creator Retired Email Sent?', 'Creator Submitted Timestamp',
    'Primary Product', 'Destination Channels', 'Marketing Program', 'TDP', 'Sales Tactic',
    'Verticals', 'Event', 'Relevant Links / CTAs', 'Quarter', 'Creator Name', 'Creator Email',
    'Creator Team', 'Demo Description', 'Duration', 'YouTube Video ID', 'YouTube Channel', 'Note',
    'Source Platform', 'Video Format', 'Product', 'Language', 'YouTube Series',
    'Access Classification', 'SEOWords', 'Description for SEO', 'Journey Stage', 'Primary Topic',
    'Topic', 'Source Published Date', 'YouTube Channel ID', 'YouTube Playlist ID',
    'Livestream Event', 'Livestream Speakers', 'Livestream Date', 'Live Status',
    'Source Metadata Checked Timestamp', 'YouTube Captions Note', 'Translation Used?',
    'Taxonomy Mapping Notes'
  ],
  appendRow: function(row) {
    this.data.push(row);
  },
  getLastRow: function() {
    return this.data.length + 1; // +1 for header
  },
  getLastColumn: function() {
    return this.headers.length;
  },
  getRange: function(row, col, numRows, numCols) {
    if (row === 1 && numRows === 1) {
      // Header row
      return {
        getValues: () => [this.headers]
      };
    }
    // Data rows
    const values = this.data.slice(row - 2, row - 2 + numRows).map(r => [r[col - 1]]);
    return { getValues: () => values };
  },
  getSheetByName: function(name) {
    if (name === 'YouTube_Responses') return this;
    return null;
  }
};

const mockLock = {
  acquired: false,
  waitLock: function(timeout) {
    if (this.acquired) throw new Error('Lock already held');
    this.acquired = true;
  },
  releaseLock: function() {
    this.acquired = false;
  }
};

const mockYouTubeAPI = {
  'dQw4w9WgXcQ': {
    snippet: {
      title: 'Test Video Title',
      description: 'Test description',
      channelTitle: 'Test Channel',
      channelId: 'UC1234567890',
      publishedAt: '2026-11-15T14:30:00Z',
      defaultLanguage: 'en',
      liveBroadcastContent: 'none'
    },
    contentDetails: {
      duration: 'PT5M42S'
    },
    status: {
      privacyStatus: 'public'
    },
    liveStreamingDetails: null
  }
};

// Mock Apps Script globals
const mockGlobals = {
  SpreadsheetApp: {
    openById: () => mockSpreadsheet
  },
  PropertiesService: {
    getScriptProperties: () => ({
      getProperty: (key) => {
        if (key === 'MASTER_SPREADSHEET_ID') return 'mock-spreadsheet-id';
        if (key === 'WORKFLOW_WEBHOOK_URL') return 'https://mock-webhook';
        if (key === 'AI_WORKFLOW_SECRET') return 'mock-secret';
        return null;
      }
    })
  },
  LockService: {
    getScriptLock: () => mockLock
  },
  Utilities: {
    getUuid: () => 'mock-uuid-12345'
  },
  YouTube: {
    Videos: {
      list: (parts, params) => {
        const video = mockYouTubeAPI[params.id];
        if (!video) return { items: [] };
        return { items: [video] };
      }
    }
  },
  UrlFetchApp: {
    fetch: (url, options) => ({
      getContentText: () => JSON.stringify({ status: 'ok' })
    })
  },
  ScriptApp: {
    getOAuthToken: () => 'mock-oauth-token'
  },
  Logger: {
    log: () => {}
  },
  YOUTUBE_RESPONSES_SHEET: 'YouTube_Responses'
};

// Load source files
const codePath = path.join(__dirname, '..', 'Code.js');
const codeSource = fs.readFileSync(codePath, 'utf8');

const configPath = path.join(__dirname, '..', 'IA_Config.js');
const configSource = fs.readFileSync(configPath, 'utf8');

// Extract functions we need
const extractFunction = (source, functionName) => {
  const match = source.match(new RegExp(`function ${functionName}_?\\([^)]*\\)[\\s\\S]*?(?=\\nfunction |\\n\\/\\*|$)`));
  return match ? match[0] : null;
};

console.log('\n=== PHASE 2 MILESTONE 2C VM EXECUTION TESTS ===\n');

let passed = 0;
let failed = 0;

// Test 1: Successful submission with public video
console.log('Test 1: Successful submission with public video');
try {
  mockSpreadsheet.data = [];
  mockLock.acquired = false;

  const context = { ...mockGlobals };
  const script = `
    ${configSource}
    ${extractFunction(codeSource, 'getTargetSpreadsheet')}
    ${extractFunction(codeSource, 'stripFormulaPrefix')}
    ${extractFunction(codeSource, 'extractYouTubeVideoId')}
    ${extractFunction(codeSource, 'ytParseDuration')}
    ${extractFunction(codeSource, 'ytFormatDuration')}
    ${extractFunction(codeSource, 'ytGetQuarter')}
    ${extractFunction(codeSource, 'detectYouTubeFormat')}
    ${extractFunction(codeSource, 'normalizeYouTubeLanguageCode')}
    ${extractFunction(codeSource, 'validateYouTubeSubmission')}
    ${extractFunction(codeSource, 'fetchYouTubeSourceMetadata')}
    ${extractFunction(codeSource, 'verifyYouTubeSourceEligibility')}
    ${extractFunction(codeSource, 'notifyYouTubeViaWebhook')}
    ${extractFunction(codeSource, 'submitYouTubeToResponses')}

    submitYouTubeToResponses_({
      form: {
        email: 'test@redhat.com',
        creatorName: 'Test Creator',
        creatorTeams: 'Platform',
        demoTitle: 'Test Demo',
        descriptionWithoutGid: 'Test description',
        journeyStage: 'Discover',
        primaryProduct: 'Red Hat Enterprise Linux',
        youtubeFormat: 'Video',
        arcadeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        distributionChannels: ['The Interact Hub'],
        language: ['English'],
        ctaLinks: []
      },
      extractedGuide: {
        isYouTube: true,
        sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
      },
      aiMeta: {}
    });
  `;

  vm.createContext(context);
  const result = vm.runInContext(script, context);

  if (mockSpreadsheet.data.length !== 1) {
    throw new Error(`Expected 1 row written, got ${mockSpreadsheet.data.length}`);
  }

  const row = mockSpreadsheet.data[0];
  const getCell = (header) => row[mockSpreadsheet.headers.indexOf(header)];

  if (getCell('Status') !== 'Published') {
    throw new Error(`Expected Status: Published, got ${getCell('Status')}`);
  }

  if (getCell('Origin Type') !== 'Intake Form') {
    throw new Error(`Expected Origin Type: Intake Form, got ${getCell('Origin Type')}`);
  }

  if (getCell('YouTube Video ID') !== 'dQw4w9WgXcQ') {
    throw new Error(`Expected Video ID: dQw4w9WgXcQ, got ${getCell('YouTube Video ID')}`);
  }

  if (getCell('Language') !== 'English') {
    throw new Error(`Expected Language: English, got ${getCell('Language')}`);
  }

  if (getCell('Duration') !== '5:42') {
    throw new Error(`Expected Duration: 5:42, got ${getCell('Duration')}`);
  }

  console.log('✓ Test 1 passed: Public video submitted with Status: Published');
  passed++;
} catch (e) {
  console.error(`✗ Test 1 failed: ${e.message}`);
  failed++;
}

// Test 2: Duplicate submission rejected
console.log('\nTest 2: Duplicate submission rejected');
try {
  // Keep existing data from Test 1
  mockLock.acquired = false;

  const context = { ...mockGlobals };
  const script = `
    ${configSource}
    ${extractFunction(codeSource, 'getTargetSpreadsheet')}
    ${extractFunction(codeSource, 'stripFormulaPrefix')}
    ${extractFunction(codeSource, 'extractYouTubeVideoId')}
    ${extractFunction(codeSource, 'ytParseDuration')}
    ${extractFunction(codeSource, 'ytFormatDuration')}
    ${extractFunction(codeSource, 'ytGetQuarter')}
    ${extractFunction(codeSource, 'detectYouTubeFormat')}
    ${extractFunction(codeSource, 'normalizeYouTubeLanguageCode')}
    ${extractFunction(codeSource, 'validateYouTubeSubmission')}
    ${extractFunction(codeSource, 'fetchYouTubeSourceMetadata')}
    ${extractFunction(codeSource, 'verifyYouTubeSourceEligibility')}
    ${extractFunction(codeSource, 'notifyYouTubeViaWebhook')}
    ${extractFunction(codeSource, 'submitYouTubeToResponses')}

    submitYouTubeToResponses_({
      form: {
        email: 'test@redhat.com',
        creatorName: 'Test Creator',
        creatorTeams: 'Platform',
        demoTitle: 'Test Demo',
        descriptionWithoutGid: 'Test description',
        journeyStage: 'Discover',
        primaryProduct: 'Red Hat Enterprise Linux',
        youtubeFormat: 'Video',
        arcadeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        distributionChannels: ['The Interact Hub'],
        language: ['English'],
        ctaLinks: []
      },
      extractedGuide: {
        isYouTube: true,
        sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
      },
      aiMeta: {}
    });
  `;

  vm.createContext(context);
  try {
    vm.runInContext(script, context);
    throw new Error('Expected duplicate error but submission succeeded');
  } catch (e) {
    if (!e.message.includes('Duplicate submission')) {
      throw new Error(`Expected "Duplicate submission" error, got: ${e.message}`);
    }
  }

  if (mockSpreadsheet.data.length !== 1) {
    throw new Error(`Expected 1 row (no duplicate), got ${mockSpreadsheet.data.length}`);
  }

  console.log('✓ Test 2 passed: Duplicate submission rejected with zero additional writes');
  passed++;
} catch (e) {
  console.error(`✗ Test 2 failed: ${e.message}`);
  failed++;
}

// Test 3: Missing required field validation
console.log('\nTest 3: Missing required field validation');
try {
  mockSpreadsheet.data = [];
  mockLock.acquired = false;

  const context = { ...mockGlobals };
  const script = `
    ${configSource}
    ${extractFunction(codeSource, 'getTargetSpreadsheet')}
    ${extractFunction(codeSource, 'stripFormulaPrefix')}
    ${extractFunction(codeSource, 'extractYouTubeVideoId')}
    ${extractFunction(codeSource, 'validateYouTubeSubmission')}
    ${extractFunction(codeSource, 'submitYouTubeToResponses')}

    submitYouTubeToResponses_({
      form: {
        // Missing email
        creatorName: 'Test Creator',
        creatorTeams: 'Platform',
        demoTitle: 'Test Demo',
        descriptionWithoutGid: 'Test description',
        journeyStage: 'Discover',
        primaryProduct: 'Red Hat Enterprise Linux',
        youtubeFormat: 'Video',
        arcadeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        distributionChannels: ['Interact Hub']
      },
      extractedGuide: {
        isYouTube: true,
        sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
      },
      aiMeta: {}
    });
  `;

  vm.createContext(context);
  try {
    vm.runInContext(script, context);
    throw new Error('Expected validation error but submission succeeded');
  } catch (e) {
    if (!e.message.includes('Email is required')) {
      throw new Error(`Expected "Email is required" error, got: ${e.message}`);
    }
  }

  if (mockSpreadsheet.data.length !== 0) {
    throw new Error(`Expected 0 rows (validation failed), got ${mockSpreadsheet.data.length}`);
  }

  console.log('✓ Test 3 passed: Missing required field rejected with zero writes');
  passed++;
} catch (e) {
  console.error(`✗ Test 3 failed: ${e.message}`);
  failed++;
}

// Test 4: Unlisted video receives non-discoverable status
console.log('\nTest 4: Unlisted video receives non-discoverable status');
try {
  mockSpreadsheet.data = [];
  mockLock.acquired = false;

  mockYouTubeAPI['abc12345678'] = {
    snippet: {
      title: 'Unlisted Test',
      description: 'Test',
      channelTitle: 'Test Channel',
      channelId: 'UC1234567890',
      publishedAt: '2026-11-15T14:30:00Z',
      defaultLanguage: 'en',
      liveBroadcastContent: 'none'
    },
    contentDetails: { duration: 'PT3M00S' },
    status: { privacyStatus: 'unlisted' },
    liveStreamingDetails: null
  };

  const context = { ...mockGlobals };
  const script = `
    ${configSource}
    ${extractFunction(codeSource, 'getTargetSpreadsheet')}
    ${extractFunction(codeSource, 'stripFormulaPrefix')}
    ${extractFunction(codeSource, 'extractYouTubeVideoId')}
    ${extractFunction(codeSource, 'ytParseDuration')}
    ${extractFunction(codeSource, 'ytFormatDuration')}
    ${extractFunction(codeSource, 'ytGetQuarter')}
    ${extractFunction(codeSource, 'detectYouTubeFormat')}
    ${extractFunction(codeSource, 'normalizeYouTubeLanguageCode')}
    ${extractFunction(codeSource, 'validateYouTubeSubmission')}
    ${extractFunction(codeSource, 'fetchYouTubeSourceMetadata')}
    ${extractFunction(codeSource, 'verifyYouTubeSourceEligibility')}
    ${extractFunction(codeSource, 'notifyYouTubeViaWebhook')}
    ${extractFunction(codeSource, 'submitYouTubeToResponses')}

    submitYouTubeToResponses_({
      form: {
        email: 'test@redhat.com',
        creatorName: 'Test Creator',
        creatorTeams: 'Platform',
        demoTitle: 'Test Demo',
        descriptionWithoutGid: 'Test description',
        journeyStage: 'Discover',
        primaryProduct: 'Red Hat Enterprise Linux',
        youtubeFormat: 'Video',
        arcadeUrl: 'https://www.youtube.com/watch?v=abc12345678',
        distributionChannels: ['The Interact Hub'],
        language: ['English'],
        ctaLinks: []
      },
      extractedGuide: {
        isYouTube: true,
        sourceUrl: 'https://www.youtube.com/watch?v=abc12345678'
      },
      aiMeta: {}
    });
  `;

  vm.createContext(context);
  vm.runInContext(script, context);

  const row = mockSpreadsheet.data[0];
  const getCell = (header) => row[mockSpreadsheet.headers.indexOf(header)];

  if (getCell('Status') !== 'Received') {
    throw new Error(`Expected Status: Received for unlisted, got ${getCell('Status')}`);
  }

  console.log('✓ Test 4 passed: Unlisted video receives Status: Received');
  passed++;
} catch (e) {
  console.error(`✗ Test 4 failed: ${e.message}`);
  failed++;
}

// Test 5: Non-Hub destination receives non-discoverable status
console.log('\nTest 5: Non-Hub destination receives non-discoverable status');
try {
  mockSpreadsheet.data = [];
  mockLock.acquired = false;

  const context = { ...mockGlobals };
  const script = `
    ${configSource}
    ${extractFunction(codeSource, 'getTargetSpreadsheet')}
    ${extractFunction(codeSource, 'stripFormulaPrefix')}
    ${extractFunction(codeSource, 'extractYouTubeVideoId')}
    ${extractFunction(codeSource, 'ytParseDuration')}
    ${extractFunction(codeSource, 'ytFormatDuration')}
    ${extractFunction(codeSource, 'ytGetQuarter')}
    ${extractFunction(codeSource, 'detectYouTubeFormat')}
    ${extractFunction(codeSource, 'normalizeYouTubeLanguageCode')}
    ${extractFunction(codeSource, 'validateYouTubeSubmission')}
    ${extractFunction(codeSource, 'fetchYouTubeSourceMetadata')}
    ${extractFunction(codeSource, 'verifyYouTubeSourceEligibility')}
    ${extractFunction(codeSource, 'notifyYouTubeViaWebhook')}
    ${extractFunction(codeSource, 'submitYouTubeToResponses')}

    submitYouTubeToResponses_({
      form: {
        email: 'test@redhat.com',
        creatorName: 'Test Creator',
        creatorTeams: 'Platform',
        demoTitle: 'Test Demo',
        descriptionWithoutGid: 'Test description',
        journeyStage: 'Discover',
        primaryProduct: 'Red Hat Enterprise Linux',
        youtubeFormat: 'Video',
        arcadeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        distributionChannels: ['Red Hat Developers'], // No Hub
        language: ['English'],
        ctaLinks: []
      },
      extractedGuide: {
        isYouTube: true,
        sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
      },
      aiMeta: {}
    });
  `;

  vm.createContext(context);
  vm.runInContext(script, context);

  const row = mockSpreadsheet.data[0];
  const getCell = (header) => row[mockSpreadsheet.headers.indexOf(header)];

  if (getCell('Status') !== 'Received') {
    throw new Error(`Expected Status: Received for non-Hub, got ${getCell('Status')}`);
  }

  console.log('✓ Test 5 passed: Non-Hub destination receives Status: Received');
  passed++;
} catch (e) {
  console.error(`✗ Test 5 failed: ${e.message}`);
  failed++;
}

// Test 6: Reordered headers still map correctly
console.log('\nTest 6: Reordered headers still map correctly');
try {
  // Swap some headers
  const originalHeaders = [...mockSpreadsheet.headers];
  [mockSpreadsheet.headers[0], mockSpreadsheet.headers[5]] = [mockSpreadsheet.headers[5], mockSpreadsheet.headers[0]];
  mockSpreadsheet.data = [];
  mockLock.acquired = false;

  const context = { ...mockGlobals };
  const script = `
    ${configSource}
    ${extractFunction(codeSource, 'getTargetSpreadsheet')}
    ${extractFunction(codeSource, 'stripFormulaPrefix')}
    ${extractFunction(codeSource, 'extractYouTubeVideoId')}
    ${extractFunction(codeSource, 'ytParseDuration')}
    ${extractFunction(codeSource, 'ytFormatDuration')}
    ${extractFunction(codeSource, 'ytGetQuarter')}
    ${extractFunction(codeSource, 'detectYouTubeFormat')}
    ${extractFunction(codeSource, 'normalizeYouTubeLanguageCode')}
    ${extractFunction(codeSource, 'validateYouTubeSubmission')}
    ${extractFunction(codeSource, 'fetchYouTubeSourceMetadata')}
    ${extractFunction(codeSource, 'verifyYouTubeSourceEligibility')}
    ${extractFunction(codeSource, 'notifyYouTubeViaWebhook')}
    ${extractFunction(codeSource, 'submitYouTubeToResponses')}

    submitYouTubeToResponses_({
      form: {
        email: 'test@redhat.com',
        creatorName: 'Test Creator',
        creatorTeams: 'Platform',
        demoTitle: 'Test Demo',
        descriptionWithoutGid: 'Test description',
        journeyStage: 'Discover',
        primaryProduct: 'Red Hat Enterprise Linux',
        youtubeFormat: 'Video',
        arcadeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        distributionChannels: ['The Interact Hub'],
        language: ['English'],
        ctaLinks: []
      },
      extractedGuide: {
        isYouTube: true,
        sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
      },
      aiMeta: {}
    });
  `;

  vm.createContext(context);
  vm.runInContext(script, context);

  const row = mockSpreadsheet.data[0];
  const getCell = (header) => row[mockSpreadsheet.headers.indexOf(header)];

  if (getCell('Video Title') !== 'Test Demo') {
    throw new Error(`Expected Video Title: Test Demo, got ${getCell('Video Title')}`);
  }
  if (getCell('Origin Type') !== 'Intake Form') {
    throw new Error(`Expected Origin Type: Intake Form, got ${getCell('Origin Type')}`);
  }

  mockSpreadsheet.headers = originalHeaders; // Restore
  console.log('✓ Test 6 passed: Reordered headers map correctly');
  passed++;
} catch (e) {
  console.error(`✗ Test 6 failed: ${e.message}`);
  mockSpreadsheet.headers = originalHeaders; // Restore even on error
  failed++;
}

// Test 7: Missing required header throws error
console.log('\nTest 7: Missing required header throws error');
try {
  const originalHeaders = [...mockSpreadsheet.headers];
  mockSpreadsheet.headers = mockSpreadsheet.headers.slice(0, -5); // Remove last 5 headers
  mockSpreadsheet.data = [];
  mockLock.acquired = false;

  const context = { ...mockGlobals };
  const script = `
    ${configSource}
    ${extractFunction(codeSource, 'getTargetSpreadsheet')}
    ${extractFunction(codeSource, 'stripFormulaPrefix')}
    ${extractFunction(codeSource, 'extractYouTubeVideoId')}
    ${extractFunction(codeSource, 'validateYouTubeSubmission')}
    ${extractFunction(codeSource, 'submitYouTubeToResponses')}

    submitYouTubeToResponses_({
      form: {
        email: 'test@redhat.com',
        creatorName: 'Test Creator',
        creatorTeams: 'Platform',
        demoTitle: 'Test Demo',
        descriptionWithoutGid: 'Test description',
        journeyStage: 'Discover',
        primaryProduct: 'Red Hat Enterprise Linux',
        youtubeFormat: 'Video',
        arcadeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        distributionChannels: ['The Interact Hub']
      },
      extractedGuide: {
        isYouTube: true,
        sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
      },
      aiMeta: {}
    });
  `;

  vm.createContext(context);
  try {
    vm.runInContext(script, context);
    throw new Error('Expected missing header error but submission succeeded');
  } catch (e) {
    if (!e.message.includes('Missing required header')) {
      throw new Error(`Expected "Missing required header" error, got: ${e.message}`);
    }
  }

  if (mockSpreadsheet.data.length !== 0) {
    throw new Error(`Expected 0 rows (missing headers), got ${mockSpreadsheet.data.length}`);
  }

  mockSpreadsheet.headers = originalHeaders; // Restore
  console.log('✓ Test 7 passed: Missing required header rejected with zero writes');
  passed++;
} catch (e) {
  console.error(`✗ Test 7 failed: ${e.message}`);
  mockSpreadsheet.headers = originalHeaders; // Restore
  failed++;
}

console.log('\n=== TEST SUMMARY ===');
console.log(`Total: ${passed + failed}`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}\n`);

if (failed > 0) {
  process.exit(1);
} else {
  console.log('✓ All VM execution tests passed\n');
}
