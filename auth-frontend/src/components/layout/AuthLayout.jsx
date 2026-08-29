import { motion } from 'framer-motion';
import BackgroundMedia from './BackgroundMedia';
import Logo from './Logo';
import { backgrounds, defaultBackground } from '../../config/backgrounds';
import { defaultOverlay } from '../../config/overlay';
import { Brand, Brand as defaultBrand } from '../../config/brand';
import { logo as defaultLogo } from '../../config/logo';



/**
 * Single, premium, fullscreen-centered auth layout. No split/side-by-side
 * variant by design — see the design brief this was built against.
 *
 *   <AuthLayout
 *     background={backgrounds.forest}   // optional, defaults to config/backgrounds.js
 *     overlay={overlays.cinematic}        // optional, defaults to config/overlay.js
 *     theme="dark" | "light"                // optional, defaults to "dark"
 *     brand={brand}                          // optional, defaults to config/brand.js
 *     logo={logo}                             // optional, defaults to config/logo.js
 *   >
 *     {children}
 *   </AuthLayout>
 *
 * `theme` sets a `data-theme` attribute on the root element; every themed
 * value (card surface, borders, shadows, text, input background) flows from
 * the CSS custom properties defined in index.css — components never branch
 * on theme directly.
 *
 * `excited`/`character` are accepted-but-unused for backward compatibility
 * with pages that still pass them (e.g. ForgotPasswordPage) — the companion
 * character concept isn't part of this layout, but nothing breaks if a page
 * still hands those props in.
 */
export default function AuthLayout({
  children,
  background = backgrounds.mountains,
  overlay = defaultOverlay,
  theme = 'dark',
  brand = Brand,
  logo = Logo,
  // eslint-disable-next-line no-unused-vars
  excited,
  // eslint-disable-next-line no-unused-vars
  character,
}) {
  return (
    <div data-theme={theme} className="relative flex min-h-screen w-full items-center justify-center px-5 py-12 sm:px-8">
      <BackgroundMedia background={background} overlay={overlay} />

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="absolute left-6 top-6 z-20 sm:left-10 sm:top-8"
      >
        <Logo logo={logo} brand={brand} />
      </motion.div>

      <div className="relative z-10 flex w-full max-w-[380px] flex-col items-center sm:max-w-[420px] lg:max-w-[460px]">
        {brand?.slogan && (
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="label-eyebrow mb-4 text-center"
            style={{ color: 'var(--auth-text-muted)' }}
          >
            {brand.slogan}
          </motion.p>
        )}
        {children}
      </div>
    </div>
  );
}
