import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rulesPath = path.resolve(currentDir, '..', 'firestore.rules');
const rulesContent = fs.readFileSync(rulesPath, 'utf8');

test('firestore.rules uses Rules v2 and default-deny catch-all', () => {
  assert.match(rulesContent, /rules_version\s*=\s*'2';/);
  assert.match(
    rulesContent,
    /match\s+\/\{document=\*\*\}\s*\{\s*allow\s+read,\s*write:\s*if\s+false;\s*\}/
  );
});

test('firestore.rules scopes both users/{userId} and tasks/{taskId} to authenticated owner', () => {
  assert.match(rulesContent, /match\s+\/users\/\{userId\}/);
  assert.match(rulesContent, /match\s+\/tasks\/\{taskId\}/);
  assert.match(rulesContent, /request\.auth\s*!=\s*null/);
  assert.match(rulesContent, /request\.auth\.uid\s*==\s*userId/);
});

test('firestore.rules enforces exact 7 stored task fields (excluding path key id) and immutable createdAt', () => {
  for (const field of [
    "'title'",
    "'description'",
    "'dueDate'",
    "'priority'",
    "'completed'",
    "'createdAt'",
    "'updatedAt'",
  ]) {
    assert.ok(
      rulesContent.includes(field),
      `Expected firestore.rules to enforce field ${field}`
    );
  }
  assert.ok(
    !rulesContent.includes("'id',"),
    'Task document schema must NOT require an id field inside document data'
  );
  assert.match(
    rulesContent,
    /request\.resource\.data\.createdAt\s*==\s*resource\.data\.createdAt/
  );
});
