import test from 'node:test'
import assert from 'node:assert/strict'
import { sumDeposits } from '../src/shared/lib/money.ts'
import { terminationState } from '../src/entities/pact/model/termination.ts'
import { pendingReviews, reportTarget } from '../src/entities/pact/model/checkins.ts'

const pact = {
  status: 'ACTIVE',
  myParticipantId: 12,
  participants: [{ participantId: 12, status: 'ACTIVE' }, { participantId: 34, status: 'ACTIVE' }],
  termination: { canTerminate: true, votedParticipantIds: [], requiredVotes: 2 },
  goal: { milestones: [] },
  recentCheckIns: [],
}

test('deposits sum exactly even above the safe integer limit', () => {
  assert.equal(sumDeposits([]), '0\u00a0₽')
  assert.equal(sumDeposits(['1.99', '0.02']), '2,01\u00a0₽')
  assert.equal(sumDeposits(['99999999999999999.89', '0.10']).replaceAll('\u00a0', ''), '99999999999999999,99₽')
})

test('voting distinguishes my vote from a partner vote and respects the server lock', () => {
  const state = (ids, allowed = true) => terminationState({
    ...pact, termination: { ...pact.termination, votedParticipantIds: ids, canTerminate: allowed },
  })
  assert.equal(state([]).canRequest, true)
  assert.equal(state([12]).kind, 'waiting')
  assert.equal(state([34]).from.participantId, 34)
  assert.deepEqual(state([34], false), { kind: 'none', canRequest: false })
})

test('a pending report cannot be resubmitted, and only eligible partner reports appear', () => {
  const mine = { participantId: 12, status: 'PENDING', milestone: null, attemptNumber: 1 }
  const partner = { ...mine, participantId: 34, canReview: true }
  const details = { ...pact, recentCheckIns: [mine, partner, { ...partner, canReview: false }] }
  assert.equal(reportTarget(details), null)
  assert.deepEqual(pendingReviews(details), [partner])
  assert.equal(reportTarget({ ...pact, status: 'AWAITING_DEPOSITS' }), null)
})

test('a rejected report allows a retry until the third rejection', () => {
  const retry = attemptNumber => reportTarget({
    ...pact, recentCheckIns: [{ participantId: 12, status: 'REJECTED', milestone: null, attemptNumber }],
  })
  assert.equal(retry(2).rejected.attemptNumber, 2)
  assert.equal(retry(3), null)
})
