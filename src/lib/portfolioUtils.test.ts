import test from 'node:test';
import assert from 'node:assert/strict';
import { PORTFOLIO_PROJECTS, WHATSAPP_CONFIG } from './portfolioData';
import {
  buildWhatsAppUrl,
  computeCardScale,
  computeCardTargetScale,
  computeCharOpacity,
  computePointerTarget,
  filterProjectsByCategory,
} from './portfolioUtils';

test('buildWhatsAppUrl generates exact wa.me link with default and custom encoded messages', () => {
  const defaultUrl = buildWhatsAppUrl();
  assert.ok(defaultUrl.startsWith(`${WHATSAPP_CONFIG.baseUrl}?text=`));
  assert.equal(
    decodeURIComponent(defaultUrl.split('?text=')[1]),
    WHATSAPP_CONFIG.defaultMessage,
  );

  const serviceUrl = buildWhatsAppUrl('Hi Mani! Need Website Design.');
  assert.equal(
    serviceUrl,
    'https://wa.me/919390953916?text=Hi%20Mani!%20Need%20Website%20Design.',
  );
});

test('filterProjectsByCategory returns all 5 categories for All and narrows cleanly per category', () => {
  const all = filterProjectsByCategory(PORTFOLIO_PROJECTS, 'All');
  assert.equal(all.length, 5);

  const weddings = filterProjectsByCategory(
    PORTFOLIO_PROJECTS,
    'MK Wedding Studio',
  );
  assert.equal(weddings.length, 1);
  assert.equal(weddings[0].category, 'MK Wedding Studio');

  const videos = filterProjectsByCategory(
    PORTFOLIO_PROJECTS,
    'AI Promotional Videos',
  );
  assert.equal(videos.length, 1);
  assert.equal(videos[0].category, 'AI Promotional Videos');
});

test('computePointerTarget normalizes cursor coordinates to clamped [-1, 1] range', () => {
  const rect = { left: 100, top: 50, width: 1000, height: 800 };
  const center = computePointerTarget(600, 450, rect);
  assert.equal(center.x, 0);
  assert.equal(center.y, 0);

  const farRightBottom = computePointerTarget(2500, 2000, rect);
  assert.equal(farRightBottom.x, 1);
  assert.equal(farRightBottom.y, 1);

  const farLeftTop = computePointerTarget(-200, -100, rect);
  assert.equal(farLeftTop.x, -1);
  assert.equal(farLeftTop.y, -1);
});

test('computeCharOpacity reveals characters smoothly and reversibly', () => {
  assert.ok(Math.abs(computeCharOpacity(0, 0, 10) - 0.22) < 1e-9);
  assert.ok(Math.abs(computeCharOpacity(0.1, 0, 10) - 1) < 1e-9);
  assert.ok(Math.abs(computeCharOpacity(0.1, 5, 10) - 0.22) < 1e-9);
});

test('computeCardScale shrinks earlier stacked cards smoothly as next cards arrive', () => {
  assert.ok(Math.abs(computeCardTargetScale(0, 5, 0.025) - 0.9) < 1e-9);
  assert.equal(computeCardTargetScale(4, 5, 0.025), 1);
  assert.equal(computeCardScale(0, 0, 5, 0.025), 1);
  assert.ok(Math.abs(computeCardScale(0.5, 0, 5, 0.025) - 0.95) < 1e-9);
});
