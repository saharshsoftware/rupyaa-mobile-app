/**
 * Smoke-check for OTA freeRASP overlay fix (no device required).
 * Run: node scripts/verify-freerasp-bootstrap-fix.js
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function read(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

const deviceSecurity = read('src/types/deviceSecurity.ts');
assert.ok(
  deviceSecurity.includes('SECURITY_SDK_NOT_INITIALIZED'),
  'Expected SECURITY_SDK_NOT_INITIALIZED in deviceSecurity types'
);
assert.ok(
  !deviceSecurity.includes('SECURITY_MONITOR_NOT_STARTED'),
  'Legacy SECURITY_MONITOR_NOT_STARTED should be removed'
);

const classification = read('src/services/security/securityThreatClassification.ts');
assert.ok(
  classification.includes("'SECURITY_SDK_NOT_INITIALIZED'"),
  'SDK init threat must be in LOG_ONLY set'
);

const guard = read('src/services/security/freeRaspBootstrapGuard.ts');
assert.ok(
  guard.includes('shouldBlockJourneyForBootstrapFailure'),
  'Bootstrap guard must gate on threat action'
);
assert.ok(
  guard.includes("resolveSecurityThreatAction(threat) !== 'log_only'"),
  'Journey must not block when bootstrap failure is log_only'
);

const service = read('src/services/security/deviceSecurityService.ts');
assert.ok(
  service.includes('resolveBootstrapForJourneyEntry'),
  'Loan journey must use bootstrap resolution'
);
assert.ok(
  service.includes("resolveSecurityThreatAction(threat) === 'log_only'"),
  'recordJourneyBlockingThreat must skip overlay for log_only threats'
);

const prodEnv = read('.env.production');
const freeraspMatch = prodEnv.match(
  /EXPO_PUBLIC_FREERASP_ANDROID_CERT_HASHES_B64=(["']?)([^"'\n]+)\1/
);
assert.ok(freeraspMatch, '.env.production must define EXPO_PUBLIC_FREERASP_ANDROID_CERT_HASHES_B64');
const hash = freeraspMatch[2].trim();
assert.equal(hash.length, 44, 'Play signing hash should be 44-char Base64 SHA-256');

console.log('verify-freerasp-bootstrap-fix: all static checks passed');
console.log(`  FREERASP hash present in .env.production (${hash.slice(0, 6)}…)`);