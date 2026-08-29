/**
 * Reusable overlay preset library — sits between the background media and
 * the auth card to keep text readable regardless of what's underneath.
 *
 * Usage:
 *   import { overlays } from '../config/overlay';
 *   <AuthLayout overlay={overlays.cinematic}>
 *
 * Shape: { color, opacity, blur, gradient }
 *   color:    any CSS color, tinting the overlay
 *   opacity:  0–1, how strong the color wash is
 *   blur:     px of backdrop-blur applied over the media
 *   gradient: adds a bottom-heavy dark gradient (helps card contrast) when true
 */
export const overlays = {
  cinematic: { color: '#000000', opacity: 0.45, blur: 10, gradient: true },
  subtle: { color: '#000000', opacity: 0.25, blur: 4, gradient: true },
  none: { color: '#000000', opacity: 0, blur: 0, gradient: false },
};

export const defaultOverlay = overlays.cinematic;
