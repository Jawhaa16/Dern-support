const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateJobPriority } = require('../utils/priority');
const { calculateAvailable, getPartStatus } = require('../utils/inventory');

test('UT01 priority formula returns 23 for urgency 3, impact 2 and 7 waiting days', () => {
  const now = new Date('2026-12-29T12:00:00.000Z');
  const created = new Date('2026-12-22T12:00:00.000Z');
  const score = calculateJobPriority({ urgency: 3, impact: 2, created_at: created.toISOString() }, now);
  assert.equal(score, 23);
});

test('UT01 priority formula caps waiting score at 5', () => {
  const now = new Date('2027-01-10T12:00:00.000Z');
  const score = calculateJobPriority({ urgency: 1, impact: 1, created_at: '2026-10-01T00:00:00.000Z' }, now);
  assert.equal(score, 12);
});

test('UT04 available stock equals physical minus reserved', () => {
  assert.equal(calculateAvailable(10, 3), 7);
});

test('UT04 exact minimum stock is normal, below minimum is low', () => {
  assert.equal(getPartStatus({ physical_stock: 10, minimum_stock: 7 }, 3), 'In Stock');
  assert.equal(getPartStatus({ physical_stock: 10, minimum_stock: 7 }, 4), 'Low Stock');
});

test('UT04 fully reserved and out of stock statuses are distinct', () => {
  assert.equal(getPartStatus({ physical_stock: 5, minimum_stock: 1 }, 5), 'Fully Reserved');
  assert.equal(getPartStatus({ physical_stock: 0, minimum_stock: 1 }, 0), 'Out of Stock');
});
