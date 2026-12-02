// Test_Video_Understanding.js — Isolated PoC for Arcade Video extraction via Gemini File API
// DO NOT DEPLOY — Testing only

/**
 * Minimal isolated test for Gemini video understanding.
 * Tests Arcade Video: https://interact.redhat.com/share/videos/ljOZ4Pj7sASOVcAkzhge
 *
 * Run from Apps Script editor: testArcadeVideoUnderstanding()
 */

function testArcadeVideoUnderstanding() {
  const TEST_VIDEO_URL = 'https://interact.redhat.com/share/videos/ljOZ4Pj7sASOVcAkzhge';
  const MP4_URL = 'https://cdn.arcade.software/mp4s/ljOZ4Pj7sASOVcAkzhge_1Rz89OneSlyVriixaTeN.mp4';

  Logger.log('=== Gemini Video Understanding PoC ===');
  Logger.log('Test video: ' + TEST_VIDEO_URL);
  Logger.log('MP4 URL: ' + MP4_URL);
  Logger.log('Start time: ' + new Date().toISOString());

  const startTime = Date.now();
  var uploadedFileName = null; // Track uploaded file for cleanup

  try {
    // Step 1: Download MP4
    Logger.log('\n[1/5] Downloading MP4...');
    const downloadStart = Date.now();
    const mp4Response = UrlFetchApp.fetch(MP4_URL, {
      muteHttpExceptions: true
    });
    const downloadDuration = Date.now() - downloadStart;

    if (mp4Response.getResponseCode() !== 200) {
      throw new Error('MP4 download failed: HTTP ' + mp4Response.getResponseCode());
    }

    const mp4Blob = mp4Response.getBlob();
    const fileSize = mp4Blob.getBytes().length;
    Logger.log('Downloaded ' + (fileSize / 1024 / 1024).toFixed(2) + ' MB in ' + (downloadDuration / 1000).toFixed(2) + 's');

    // Step 2: Upload to Gemini File API
    Logger.log('\n[2/5] Uploading to Gemini File API...');
    const uploadStart = Date.now();
    const fileMetadata = uploadVideoToGemini_(mp4Blob, 'arcade-video-poc-test');
    uploadedFileName = fileMetadata.name; // Store for cleanup
    const uploadDuration = Date.now() - uploadStart;
    Logger.log('Upload complete in ' + (uploadDuration / 1000).toFixed(2) + 's');
    Logger.log('File URI: ' + fileMetadata.uri);
    Logger.log('File name: ' + fileMetadata.name);

    // Step 3: Wait for processing
    Logger.log('\n[3/5] Waiting for video processing...');
    const processingStart = Date.now();
    const processedFile = waitForVideoProcessing_(fileMetadata.name);
    const processingDuration = Date.now() - processingStart;
    Logger.log('Processing complete in ' + (processingDuration / 1000).toFixed(2) + 's');
    Logger.log('File state: ' + processedFile.state);

    // Step 4: Analyze video with Gemini
    Logger.log('\n[4/5] Analyzing video content...');
    const analysisStart = Date.now();
    const videoAnalysis = analyzeVideoWithGemini_(processedFile.uri);
    const analysisDuration = Date.now() - analysisStart;
    Logger.log('Analysis complete in ' + (analysisDuration / 1000).toFixed(2) + 's');

    // Step 5: Generate Intake metadata draft
    Logger.log('\n[5/5] Generating Intake metadata draft...');
    const draftStart = Date.now();
    const metadataDraft = generateMetadataFromVideoAnalysis_(videoAnalysis, TEST_VIDEO_URL);
    const draftDuration = Date.now() - draftStart;
    Logger.log('Draft generated in ' + (draftDuration / 1000).toFixed(2) + 's');

    // Final report
    const totalDuration = Date.now() - startTime;

    Logger.log('\n=== PoC RESULTS ===');
    Logger.log('Total execution time: ' + (totalDuration / 1000).toFixed(2) + 's (' + (totalDuration / 60000).toFixed(2) + ' min)');
    Logger.log('');
    Logger.log('Timing breakdown:');
    Logger.log('  Download:   ' + (downloadDuration / 1000).toFixed(2) + 's');
    Logger.log('  Upload:     ' + (uploadDuration / 1000).toFixed(2) + 's');
    Logger.log('  Processing: ' + (processingDuration / 1000).toFixed(2) + 's');
    Logger.log('  Analysis:   ' + (analysisDuration / 1000).toFixed(2) + 's');
    Logger.log('  Draft:      ' + (draftDuration / 1000).toFixed(2) + 's');
    Logger.log('');
    Logger.log('=== VIDEO ANALYSIS RESULTS ===');
    Logger.log(JSON.stringify(videoAnalysis, null, 2));
    Logger.log('');
    Logger.log('=== PROPOSED INTAKE METADATA ===');
    Logger.log(JSON.stringify(metadataDraft, null, 2));
    Logger.log('');
    Logger.log('End time: ' + new Date().toISOString());

    return {
      success: true,
      totalDurationMs: totalDuration,
      timingBreakdown: {
        downloadMs: downloadDuration,
        uploadMs: uploadDuration,
        processingMs: processingDuration,
        analysisMs: analysisDuration,
        draftMs: draftDuration
      },
      videoAnalysis: videoAnalysis,
      metadataDraft: metadataDraft
    };

  } catch (error) {
    Logger.log('\n=== ERROR ===');
    Logger.log('Error: ' + error.message);
    Logger.log('Stack: ' + error.stack);
    throw error;
  } finally {
    // Clean up uploaded file (runs on success OR failure)
    if (uploadedFileName) {
      Logger.log('\n[Cleanup] Deleting uploaded file...');
      deleteGeminiFile_(uploadedFileName);
      Logger.log('File deleted: ' + uploadedFileName);
    }
  }
}

