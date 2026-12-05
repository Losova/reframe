import { describe, expect, it } from 'vitest';
import {
  formatFrame,
  frameToSeekTime,
  getStage,
  timeToFrame,
  totalFrames
} from './animation.js';

describe('frame math', () => {
  it('maps times to zero based frame numbers', () => {
    expect(timeToFrame(0, 24)).toBe(0);
    expect(timeToFrame(1, 24)).toBe(24);
    expect(timeToFrame(0.5, 24)).toBe(12);
  });

  it('does not drop a frame when a time lands on a boundary', () => {
    expect(timeToFrame(3 / 24, 24)).toBe(3);
    expect(timeToFrame(7 / 30, 30)).toBe(7);
  });

  it('round trips frames through a mid frame seek time', () => {
    for (const fps of [12, 24, 25, 30, 60]) {
      for (const frame of [0, 1, 17, 119]) {
        expect(timeToFrame(frameToSeekTime(frame, fps), fps)).toBe(frame);
      }
    }
  });

  it('falls back to 24 fps when the frame rate is missing', () => {
    expect(timeToFrame(1, undefined)).toBe(24);
    expect(timeToFrame(1, 0)).toBe(24);
  });

  it('formats frame labels and counts total frames', () => {
    expect(formatFrame(7)).toBe('F007');
    expect(formatFrame(1234)).toBe('F1234');
    expect(totalFrames(2, 24)).toBe(48);
    expect(totalFrames(NaN, 24)).toBe(0);
  });
});

describe('stages', () => {
  it('returns a known stage and falls back to blocking', () => {
    expect(getStage('polish').label).toBe('Polish');
    expect(getStage('mystery').id).toBe('blocking');
  });
});
