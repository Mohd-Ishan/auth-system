import { useEffect, useRef, useState } from 'react';
import BackgroundFX from './BackgroundFX';

/**
 * Renders a fullscreen background from one config object — switch between
 * image and video by changing `background.type`, nothing else.
 *
 *   background={{ type: 'image', src: '/backgrounds/forest.jpg' }}
 *   background={{ type: 'video', src: '/backgrounds/night.mp4', loop, muted, autoplay, playsInline, playbackRate }}
 *
 * BackgroundFX (the animated gradient/particle field) always renders first,
 * underneath — if `background` is omitted, or the image/video fails to load,
 * the page still looks intentional instead of blank.
 */
export default function BackgroundMedia({ background, overlay }) {
  const videoRef = useRef(null);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [background?.src]);

  useEffect(() => {
    if (background?.type === 'video' && videoRef.current && background.playbackRate) {
      videoRef.current.playbackRate = background.playbackRate;
    }
  }, [background]);

  const {
    color = '#000000',
    opacity = 0.45,
    blur = 0,
    gradient = true,
  } = overlay || {};

  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden bg-void">
      <BackgroundFX />

      {background?.type === 'image' && !imageFailed && (
        <img
          src={background.src}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          loading="eager"
          onError={() => setImageFailed(true)}
        />
      )}

      {background?.type === 'video' && (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          src={background.src}
          loop={background.loop ?? true}
          muted={background.muted ?? true}
          autoPlay={background.autoplay ?? true}
          playsInline={background.playsInline ?? true}
        />
      )}

      {/* color wash */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: color,
          opacity,
          backdropFilter: blur ? `blur(${blur}px)` : undefined,
          WebkitBackdropFilter: blur ? `blur(${blur}px)` : undefined,
        }}
      />

      {/* bottom-heavy gradient for card contrast */}
      {gradient && (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.55)_100%)]" />
      )}
    </div>
  );
}