/**
 * Upload video to Gemini File API using resumable upload protocol.
 * Corrected: Returns file metadata from FINALIZED upload response, not initialization.
 */
function uploadVideoToGemini_(videoBlob, displayName) {
  const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  if (!apiKey) throw new Error('Missing GEMINI_API_KEY in Script Properties.');

  const fileSize = videoBlob.getBytes().length;

  // Step 1: Initialize resumable upload
  const initUrl = 'https://generativelanguage.googleapis.com/upload/v1beta/files?key=' + apiKey;
  const initResponse = UrlFetchApp.fetch(initUrl, {
    method: 'post',
    contentType: 'application/json',
    headers: {
      'X-Goog-Upload-Protocol': 'resumable',
      'X-Goog-Upload-Command': 'start',
      'X-Goog-Upload-Header-Content-Length': fileSize.toString(),
      'X-Goog-Upload-Header-Content-Type': 'video/mp4'
    },
    payload: JSON.stringify({
      file: {
        displayName: displayName
      }
    }),
    muteHttpExceptions: true
  });

  if (initResponse.getResponseCode() !== 200) {
    throw new Error('File API init failed: HTTP ' + initResponse.getResponseCode() + ' - ' + initResponse.getContentText());
  }

  // Case-insensitive header lookup (Apps Script may normalize header names)
  const responseHeaders = initResponse.getHeaders();
  const uploadUrlHeaderKey = Object.keys(responseHeaders).find(function(key) {
    return key.toLowerCase() === 'x-goog-upload-url';
  });
  const uploadUrl = uploadUrlHeaderKey ? responseHeaders[uploadUrlHeaderKey] : null;

  if (!uploadUrl) {
    // Diagnostic output: list actual header names (sanitized - no credentials)
    const headerNames = Object.keys(responseHeaders).join(', ');
    throw new Error('No upload URL in response headers. Status: ' + initResponse.getResponseCode() +
                    '. Headers present: ' + headerNames);
  }

  // Step 2: Upload file bytes and finalize
  const uploadResponse = UrlFetchApp.fetch(uploadUrl, {
    method: 'post',
    contentType: 'video/mp4',
    headers: {
      'X-Goog-Upload-Offset': '0',
      'X-Goog-Upload-Command': 'upload, finalize'
    },
    payload: videoBlob,
    muteHttpExceptions: true
  });

  if (uploadResponse.getResponseCode() !== 200) {
    throw new Error('File upload failed: HTTP ' + uploadResponse.getResponseCode() + ' - ' + uploadResponse.getContentText());
  }

  // CORRECTED: Parse file metadata from finalized upload response
  const fileMetadata = JSON.parse(uploadResponse.getContentText()).file;

  if (!fileMetadata || !fileMetadata.name || !fileMetadata.uri) {
    throw new Error('Invalid file metadata in upload response: ' + uploadResponse.getContentText());
  }

  return fileMetadata;
}

