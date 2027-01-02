import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createAuthLimiter,
  createAuthRateLimitKey,
  WindowLimiter,
  type RateLimiterStore,
} from '../src/controls.js';

test('limiter bounds requests and recovers at the window boundary', () => {
  const limiter: RateLimiterStore = new WindowLimiter(2, 1000, 2);
  assert.equal(limiter.allow('a', 0), true);
  assert.equal(limiter.allow('a', 1), true);
  assert.equal(limiter.allow('a', 2), false);
  assert.equal(limiter.allow('a', 1000), true);
});
test('limiter bounds key storage without allowing evictions to bypass limits', () => {
  const limiter = new WindowLimiter(1, 1000, 2);
  assert.equal(limiter.allow('a', 0), true);
  assert.equal(limiter.allow('b', 0), true);
  assert.equal(limiter.allow('c', 0), false);
  assert.equal(limiter.allow('a', 1), false);
  assert.equal(limiter.allow('c', 1001), true);
});
test('auth rate limit key hashes normalized email without storing raw PII', () => {
  const keyA = createAuthRateLimitKey('127.0.0.1', '  Owner@Example.COM ');
  const keyB = createAuthRateLimitKey('127.0.0.1', 'owner@example.com');
  const keyC = createAuthRateLimitKey('127.0.0.2', 'owner@example.com');
  assert.equal(keyA, keyB);
  assert.notEqual(keyA, keyC);
  assert.ok(!keyA.toLowerCase().includes('owner@example.com'));
  assert.ok(!keyA.toLowerCase().includes('example.com'));
  const limiter = createAuthLimiter(2, 60_000);
  assert.equal(limiter.allow(keyA, 0), true);
  assert.equal(limiter.allow(keyA, 1), true);
  assert.equal(limiter.allow(keyA, 2), false);
  assert.equal(limiter.allow(keyC, 2), true);
});
