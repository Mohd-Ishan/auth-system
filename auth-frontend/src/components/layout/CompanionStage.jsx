import { Suspense, lazy, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

const Model3D = lazy(() => import('./Model3D'));

/**
 * Drop-in mount point for a real 2D/3D anime character asset.
 *
 * Pass a `character` object to control what renders:
 *   { type: 'image',  src: '/characters/nova-idle.webp' }
 *   { type: 'lottie', src: '/characters/nova-idle.lottie' }   // or .json
 *   { type: 'model',  src: '/characters/nova.glb' }            // GLB/GLTF, lazy-loaded
 *
 * Omit `character` (or pass nothing) to keep the built-in animated SVG placeholder.
 * For backward compatibility, a bare `src` string prop is still treated as an image.
 *
 * `excited` is driven by the parent page (e.g. true while the user hovers the
 * primary CTA) so the character visibly reacts to what's happening in the form.
 */
export default function CompanionStage({ character, src, alt = 'Companion character', excited = false }) {
  const wrapperRef = useRef(null);
  const resolved = character || (src ? { type: 'image', src } : null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 60, damping: 14 });
  const springY = useSpring(rawY, { stiffness: 60, damping: 14 });

  const rotateY = useTransform(springX, [-1, 1], [-10, 10]);
  const rotateX = useTransform(springY, [-1, 1], [8, -8]);
  const translateX = useTransform(springX, [-1, 1], [-14, 14]);
  const translateY = useTransform(springY, [-1, 1], [-8, 8]);

  useEffect(() => {
    const handleMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      rawX.set(nx);
      rawY.set(ny);
    };
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, [rawX, rawY]);

  // 3D models manage their own render loop / camera, so they skip the
  // breathing+parallax wrapper (which would fight the canvas) and instead
  // get their idle motion and mouse reaction inside Model3D itself.
  if (resolved?.type === 'model') {
    return (
      <div ref={wrapperRef} className="relative h-full min-h-[320px] w-full">
        <StageGlow excited={excited} />
        <Suspense fallback={<StageGlow excited={excited} />}>
          <Model3D src={resolved.src} excited={excited} />
        </Suspense>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      className="relative flex h-full min-h-[320px] w-full items-center justify-center"
      style={{ perspective: 900 }}
    >
      <StageGlow excited={excited} />

      {/* the character itself: idle breathing + mouse parallax tilt */}
      <motion.div
        style={{ rotateX, rotateY, x: translateX, y: translateY, transformStyle: 'preserve-3d' }}
        className="relative"
      >
        <motion.div
          animate={{ y: [0, -14, 0], scale: [1, 1.02, 1] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          className="relative"
        >
          {resolved?.type === 'image' && (
            <img
              src={resolved.src}
              alt={alt}
              draggable={false}
              className="max-h-[440px] w-auto select-none drop-shadow-[0_20px_60px_rgba(124,92,255,0.35)]"
            />
          )}

          {resolved?.type === 'lottie' && (
            <div className="h-[360px] w-[280px] drop-shadow-[0_20px_60px_rgba(124,92,255,0.35)]">
              <DotLottieReact src={resolved.src} loop autoplay />
            </div>
          )}

          {!resolved && <PlaceholderCharacter excited={excited} />}
        </motion.div>

        {/* reflective platform the character floats above */}
        <motion.div
          aria-hidden
          className="mx-auto mt-4 h-3 w-40 rounded-full bg-signal-violet/40 blur-xl"
          animate={{ scaleX: [1, 0.85, 1], opacity: [0.5, 0.3, 0.5] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>
    </div>
  );
}

/** Glow blobs behind the character — pulses harder when "excited". Shared by every character type. */
function StageGlow({ excited }) {
  return (
    <>
      <motion.div
        aria-hidden
        className="absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal-violet/30 blur-[90px]"
        animate={{
          scale: excited ? [1, 1.25, 1] : [1, 1.08, 1],
          opacity: excited ? [0.6, 0.95, 0.6] : [0.45, 0.65, 0.45],
        }}
        transition={{ duration: excited ? 1.4 : 4.5, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden
        className="absolute left-1/2 top-1/2 h-[45%] w-[45%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal-cyan/25 blur-[70px]"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      />
    </>
  );
}

/**
 * Stand-in illustration used until a real character asset is wired up via `src`.
 * Built as inline SVG so the blink/breathing/glow reactions are visible even
 * without an external file.
 */
function PlaceholderCharacter({ excited }) {
  return (
    <svg width="260" height="360" viewBox="0 0 260 360" fill="none" className="drop-shadow-[0_20px_60px_rgba(124,92,255,0.35)]">
      <defs>
        <linearGradient id="hair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7C5CFF" />
          <stop offset="100%" stopColor="#33F2E0" />
        </linearGradient>
        <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2A2A3D" />
          <stop offset="100%" stopColor="#1C1C2B" />
        </linearGradient>
      </defs>

      {/* hair / silhouette back */}
      <path
        d="M130 30c50 0 82 38 82 88 0 34-10 58-18 82 8 30 6 62-14 84-8-18-18-30-30-36-12 6-22 18-30 36-20-22-22-54-14-84-8-24-18-48-18-82 0-50 32-88 42-88z"
        fill="url(#hair)"
        opacity="0.9"
      />

      {/* face */}
      <ellipse cx="130" cy="140" rx="54" ry="60" fill="url(#skin)" />

      {/* blush */}
      <ellipse cx="98" cy="158" rx="10" ry="6" fill="#FF5C8A" opacity="0.35" />
      <ellipse cx="162" cy="158" rx="10" ry="6" fill="#FF5C8A" opacity="0.35" />

      {/* eyes — the animate-blink keyframes (defined in tailwind.config.js) live here */}
      <g style={{ transformOrigin: '110px 140px' }} className="animate-blink">
        <ellipse cx="110" cy="140" rx="7" ry="10" fill="#33F2E0" />
        <ellipse cx="110" cy="136" rx="2.4" ry="3" fill="white" />
      </g>
      <g style={{ transformOrigin: '150px 140px' }} className="animate-blink">
        <ellipse cx="150" cy="140" rx="7" ry="10" fill="#33F2E0" />
        <ellipse cx="150" cy="136" rx="2.4" ry="3" fill="white" />
      </g>

      {/* mouth — subtle smile that widens slightly when excited */}
      <path
        d={excited ? 'M112 172q18 14 36 0' : 'M114 170q16 8 32 0'}
        stroke="#F5F5FA"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        opacity="0.8"
      />

      {/* shoulders / collar */}
      <path
        d="M60 300c10-34 40-56 70-56s60 22 70 56v40H60z"
        fill="#14141F"
        stroke="url(#hair)"
        strokeWidth="2"
        opacity="0.9"
      />
    </svg>
  );
}
