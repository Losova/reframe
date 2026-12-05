import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_FPS,
  DEFAULT_STAGE,
  describeStageFocus,
  normalizeFps,
  normalizeProjectStage
} from './animation.js';
import { buildTranslationPrompt, translateNoteOffline } from './openai.js';

test('normalizeProjectStage keeps known stages and defaults the rest', () => {
  assert.equal(normalizeProjectStage('polish'), 'polish');
  assert.equal(normalizeProjectStage('final cut'), DEFAULT_STAGE);
  assert.equal(normalizeProjectStage(undefined), DEFAULT_STAGE);
});

test('normalizeFps accepts sane frame rates and rejects nonsense', () => {
  assert.equal(normalizeFps('24'), 24);
  assert.equal(normalizeFps(29.97), 29.97);
  assert.equal(normalizeFps('23.976'), 23.976);
  assert.equal(normalizeFps('0'), DEFAULT_FPS);
  assert.equal(normalizeFps('9999'), DEFAULT_FPS);
  assert.equal(normalizeFps('fast'), DEFAULT_FPS);
  assert.equal(normalizeFps(null), DEFAULT_FPS);
});

test('every stage has a review focus description', () => {
  for (const stage of ['storyboard', 'animatic', 'blocking', 'spline', 'polish', 'lighting', 'render']) {
    assert.ok(describeStageFocus(stage).length > 20);
  }
});

test('translation prompt includes the stage and animation vocabulary', () => {
  const prompt = buildTranslationPrompt('blocking');

  assert.match(prompt, /blocking stage/);
  assert.match(prompt, /anticipation/);
  assert.match(prompt, /follow through/);
});

test('offline translation mentions the current stage', () => {
  const translation = translateNoteOffline({
    noteText: 'Make it pop',
    stage: 'spline'
  });

  assert.ok(translation.actions.some((action) => action.includes('spline')));
});
