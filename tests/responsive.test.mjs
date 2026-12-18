import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getDisplayNameFromEmail,
  getHorizontalPadding,
} from '../src/utils/responsive.js';

test('getHorizontalPadding adapts cleanly across small, standard, and large viewports', () => {
  assert.equal(getHorizontalPadding(360), 12);
  assert.equal(getHorizontalPadding(390), 16);
  assert.equal(getHorizontalPadding(412), 16);
  assert.equal(getHorizontalPadding(520), 24);
});

test('getDisplayNameFromEmail formats worker names cleanly and falls back safely', () => {
  assert.equal(
    getDisplayNameFromEmail('nagaraj.benchamatti@gmail.com'),
    'Nagaraj Benchamatti'
  );
  assert.equal(getDisplayNameFromEmail('qa-crud-test@example.com'), 'Qa Crud Test');
  assert.equal(getDisplayNameFromEmail(''), 'Gig Worker');
  assert.equal(getDisplayNameFromEmail(null), 'Gig Worker');
});