/**
 * Poll file status until ACTIVE or FAILED.
 * Bounded polling: max 60 attempts (2 min timeout).
 */
function waitForVideoProcessing_(fileName) {
  const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  const maxAttempts = 60; // 60 * 2s = 2 min max wait
  const pollInterval = 2000; // 2 seconds

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const statusUrl = 'https://generativelanguage.googleapis.com/v1beta/' + fileName + '?key=' + apiKey;
    const statusResponse = UrlFetchApp.fetch(statusUrl, {
      muteHttpExceptions: true
    });

    if (statusResponse.getResponseCode() !== 200) {
      throw new Error('File status check failed: HTTP ' + statusResponse.getResponseCode());
    }

    const fileData = JSON.parse(statusResponse.getContentText());

    if (fileData.state === 'ACTIVE') {
      return fileData;
    }

    if (fileData.state === 'FAILED') {
      throw new Error('Video processing FAILED: ' + JSON.stringify(fileData.error || {}));
    }

    // Still processing
    if (attempt < maxAttempts - 1) {
      Utilities.sleep(pollInterval);
    }
  }

  throw new Error('Video processing timeout after ' + (maxAttempts * pollInterval / 1000) + ' seconds');
}

/**
 * Analyze video content using Gemini with structured prompt.
 */
function analyzeVideoWithGemini_(fileUri) {
  const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  const modelId = 'gemini-3.5-flash';

  const prompt = `You are analyzing a video demo for the Red Hat Interactive Experience Intake system.

Analyze this video and extract the following information:

1. **Video Summary**: What is this video demonstrating? What is the main topic or workflow shown?

2. **Products & Technologies**: List all Red Hat products, technologies, tools, or platforms that are ACTUALLY SHOWN or MENTIONED in the video. Be specific.

3. **Major Talking Points**: What are the key messages, features, or capabilities highlighted in the narration?

4. **Visual Scenes**: Describe the major visual scenes or workflows shown. What UI screens, dashboards, commands, or processes are visible?

5. **Timestamps**: For each major point above, provide approximate timestamps (in seconds or MM:SS format) where that content appears.

6. **Use Case**: What problem does this solve? What is the target audience or scenario?

7. **Call to Action**: What does the video encourage viewers to do next (if anything)?

8. **Uncertainties**: What information could you NOT verify or extract with confidence?

Return your analysis as valid JSON with these exact fields:
{
  "summary": "1-2 sentence high-level summary",
  "products_shown": ["Product 1", "Product 2"],
  "talking_points": ["Point 1", "Point 2"],
  "visual_scenes": [
    {"timestamp": "0:00", "description": "Scene description"},
    {"timestamp": "1:30", "description": "Scene description"}
  ],
  "use_case": "Description of the use case or problem being solved",
  "target_audience": "Who this is for",
  "call_to_action": "What viewers should do next",
  "uncertainties": ["What I could not verify"],
  "duration_seconds": 158
}

Be specific and grounded in what you actually see and hear. Do not invent features or claims not present in the video.`;

  const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + modelId + ':generateContent?key=' + apiKey;

  const requestPayload = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: prompt
          },
          {
            fileData: {
              mimeType: 'video/mp4',
              fileUri: fileUri
            }
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 8192,
      responseMimeType: 'application/json'
    }
  };

  const response = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(requestPayload),
    muteHttpExceptions: true
  });

  if (response.getResponseCode() !== 200) {
    throw new Error('Gemini API error: HTTP ' + response.getResponseCode() + ' - ' + response.getContentText());
  }

  const result = JSON.parse(response.getContentText());

  if (result.promptFeedback && result.promptFeedback.blockReason) {
    throw new Error('Gemini blocked prompt: ' + result.promptFeedback.blockReason);
  }

  const content = result.candidates && result.candidates[0] &&
    result.candidates[0].content && result.candidates[0].content.parts &&
    result.candidates[0].content.parts[0] && result.candidates[0].content.parts[0].text;

  if (!content) {
    throw new Error('Gemini returned empty content');
  }

  // Parse JSON response
  try {
    return JSON.parse(content);
  } catch (e) {
    throw new Error('Failed to parse Gemini JSON response: ' + e.message + '\nRaw content: ' + content);
  }
}

