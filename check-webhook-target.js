/**
 * Check Intake Webhook Target
 *
 * Run this in the Intake Apps Script console to verify which Hub deployment
 * receives webhook notifications from DEV submissions.
 */

function checkWebhookTarget() {
  const webhookUrl = PropertiesService.getScriptProperties().getProperty('WORKFLOW_WEBHOOK_URL');
  const secret = PropertiesService.getScriptProperties().getProperty('AI_WORKFLOW_SECRET');

  console.log('=== WEBHOOK CONFIGURATION ===');
  console.log('');
  console.log('WORKFLOW_WEBHOOK_URL:');
  console.log(webhookUrl || '(not set)');
  console.log('');
  console.log('AI_WORKFLOW_SECRET:');
  console.log(secret ? '(configured)' : '(not set)');
  console.log('');

  if (!webhookUrl) {
    console.log('⚠️  Webhook URL not configured');
    console.log('Submissions will NOT trigger Hub workflow processing');
    return;
  }

  // Parse deployment ID from URL
  const match = webhookUrl.match(/\/s\/([^\/]+)\/(dev|exec)/);
  if (!match) {
    console.log('⚠️  Unexpected webhook URL format');
    return;
  }

  const deploymentId = match[1];
  const endpoint = match[2];

  console.log('=== WEBHOOK TARGET ===');
  console.log('');
  console.log('Deployment ID: ' + deploymentId);
  console.log('Endpoint: /' + endpoint);
  console.log('');

  if (endpoint === 'dev') {
    console.log('✓ Points to @HEAD (DEV)');
    console.log('  → Hub Phase 1 code WILL process submissions');
    console.log('  → New fields SHOULD persist to Request_Master');
  } else {
    console.log('⚠️  Points to versioned deployment (@' + endpoint + ')');
    console.log('  → If production: Hub lacks Phase 1 code');
    console.log('  → New fields will NOT persist to Request_Master');
    console.log('');
    console.log('Known Hub deployments:');
    console.log('  DEV @HEAD:   AKfycbxvHiD1Xab3gsf0pYA-k5ZejnRyabPupv6gULcY4m21');
    console.log('  Production:  AKfycbw-i5dNh9DOHOyGuo9-pbfrQCazwImd48wfxTDD8wecsg4tk5h6yXGy25OJFx1F5COgsw');
  }

  console.log('');
  console.log('=== NEXT STEPS ===');
  console.log('');

  if (endpoint === 'dev') {
    console.log('1. Submit test form via Intake DEV');
    console.log('2. Verify Creator_Form_Raw has 4 new columns populated');
    console.log('3. Verify Request_Master has 4 new columns populated');
  } else {
    console.log('1. To test with DEV Hub, update webhook URL:');
    console.log('   PropertiesService.getScriptProperties().setProperty(');
    console.log('     "WORKFLOW_WEBHOOK_URL",');
    console.log('     "https://script.google.com/macros/s/AKfycbxvHiD1Xab3gsf0pYA-k5ZejnRyabPupv6gULcY4m21/dev"');
    console.log('   );');
    console.log('');
    console.log('2. Submit test form');
    console.log('3. Verify field persistence');
    console.log('4. Restore production webhook URL after testing');
  }
}

// Auto-run when file loaded in Apps Script console
checkWebhookTarget();
