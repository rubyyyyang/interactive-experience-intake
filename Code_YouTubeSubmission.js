// YouTube_Responses submission function
// This will be manually merged into Code.js due to token limits

function submitYouTubeToResponses_(payload) {
  const form = payload && payload.form;
  const extractedGuide = payload && payload.extractedGuide;
  const aiMeta = payload && payload.aiMeta;

  if (!form) throw new Error('Missing form data');
  if (!extractedGuide || !extractedGuide.isYouTube) {
    throw new Error('Not a YouTube submission');
  }

  const submittedAt = new Date().toISOString();
  const globalId = Utilities.getUuid();
  const videoId = form.youtubeVideoId || extractedGuide.arcadeId || '';

  // Check for duplicate by video ID
  try {
    const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty(MASTER_SPREADSHEET_ID_PROP));
    const sheet = ss.getSheetByName(YOUTUBE_RESPONSES_SHEET);
    if (sheet) {
      const data = sheet.getDataRange().getValues();
      const headers = data[0];
      const videoIdCol = headers.indexOf('YouTube Video ID');
      if (videoIdCol >= 0) {
        for (let i = 1; i < data.length; i++) {
          if (data[i][videoIdCol] === videoId) {
            Logger.log('Duplicate video ID found: ' + videoId);
            // Allow resubmission but log it
          }
        }
      }
    }
  } catch (e) {
    Logger.log('Duplicate check error: ' + e.message);
  }

  // Prepare final values
  const creatorTeamFinal = form.creatorTeams === 'Other'
    ? `Other: ${form.creatorTeamOther || ''}`
    : form.creatorTeams || '';

  const contentTypeFinal = form.contentType === 'Other'
    ? `Other: ${form.contentTypeOther || ''}`
    : form.contentType || '';

  const languageFinal = [
    ...(Array.isArray(form.language) ? form.language.filter(item => item !== 'Other') : []),
    form.languageOther ? `Other: ${form.languageOther}` : ''
  ].filter(Boolean).join(', ');

  const primaryProductFinal = form.primaryProduct === 'Other'
    ? `Other: ${form.primaryProductOther || ''}`
    : form.primaryProduct || '';

  const otherProductsFinal = [
    ...(Array.isArray(form.otherProducts) ? form.otherProducts.filter(item => item !== 'Other') : []),
    form.otherProductsOther ? `Other: ${form.otherProductsOther}` : ''
  ].filter(Boolean).join(', ');

  const primaryTopicFinal = stripFormulaPrefix_(form.primaryTopic);
  const otherTopicsFinal = Array.isArray(form.otherTopics) ? form.otherTopics.join(', ') : '';

  const ctaLinksFinal = Array.isArray(form.ctaLinks) ? form.ctaLinks.join('\n') : form.ctaLink || '';

  const eventFinal = form.event === 'Other'
    ? `Other: ${form.eventOther || ''}`
    : form.event || '';

  // Map to YouTube_Responses 52-column schema
  const row = [
    submittedAt,                                    // Timestamp
    form.email || '',                               // Email Address
    stripFormulaPrefix_(form.creatorName),         // Creator Name(s)
    stripFormulaPrefix_(creatorTeamFinal),         // Creator Team(s)
    stripFormulaPrefix_(form.demoTitle),           // Final Video Title
    form.arcadeUrl || '',                          // Submitted YouTube URL
    extractedGuide.shareUrl || form.arcadeUrl || '', // Normalized Share URL
    stripFormulaPrefix_(form.assetType || 'Video'), // Asset Type
    stripFormulaPrefix_(contentTypeFinal),         // Content Type
    stripFormulaPrefix_(form.journeyStage),        // Journey Stage
    form.youtubePublishedQuarter || '',            // Quarter (from source publish date)
    stripFormulaPrefix_(form.descriptionWithoutGid || form.descriptionWithGid), // Description
    stripFormulaPrefix_(form.descriptionForSeo),   // Description for SEO
    stripFormulaPrefix_(languageFinal),            // Language
    ctaLinksFinal,                                 // Relevant Links / CTAs
    stripFormulaPrefix_(form.seoKeywords),         // Keywords for SEO
    stripFormulaPrefix_(form.vertical),            // Vertical
    stripFormulaPrefix_(eventFinal),               // Event
    stripFormulaPrefix_(primaryProductFinal),      // Primary Product
    stripFormulaPrefix_(otherProductsFinal),       // Other Products
    primaryTopicFinal,                             // Primary Topic
    otherTopicsFinal,                              // Related Topics
    stripFormulaPrefix_(form.tdp),                 // TDP
    stripFormulaPrefix_(form.salesTactic),         // Sales Tactic
    stripFormulaPrefix_(form.marketingProgram),    // Marketing Program
    stripFormulaPrefix_(form.taxonomyMappingNotes), // Taxonomy Mapping Notes
    form.syntheticVoice || '',                     // Synthetic Voice (empty for YouTube)
    form.translation || '',                        // Translation (empty for YouTube)
    form.mobileFriendly || '',                     // Mobile-friendly
    form.youtubeDuration || '',                    // Duration (actual from API)
    stripFormulaPrefix_(form.group),               // Group
    form.employeeAdvocacy || '',                   // Employee Advocacy
    Array.isArray(form.distributionChannels) ? form.distributionChannels.join(', ') : '', // Destination Channels
    form.requirementsConfirmed ? 'Yes' : 'No',     // Requirements confirmed
    form.youtubeChannel || '',                     // YouTube Channel
    videoId,                                       // YouTube Video ID
    form.youtubeChannelId || '',                   // YouTube Channel ID
    form.youtubeFormat || 'Video',                 // Video Format
    form.youtubeSeries || '',                      // YouTube Series
    form.youtubeLanguageCaptions || '',            // Caption Details
    form.youtubePublishedAt || '',                 // Source Published Date
    form.youtubeAccessClassification || '',        // Access Classification
    form.youtubeLivestreamEvent || '',             // Livestream Event
    form.youtubeSpeakers || '',                    // Speakers
    form.youtubeLiveDate || '',                    // Live Event Date
    globalId,                                      // Global ID
    '',                                            // Number (auto-assigned)
    'Creator Submission',                          // Origin Type
    'Received',                                    // Status
    submittedAt,                                   // Creator Submitted Timestamp
    '',                                            // Status Published Timestamp
    '',                                            // Status Retired Timestamp
    'YouTube',                                     // Source Platform
    submittedAt                                    // Source Metadata Checked Timestamp
  ];

  // Write to YouTube_Responses
  try {
    const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty(MASTER_SPREADSHEET_ID_PROP));
    const sheet = ss.getSheetByName(YOUTUBE_RESPONSES_SHEET);
    if (!sheet) {
      throw new Error('YouTube_Responses sheet not found');
    }

    sheet.appendRow(row);
    Logger.log('YouTube submission written. Global ID: ' + globalId + ', Video ID: ' + videoId);

    // Send notification
    sendWorkflowNotification_(globalId, form, extractedGuide, aiMeta);

    return {
      success: true,
      message: 'YouTube submission received',
      globalId: globalId,
      videoId: videoId
    };
  } catch (error) {
    Logger.log('YouTube submission error: ' + error.message);
    throw new Error('Submission failed: ' + error.message);
  }
}
