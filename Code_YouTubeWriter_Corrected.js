/**
 * YouTube creator submission handler
 * Extends writeToYouTubeRepo_() pattern with:
 * - Header-based mapping (not positional arrays)
 * - Server-side source metadata derivation
 * - Duplicate prevention with lock
 * - Server-side validation
 * - Existing notification integration
 */

function submitYouTubeToResponses_(payload) {
  var form = payload && payload.form;
  var extractedGuide = payload && payload.extractedGuide;
  var aiMeta = payload && payload.aiMeta;

  if (!form) throw new Error('Missing form data');
  if (!extractedGuide || !extractedGuide.isYouTube) {
    throw new Error('Not a YouTube submission');
  }

  // Derive video ID from submitted source URL (not client hidden fields)
  var sourceUrl = form.arcadeUrl || '';
  var videoId = extractYouTubeVideoId_(sourceUrl);
  if (!videoId) {
    throw new Error('Could not extract video ID from: ' + sourceUrl);
  }

  // Server-side validation
  validateYouTubeSubmission_(form, videoId);

  // Get spreadsheet and sheet with header validation
  var ss = getTargetSpreadsheet_();
  var sheet = ss.getSheetByName(YOUTUBE_RESPONSES_SHEET);
  if (!sheet) {
    throw new Error('YouTube_Responses sheet not found');
  }

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
  } catch (e) {
    throw new Error('Could not acquire lock for YouTube submission: ' + e.message);
  }

  try {
    // Header-based mapping
    var lastCol = sheet.getLastColumn();
    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) {
      return String(h || '').trim();
    });
    var headerMap = {};
    headers.forEach(function(h, i) { if (h) headerMap[h] = i; });

    // Validate required headers exist
    var requiredHeaders = ['Number', 'Status', 'Video Title', 'YouTube URL', 'YouTube Video ID', 'Global ID', 'Origin Type'];
    for (var i = 0; i < requiredHeaders.length; i++) {
      if (headerMap[requiredHeaders[i]] == null) {
        throw new Error('Missing required header: ' + requiredHeaders[i]);
      }
    }

    // Duplicate prevention
    var ytVideoIdIdx = headerMap['YouTube Video ID'];
    var lastRow = sheet.getLastRow();
    if (lastRow > 1 && ytVideoIdIdx != null) {
      var existing = sheet.getRange(2, ytVideoIdIdx + 1, lastRow - 1, 1).getValues();
      for (var i = 0; i < existing.length; i++) {
        if ((existing[i][0] || '').toString() === videoId) {
          throw new Error('Duplicate submission: This YouTube video has already been submitted (Video ID: ' + videoId + ')');
        }
      }
    }

    // Fetch source metadata from YouTube API
    var sourceMetadata = fetchYouTubeSourceMetadata_(videoId);

    // Verify source access and eligibility
    verifyYouTubeSourceEligibility_(sourceMetadata);

    // Prepare final values with header-based mapping
    var submittedAt = new Date().toISOString();
    var globalId = Utilities.getUuid();
    var number = sheet.getLastRow(); // Auto-assigned record number

    var creatorTeamFinal = form.creatorTeams === 'Other'
      ? 'Other: ' + (form.creatorTeamOther || '')
      : form.creatorTeams || '';

    var contentTypeFinal = form.contentType === 'Other'
      ? 'Other: ' + (form.contentTypeOther || '')
      : form.contentType || '';

    var languageFinal = Array.isArray(form.language)
      ? form.language.filter(function(item) { return item !== 'Other'; }).concat(
          form.languageOther ? 'Other: ' + form.languageOther : ''
        ).filter(Boolean).join(', ')
      : '';

    var primaryProductFinal = form.primaryProduct === 'Other'
      ? 'Other: ' + (form.primaryProductOther || '')
      : form.primaryProduct || '';

    var otherProductsFinal = Array.isArray(form.otherProducts)
      ? form.otherProducts.filter(function(item) { return item !== 'Other'; }).concat(
          form.otherProductsOther ? 'Other: ' + form.otherProductsOther : ''
        ).filter(Boolean).join(', ')
      : '';

    var eventFinal = form.event === 'Other'
      ? 'Other: ' + (form.eventOther || '')
      : form.event || '';

    var ctaLinks = Array.isArray(form.ctaLinks)
      ? form.ctaLinks.join('\n')
      : form.ctaLink || '';

    // Priority: API language > client metadata > empty
    var languageFromApi = sourceMetadata.defaultLanguage || '';
    var finalLanguage = languageFromApi || languageFinal;

    // Map to YouTube_Responses schema using header-based approach
    var values = {
      'Number': number,
      'Status': 'Received', // Creator submissions start as Received
      'Video Title': stripFormulaPrefix_(form.demoTitle) || sourceMetadata.title,
      'YouTube URL': sourceUrl,
      'Content Type': stripFormulaPrefix_(contentTypeFinal),
      'Origin Type': 'Creator Submission', // Match existing vocabulary
      'Global ID': globalId,
      'Publish states': '',
      'Status Published Timestamp': '',
      'Status Retired Timestamp': '',
      'Creator Submission Email Sent?': '',
      'Creator Retired Email Sent?': '',
      'Creator Submitted Timestamp': submittedAt,
      'Primary Product': stripFormulaPrefix_(primaryProductFinal),
      'Destination Channels': Array.isArray(form.distributionChannels) ? form.distributionChannels.join(', ') : '',
      'Marketing Program': stripFormulaPrefix_(form.marketingProgram) || '',
      'TDP': stripFormulaPrefix_(form.tdp) || '',
      'Sales Tactic': stripFormulaPrefix_(form.salesTactic) || '',
      'Verticals': stripFormulaPrefix_(form.vertical) || '',
      'Event': stripFormulaPrefix_(eventFinal),
      'Relevant Links / CTAs': ctaLinks,
      'Quarter': sourceMetadata.publishedQuarter || '',
      'Creator Name': stripFormulaPrefix_(form.creatorName) || '',
      'Creator Email': form.email || '',
      'Creator Team': stripFormulaPrefix_(creatorTeamFinal),
      'Demo Description': stripFormulaPrefix_(form.descriptionWithoutGid || form.descriptionWithGid) || sourceMetadata.description.substring(0, 500),
      'Duration': sourceMetadata.duration,
      'YouTube Video ID': videoId,
      'YouTube Channel': sourceMetadata.channelTitle,
      'Note': '',
      'Source Platform': 'YouTube',
      'Video Format': form.youtubeFormat || sourceMetadata.format || 'Video',
      'Product': stripFormulaPrefix_(otherProductsFinal),
      'Language': finalLanguage,
      'YouTube Series': form.youtubeSeries || sourceMetadata.seriesInferred || '',
      'Access Classification': sourceMetadata.privacyStatus || '',
      'SEOWords': stripFormulaPrefix_(form.seoKeywords) || '',
      'Description for SEO': stripFormulaPrefix_(form.descriptionForSeo) || '',
      'Journey Stage': stripFormulaPrefix_(form.journeyStage) || '',
      'Primary Topic': stripFormulaPrefix_(form.primaryTopic) || '',
      'Topic': Array.isArray(form.otherTopics) ? form.otherTopics.join(', ') : '',
      'Source Published Date': sourceMetadata.publishedAt,
      'YouTube Channel ID': sourceMetadata.channelId,
      'YouTube Playlist ID': '',
      'Livestream Event': form.youtubeLivestreamEvent || '',
      'Livestream Speakers': form.youtubeSpeakers || '',
      'Livestream Date': form.youtubeLiveDate || sourceMetadata.liveDate || '',
      'Live Status': sourceMetadata.liveBroadcastContent || '',
      'Source Metadata Checked Timestamp': submittedAt,
      'YouTube Captions Note': form.youtubeLanguageCaptions || '',
      'Translation Used?': '',
      'Taxonomy Mapping Notes': stripFormulaPrefix_(form.taxonomyMappingNotes) || ''
    };

    // Build row array in header order
    var row = headers.map(function(h) { return values[h] != null ? values[h] : ''; });

    // Write row
    sheet.appendRow(row);
    Logger.log('YouTube creator submission written. Number: ' + number + ', Global ID: ' + globalId + ', Video ID: ' + videoId);

    // Release lock before notification (notification failure should not block or duplicate)
    lock.releaseLock();

    // Send notification (failure does not throw or affect success)
    try {
      notifyYouTubeCreatorSubmission_(number, form, sourceMetadata);
    } catch (notifyError) {
      Logger.log('Notification failed but record saved: ' + notifyError.message);
    }

    return {
      success: true,
      message: 'YouTube submission received',
      number: number,
      globalId: globalId,
      videoId: videoId
    };

  } finally {
    try {
      lock.releaseLock();
    } catch (e) {
      // Lock may already be released
    }
  }
}

