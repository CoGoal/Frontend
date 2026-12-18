import test from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_FILTERS, feedPath } from '../src/pages/feed/model/filters.ts'
import { moneyInput, rubles } from '../src/shared/lib/money.ts'
import { matchesFilter } from '../src/entities/goal/model/filters.ts'

test('feed preserves zero-based pages and omits empty filters', () => {
  assert.equal(feedPath(DEFAULT_FILTERS, 0), '/goals?page=0&size=12&sort=deadline_asc')
})

test('feed encodes username, category, sort and time range on the server', () => {
  const path = feedPath({
    ...DEFAULT_FILTERS, search: ' @alex_1 ', deadline: 'week', deposit: 'medium', sort: 'newest',
  }, 2, 7)
  assert.deepEqual(Object.fromEntries(new URLSearchParams(path.split('?')[1])), {
    search: 'alex_1', categoryId: '7', withinDays: '7', depositRange: 'medium',
    sort: 'created_desc', page: '2', size: '12',
  })
  assert.match(feedPath({ ...DEFAULT_FILTERS, search: 'A & B' }, 0), /search=A\+%26\+B/)
})

test('deposits keep both decimal places and the full precision of the API', () => {
  assert.equal(moneyInput(' 00100,5 '), '100.50')
  assert.equal(moneyInput('0.01'), '0.01')
  assert.equal(moneyInput('99999999999999999.99'), '99999999999999999.99')
  assert.equal(rubles('1300.75'), '1\u00a0300,75\u00a0₽')
  for (const bad of ['', '-50', '0', '0,00', '1.009', '2e3', '999999999999999999']) {
    assert.equal(moneyInput(bad), null)
  }
})

test('cancelled goals stay in history and disappear from active pacts', () => {
  const goal = { partners: ['ivan'], status: 'CANCELLED', completed: false }
  assert.equal(matchesFilter(goal, 'all'), true)
  assert.equal(matchesFilter(goal, 'inPact'), false)
  assert.equal(matchesFilter({ ...goal, status: 'ACTIVE' }, 'inPact'), true)
})
