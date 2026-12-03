/**
 * DEV Environment Target Verification (Read-Only)
 *
 * Verifies target spreadsheet and webhook configuration without performing writes or sends.
 */

function checkTargetEnvironment() {
  Logger.log('=== DEV ENVIRONMENT TARGET VERIFICATION ===\n');

  // 1. Check Script Properties
  const props = PropertiesService.getScriptProperties();
  const masterId = props.getProperty('MASTER_SPREADSHEET_ID');
  const webhookUrl = props.getProperty('WORKFLOW_WEBHOOK_URL');
  const aiSecret = props.getProperty('AI_WORKFLOW_SECRET');

  Logger.log('Script Properties:');
  Logger.log('  MASTER_SPREADSHEET_ID: ' + (masterId ? masterId : '(not set)'));
  Logger.log('  WORKFLOW_WEBHOOK_URL: ' + (webhookUrl ? webhookUrl.substring(0, 50) + '...' : '(not set)'));
  Logger.log('  AI_WORKFLOW_SECRET: ' + (aiSecret ? '***SET***' : '(not set)'));
  Logger.log('');

  if (!masterId) {
    Logger.log('⚠️ WARNING: MASTER_SPREADSHEET_ID not configured. Submissions will fail.\n');
    return;
  }

  // 2. Check target spreadsheet access (read-only)
  try {
    const ss = SpreadsheetApp.openById(masterId);
    const ssName = ss.getName();
    const ssUrl = ss.getUrl();

    Logger.log('Target Spreadsheet:');
    Logger.log('  Name: ' + ssName);
    Logger.log('  URL: ' + ssUrl);
    Logger.log('');

    // 3. Check YouTube_Responses sheet exists
    const ytSheet = ss.getSheetByName(YOUTUBE_RESPONSES_SHEET);
    if (!ytSheet) {
      Logger.log('⚠️ WARNING: YouTube_Responses sheet not found in target spreadsheet.\n');
      return;
    }

    const lastRow = ytSheet.getLastRow();
    const lastCol = ytSheet.getLastColumn();

    Logger.log('YouTube_Responses Sheet:');
    Logger.log('  Last Row: ' + lastRow);
    Logger.log('  Last Column: ' + lastCol);

    // 4. Verify header schema (read first row)
    const headers = ytSheet.getRange(1, 1, 1, lastCol).getValues()[0];
    Logger.log('  Headers: ' + headers.length + ' columns');
    Logger.log('  First 10: ' + headers.slice(0, 10).join(', '));
    Logger.log('');

    // 5. Check webhook target
    Logger.log('Webhook Configuration:');
    if (!webhookUrl) {
      Logger.log('  ⚠️ WARNING: WORKFLOW_WEBHOOK_URL not set. Notifications will be skipped.\n');
    } else {
      const isLive = webhookUrl.indexOf('hooks.slack.com') > -1 || webhookUrl.indexOf('prod') > -1;
      Logger.log('  Target: ' + (isLive ? '⚠️ LIVE webhook' : 'Development webhook'));
      Logger.log('  URL: ' + webhookUrl.substring(0, 50) + '...');
      Logger.log('');
    }

    // 6. Summary
    Logger.log('=== VERIFICATION SUMMARY ===');
    Logger.log('✓ Script Properties configured');
    Logger.log('✓ Target spreadsheet accessible: ' + ssName);
    Logger.log('✓ YouTube_Responses sheet exists (' + lastRow + ' rows)');

    if (ssName.toLowerCase().indexOf('test') === -1 && ssName.toLowerCase().indexOf('dev') === -1) {
      Logger.log('\n⚠️ WARNING: Spreadsheet name does not contain "test" or "dev"');
      Logger.log('⚠️ This may be the PRODUCTION repository.');
      Logger.log('⚠️ DEV submissions will write to this live sheet.');
    } else {
      Logger.log('\n✓ Spreadsheet appears to be a test/dev environment');
    }

    if (webhookUrl && (webhookUrl.indexOf('hooks.slack.com') > -1 || webhookUrl.indexOf('prod') > -1)) {
      Logger.log('\n⚠️ WARNING: Webhook URL appears to target LIVE Slack/production');
      Logger.log('⚠️ DEV submissions will send real notifications.');
    } else if (webhookUrl) {
      Logger.log('✓ Webhook appears to be a development endpoint');
    }

    Logger.log('\n=== END VERIFICATION ===');

  } catch (e) {
    Logger.log('❌ ERROR accessing target spreadsheet: ' + e.message);
    Logger.log('   Spreadsheet ID: ' + masterId);
  }
}
