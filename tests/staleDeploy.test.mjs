import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isStaleDeployError, mayReload } from '../lib/staleDeploy.ts';

test('spots the error a page from an older version gets', () => {
  const e = new Error('Server Action "40c895212e87" was not found on the server. \nRead more: https://nextjs.org/docs/messages/failed-to-find-server-action');
  assert.equal(isStaleDeployError(e), true);
  assert.equal(isStaleDeployError(Object.assign(new Error('x'), { name: 'UnrecognizedActionError' })), true);
  assert.equal(isStaleDeployError(new Error('Could not start')), false);
  assert.equal(isStaleDeployError(null), false);
  assert.equal(isStaleDeployError('text'), false);
});

test('reloads by itself at most once in 30 seconds', () => {
  const now = 1_000_000;
  assert.equal(mayReload(null, now), true);
  assert.equal(mayReload('junk', now), true);
  assert.equal(mayReload(String(now - 5_000), now), false);
  assert.equal(mayReload(String(now - 31_000), now), true);
  assert.equal(mayReload(String(now + 60_000), now), true); // clock moved back
});