/**
 * Validate YouTube creator submission before writing
 */
function validateYouTubeSubmission_(form, videoId) {
  var errors = [];

  // Required fields
  if (!form.email || !form.email.trim()) errors.push('Email is required');
  if (!form.creatorName || !form.creatorName.trim()) errors.push('Creator Name is required');
  if (!form.creatorTeams || !form.creatorTeams.trim()) errors.push('Creator Team is required');
  if (!form.demoTitle || !form.demoTitle.trim()) errors.push('Video Title is required');
  if (!form.journeyStage || !form.journeyStage.trim()) errors.push('Journey Stage is required');
  if (!form.youtubeFormat || !form.youtubeFormat.trim()) errors.push('Video Format is required');
  if (!form.arcadeUrl || !form.arcadeUrl.trim()) errors.push('YouTube URL is required');

  // Conditional: Taxonomy Mapping Notes required when "Other" selected
  if (form.primaryTopic === 'Other' && (!form.taxonomyMappingNotes || !form.taxonomyMappingNotes.trim())) {
    errors.push('Taxonomy Mapping Notes required when Primary Topic is Other');
  }

  // CTA links: 0-3 allowed for YouTube
  var ctaCount = Array.isArray(form.ctaLinks) ? form.ctaLinks.filter(Boolean).length : (form.ctaLink ? 1 : 0);
  if (ctaCount > 3) {
    errors.push('Maximum 3 CTA links allowed');
  }

  // Requirements confirmation
  if (!form.requirementsConfirmed) {
    errors.push('You must confirm the submission requirements');
  }

  if (errors.length > 0) {
    throw new Error('Validation failed: ' + errors.join('; '));
  }
}

