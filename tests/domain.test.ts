import test from 'node:test';
import assert from 'node:assert/strict';
import { runDomainTestSuite } from '../src/domain/testSuite';

const cases = runDomainTestSuite();

for (const tc of cases) {
  test(`${tc.name} (${tc.id})`, () => {
    assert.equal(tc.pass, true, `Expected ${tc.expected} but got ${tc.actual}`);
  });
}
