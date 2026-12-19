import test from 'node:test'
import assert from 'node:assert/strict'
import { storageKeys } from '../src/shared/lib/storageKeys.ts'

test('default build preserves existing local storage keys', () => {
  for (const scope of [undefined, '', 'local']) {
    assert.equal(storageKeys(scope).auth, 'cogoal-auth')
    assert.equal(storageKeys(scope).readInvitations(7), 'cogoal:invitations:read:7')
  }
})

test('sessions and read invitations stay separate when account IDs overlap', () => {
  const local = storageKeys('local')
  const cloud = storageKeys('neon')
  assert.notEqual(local.auth, cloud.auth)
  assert.notEqual(local.readInvitations(7), cloud.readInvitations(7))
  assert.notEqual(cloud.readInvitations(7), cloud.readInvitations(8))
})
