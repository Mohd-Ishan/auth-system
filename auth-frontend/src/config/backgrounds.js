/**
 * Reusable background preset library.
 *
 * Usage:
 *   import { backgrounds } from '../config/backgrounds';
 *   <AuthLayout background={backgrounds.forest}>
 *
 * Add your own real assets under /public/backgrounds/ and either edit the
 * presets below or pass a one-off object with the same shape directly:
 *   <AuthLayout background={{ type: 'image', src: '/backgrounds/custom.jpg' }}>
 *
 * Video presets accept any of: loop, muted, autoplay, playsInline, playbackRate.
 * All default to true (loop/muted/autoplay/playsInline) except playbackRate (1),
 * and can be overridden per-preset or per-call.
 */
export const backgrounds = {
  forest: {
    type: 'image',
    src: '/backgrounds/images.jpeg',
  },
  mountains: {
    type: 'image',
    src: '/backgrounds/images.jpeg',
  },
  city: {
    type: 'image',
    src: '/backgrounds/city.jpg',
  },
  cyber: {
    type: 'video',
    src: '/backgrounds/video1.mp4',
    loop: true,
    muted: true,
    autoplay: true,
    playsInline: true,
    playbackRate: 0.85,
  },
};

/** Used whenever a page doesn't pass an explicit `background` prop. */
export const defaultBackground = backgrounds.cyber;
