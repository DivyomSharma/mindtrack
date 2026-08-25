import assert from 'assert';
import { hashPassword, verifyPassword } from './crypto.js';
import { encryptSession, decryptSession } from './auth.js';
import { analyzeJournalEntry } from './ai.js';

async function runTests() {
  console.log('--- RUNNING MINIMAL SELF CHECK ---');

  // Test 1: Crypto Hashing
  console.log('Testing Password Crypto...');
  const pass = 'StudentPassword123!';
  const hashed = hashPassword(pass);
  assert.ok(hashed.includes(':'), 'Hash should contain salt-hash separator');
  assert.ok(verifyPassword(pass, hashed), 'Password verification failed for correct password');
  assert.ok(!verifyPassword('wrongpass', hashed), 'Password verification succeeded for incorrect password');
  console.log('✓ Password Crypto verified.');

  // Test 2: Session Encryption
  console.log('Testing Session Encryption...');
  const sessionData = { userId: 42, name: 'Alice', email: 'alice@college.edu' };
  const token = encryptSession(sessionData);
  const decrypted = decryptSession(token);
  assert.ok(decrypted, 'Decryption returned null');
  assert.strictEqual(decrypted.userId, 42, 'Decrypted userId mismatch');
  assert.strictEqual(decrypted.name, 'Alice', 'Decrypted name mismatch');
  assert.strictEqual(decrypted.email, 'alice@college.edu', 'Decrypted email mismatch');
  console.log('✓ Session Encryption verified.');

  // Test 3: AI Journal Sentiment Keywords
  console.log('Testing Journal Analysis...');
  const stressText = 'I am extremely stressed out about my upcoming math exams and assignments!';
  const stressAnalysis = await analyzeJournalEntry(stressText);
  assert.ok(stressAnalysis.signals.includes('Stress'), 'Should detect Stress');
  assert.ok(stressAnalysis.signals.includes('Academic Pressure'), 'Should detect Academic Pressure');
  assert.ok(stressAnalysis.summary.includes('academic pressure'), 'Summary should mention academic pressure');
  console.log('✓ Journal Analysis verified.');

  console.log('--- ALL SELF-CHECKS PASSED ---');
}

runTests().catch((err) => {
  console.error('Self check failed!', err);
  process.exit(1);
});
