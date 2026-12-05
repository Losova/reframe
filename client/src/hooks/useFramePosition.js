import { useEffect, useState } from 'react';
import { timeToFrame } from '../lib/animation.js';

// Tracks the current frame number of a video element. While the video plays it
// follows the display refresh, and it also updates on seeks and pauses.
export function useFramePosition(videoRef, fps) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const video = videoRef.current;

    if (!video) {
      return undefined;
    }

    let rafId = 0;

    function update() {
      setFrame(timeToFrame(video.currentTime, fps));
    }

    function tick() {
      update();

      if (!video.paused && !video.ended) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function handlePlay() {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(tick);
    }

    const syncEvents = ['seeked', 'pause', 'loadedmetadata', 'timeupdate', 'ended'];

    video.addEventListener('play', handlePlay);
    syncEvents.forEach((eventName) => video.addEventListener(eventName, update));
    update();

    return () => {
      window.cancelAnimationFrame(rafId);
      video.removeEventListener('play', handlePlay);
      syncEvents.forEach((eventName) => video.removeEventListener(eventName, update));
    };
  }, [fps, videoRef]);

  return frame;
}