/**
 * Generate Intake metadata draft from video analysis.
 */
function generateMetadataFromVideoAnalysis_(videoAnalysis, videoUrl) {
  // Map video analysis to Intake metadata fields
  const draft = {
    demo_title: '', // Will be extracted from page metadata
    content_type_suggestion: '', // Creator must choose
    description_without_gid: videoAnalysis.summary || '',
    description_for_seo: videoAnalysis.summary || '',
    language_suggestions: ['English'], // Default, can be overridden
    cta_link_suggestions: [],
    seo_keywords: extractKeywordsFromAnalysis_(videoAnalysis),
    vertical_suggestion: '', // Creator must choose
    event_or_project_suggestion: '', // Creator must choose
    primary_product_suggestion: videoAnalysis.products_shown && videoAnalysis.products_shown[0] || '',
    other_products_suggestion: videoAnalysis.products_shown && videoAnalysis.products_shown.slice(1) || [],
    other_products_other_text: '',
    primary_topic_suggestion: '', // Not generated for videos per existing pattern
    other_topics_suggestion: [], // Not generated for videos per existing pattern
    tdp_suggestion: inferTdpFromAnalysis_(videoAnalysis),
    sales_tactic_suggestion: inferSalesTacticFromAnalysis_(videoAnalysis),
    marketing_program_suggestion: '',
    group_suggestion: '',
    tour_highlights: formatTourHighlights_(videoAnalysis),
    field_confidence: {
      demo_title: 'low', // Not analyzed from video
      description_without_gid: videoAnalysis.summary ? 'medium' : 'low',
      description_for_seo: videoAnalysis.summary ? 'medium' : 'low',
      language_suggestions: 'low',
      seo_keywords: videoAnalysis.products_shown && videoAnalysis.products_shown.length > 0 ? 'medium' : 'low',
      primary_product_suggestion: videoAnalysis.products_shown && videoAnalysis.products_shown.length > 0 ? 'medium' : 'low',
      other_products_suggestion: videoAnalysis.products_shown && videoAnalysis.products_shown.length > 1 ? 'medium' : 'low',
      tdp_suggestion: 'low',
      sales_tactic_suggestion: 'low',
      marketing_program_suggestion: 'low',
      cta_link_suggestions: 'low',
      tour_highlights: videoAnalysis.visual_scenes && videoAnalysis.visual_scenes.length > 0 ? 'medium' : 'low'
    },
    confidence_notes: [
      'Video analysis extracted from visual and audio content using Gemini.',
      videoAnalysis.products_shown && videoAnalysis.products_shown.length > 0
        ? 'Products identified: ' + videoAnalysis.products_shown.join(', ')
        : 'No specific products clearly identified in video.',
      videoAnalysis.uncertainties && videoAnalysis.uncertainties.length > 0
        ? 'Uncertainties: ' + videoAnalysis.uncertainties.join('; ')
        : 'No major uncertainties noted.',
      'Title, Content Type, Vertical, and Event/Project must be manually selected by creator.'
    ],
    fields_needing_creator_confirmation: [
      'Content Type',
      'Vertical',
      'Event/Project',
      'Primary Product',
      'TDP',
      'Sales Tactic',
      'Marketing Program',
      'CTA Links'
    ],
    video_analysis_raw: videoAnalysis
  };

  return draft;
}

function extractKeywordsFromAnalysis_(analysis) {
  const keywords = [];

  if (analysis.products_shown) {
    keywords.push(...analysis.products_shown);
  }

  if (analysis.use_case) {
    // Extract key terms from use case
    const useTerms = analysis.use_case
      .toLowerCase()
      .split(/[,.\s]+/)
      .filter(word => word.length > 4)
      .slice(0, 5);
    keywords.push(...useTerms);
  }

  return keywords.slice(0, 8);
}