/**
 * Fetch source metadata from YouTube API
 */
function fetchYouTubeSourceMetadata_(videoId) {
  try {
    var response = YouTube.Videos.list('snippet,contentDetails,status,liveStreamingDetails', { id: videoId });
    if (!response || !response.items || !response.items.length) {
      throw new Error('YouTube API returned no results for video ID: ' + videoId);
    }

    var video = response.items[0];
    var snippet = video.snippet;
    var contentDetails = video.contentDetails;
    var status = video.status;
    var liveDetails = video.liveStreamingDetails;

    var publishedAt = snippet.publishedAt ? snippet.publishedAt.substring(0, 10) : '';
    var durationISO = contentDetails.duration || '';
    var duration = ytFormatDuration_(ytParseDuration_(durationISO));
    var quarter = ytGetQuarter_(publishedAt);
    var privacyStatus = status.privacyStatus || '';
    var liveBroadcastContent = snippet.liveBroadcastContent || 'none';
    var liveDate = liveDetails && liveDetails.scheduledStartTime ? liveDetails.scheduledStartTime.substring(0, 10) : '';

    // Detect format
    var format = detectYouTubeFormat_(liveBroadcastContent, '', true);

    // Infer series from title
    var title = snippet.title || '';
    var seriesPatterns = ['EP', 'Episode', 'Part', 'Chapter', 'Season'];
    var seriesInferred = '';
    for (var i = 0; i < seriesPatterns.length; i++) {
      if (title.indexOf(seriesPatterns[i]) > -1) {
        seriesInferred = 'Series (inferred from title)';
        break;
      }
    }

    return {
      title: title,
      description: snippet.description || '',
      channelTitle: snippet.channelTitle || '',
      channelId: snippet.channelId || '',
      publishedAt: publishedAt,
      publishedQuarter: quarter,
      duration: duration,
      privacyStatus: privacyStatus,
      liveBroadcastContent: liveBroadcastContent,
      liveDate: liveDate,
      format: format,
      seriesInferred: seriesInferred,
      defaultLanguage: snippet.defaultLanguage || snippet.defaultAudioLanguage || ''
    };
  } catch (e) {
    throw new Error('Failed to fetch YouTube source metadata: ' + e.message);
  }
}

/**
 * Verify source access and playback eligibility
 */
function verifyYouTubeSourceEligibility_(metadata) {
  // Block private videos (not accessible to public)
  if (metadata.privacyStatus === 'private') {
    throw new Error('Private videos cannot be submitted. Please change the video privacy setting to Public or Unlisted before submitting.');
  }

  // Note: Unlisted videos are allowed for internal content sharing
  // Note: Upcoming livestreams are allowed for pre-registration
}

/**
 * Send notification for YouTube creator submission
 * Integrates with existing notifyYouTubeViaWebhook_ pattern
 */
function notifyYouTubeCreatorSubmission_(number, form, sourceMetadata) {
  var webhookUrl = PropertiesService.getScriptProperties().getProperty('WORKFLOW_WEBHOOK_URL');
  var secret = PropertiesService.getScriptProperties().getProperty('AI_WORKFLOW_SECRET');

  if (!webhookUrl || !secret) {
    Logger.log('YouTube creator submission notification skipped: missing WORKFLOW_WEBHOOK_URL or AI_WORKFLOW_SECRET');
    return;
  }

  Logger.log('Calling YouTube creator submission webhook...');
  var resp = UrlFetchApp.fetch(webhookUrl, {
    method: 'post',
    contentType: 'application/json',
    headers: {
      Authorization: 'Bearer ' + ScriptApp.getOAuthToken()
    },
    payload: JSON.stringify({
      action: 'youtubeCreatorSubmission',
      secret: secret,
      number: number,
      title: form.demoTitle || sourceMetadata.title,
      creator: form.creatorName || '',
      creatorTeam: form.creatorTeams || '',
      destination: Array.isArray(form.distributionChannels) ? form.distributionChannels.join(', ') : '',
      youtubeUrl: form.arcadeUrl || ''
    }),
    muteHttpExceptions: true
  });
  Logger.log('YouTube creator submission webhook response: ' + resp.getContentText());
}
