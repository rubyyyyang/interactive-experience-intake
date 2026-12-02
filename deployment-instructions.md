# Manual Deployment Instructions for Commit 06d2fe5

## Current State
- Deployed HEAD: commit d256ce7 (has GlobalHeader but missing Hub URL fix)
- Target: commit 06d2fe5 (adds Hub DEV URL detection)
- clasp push consistently fails or skips due to state corruption

## Key Differences Between d256ce7 and 06d2fe5

### Code.js Hub URL Detection (Lines ~8-10)
**Current (d256ce7):** Missing hubBaseUrl variable and template assignment
**Target (06d2fe5):** 
```javascript
  const hubBaseUrl = isDev
    ? 'https://script.google.com/a/macros/redhat.com/s/AKfycbxvHiD1Xab3gsf0pYA-k5ZejnRyabPupv6gULcY4m21/dev'
    : 'https://script.google.com/a/macros/redhat.com/s/AKfycbw-i5dNh9DOHOyGuo9-pbfrQCazwImd48wfxTDD8wecsg4tk5h6yXGy25OJFx1F5COgsw/exec';
```

### Code.js Template Assignment (Line ~15, ~24)
**Add after template creation:**
```javascript
template.hubBaseUrl = hubBaseUrl;
```

## Files to Check
Run these commands to see exact changes needed:

```bash
cd /Users/rubyyang/arcade-intake-app
git diff d256ce7..06d2fe5 Code.js
git diff d256ce7..06d2fe5 tests/cross-app-navigation.test.js
```

## Verification After Deployment
1. Pull deployed HEAD with clasp
2. Check Code.js contains Hub DEV URL: AKfycbxvHiD1Xab3gsf0pYA-k5ZejnRyabPupv6gULcY4m21/dev
3. Verify template.hubBaseUrl assignment exists
4. Run Package 2B tests