function inferTdpFromAnalysis_(analysis) {
  // Simple heuristic based on common patterns
  if (!analysis.use_case) return 'N/A';

  const useCase = analysis.use_case.toLowerCase();

  if (useCase.includes('deploy') || useCase.includes('kubernetes') || useCase.includes('openshift')) {
    return 'Application Modernization';
  }
  if (useCase.includes('security') || useCase.includes('compliance')) {
    return 'Security';
  }
  if (useCase.includes('automation') || useCase.includes('ansible')) {
    return 'IT Automation';
  }
  if (useCase.includes('cloud') || useCase.includes('hybrid')) {
    return 'Hybrid Cloud Infrastructure';
  }

  return 'N/A';
}

function inferSalesTacticFromAnalysis_(analysis) {
  if (!analysis.use_case) return 'N/A';

  const useCase = analysis.use_case.toLowerCase();

  if (useCase.includes('getting started') || useCase.includes('introduction')) {
    return 'Product Awareness';
  }
  if (useCase.includes('migration') || useCase.includes('move from')) {
    return 'Competitive Displacement';
  }
  if (useCase.includes('trial') || useCase.includes('free')) {
    return 'Trial / Freemium';
  }

  return 'N/A';
}

function formatTourHighlights_(analysis) {
  const highlights = [];

  if (analysis.talking_points) {
    highlights.push(...analysis.talking_points.slice(0, 3));
  }

  if (analysis.visual_scenes && highlights.length < 3) {
    const sceneDescriptions = analysis.visual_scenes
      .map(scene => scene.description)
      .slice(0, 3 - highlights.length);
    highlights.push(...sceneDescriptions);
  }

  return highlights.slice(0, 6);
}

/**
 * Test case-insensitive header lookup.
 * Run once to verify the header matching logic works correctly.
 */
function testCaseInsensitiveHeaderLookup_() {
  const testHeaders = {
    'X-Goog-Upload-URL': 'https://test1.example.com',
    'content-type': 'application/json'
  };

  const key1 = Object.keys(testHeaders).find(function(key) {
    return key.toLowerCase() === 'x-goog-upload-url';
  });
  if (!key1 || testHeaders[key1] !== 'https://test1.example.com') {
    throw new Error('Case-insensitive lookup failed for X-Goog-Upload-URL');
  }

  const testHeaders2 = {
    'x-goog-upload-url': 'https://test2.example.com',
    'Content-Type': 'application/json'
  };

  const key2 = Object.keys(testHeaders2).find(function(key) {
    return key.toLowerCase() === 'x-goog-upload-url';
  });
  if (!key2 || testHeaders2[key2] !== 'https://test2.example.com') {
    throw new Error('Case-insensitive lookup failed for x-goog-upload-url');
  }

  const testHeaders3 = {
    'X-GOOG-UPLOAD-URL': 'https://test3.example.com'
  };

  const key3 = Object.keys(testHeaders3).find(function(key) {
    return key.toLowerCase() === 'x-goog-upload-url';
  });
  if (!key3 || testHeaders3[key3] !== 'https://test3.example.com') {
    throw new Error('Case-insensitive lookup failed for X-GOOG-UPLOAD-URL');
  }

  Logger.log('✓ Case-insensitive header lookup test passed');
  return true;
}

/**
 * Delete uploaded file from Gemini File API.
 */
function deleteGeminiFile_(fileName) {
  const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  const deleteUrl = 'https://generativelanguage.googleapis.com/v1beta/' + fileName + '?key=' + apiKey;

  try {
    const response = UrlFetchApp.fetch(deleteUrl, {
      method: 'delete',
      muteHttpExceptions: true
    });

    if (response.getResponseCode() !== 200 && response.getResponseCode() !== 204) {
      Logger.log('Warning: File deletion returned HTTP ' + response.getResponseCode());
    }
  } catch (e) {
    Logger.log('Warning: File deletion failed: ' + e.message);
  }
}
