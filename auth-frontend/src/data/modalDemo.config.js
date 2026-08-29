/**
 * modalDemo.config.js
 *
 * A list of test scenarios for manually verifying the Modal component.
 * Each entry maps to one button in ModalDemo.jsx. Add more scenarios
 * here any time you want to check a new combination — you don't need
 * to touch ModalDemo.jsx at all.
 */

export const modalDemoScenarios = [
  {
    key: 'default',
    label: 'Default (no preset)',
    title: 'Default modal',
    subtitle: 'No preset, no config — just the built-in defaults.',
    body: 'This should render a white, medium-sized, centered modal with a soft shadow and a scale-in animation.',
  },

  // ---- presets ------------------------------------------------------
  { key: 'preset-minimal', label: 'Preset: minimal', preset: 'minimal', title: 'Minimal', body: 'Thin border, no shadow, no dividers, quick fade.' },
  { key: 'preset-modern', label: 'Preset: modern', preset: 'modern', title: 'Modern', body: 'Large radius, big shadow, springy entrance.' },
  { key: 'preset-glass', label: 'Preset: glass', preset: 'glass', title: 'Glass', body: 'Frosted background, blurred overlay.' },
  { key: 'preset-apple', label: 'Preset: apple', preset: 'apple', title: 'Apple-style', body: 'Smooth spring easing, blurred overlay.' },
  { key: 'preset-material', label: 'Preset: material', preset: 'material', title: 'Material', body: 'Small radius, material-style easing curve.' },
  { key: 'preset-dashboard', label: 'Preset: dashboard', preset: 'dashboard', title: 'Dashboard', body: 'Large size, space-between footer.', footer: true },
  { key: 'preset-gaming', label: 'Preset: gaming', preset: 'gaming', title: 'Gaming', body: 'Dark gradient background, purple accents.' },
  { key: 'preset-enterprise', label: 'Preset: enterprise', preset: 'enterprise', title: 'Enterprise', body: 'Tight paddings, subtle border, quick fade.' },

  // ---- position -------------------------------------------------------
  { key: 'pos-top', label: 'Position: top', title: 'Top', body: 'Anchored to the top of the viewport.', config: { position: 'top' } },
  { key: 'pos-bottom', label: 'Position: bottom', title: 'Bottom', body: 'Anchored to the bottom.', config: { position: 'bottom' } },
  { key: 'pos-left', label: 'Position: left', title: 'Left', body: 'Anchored to the left edge.', config: { position: 'left' } },
  { key: 'pos-right', label: 'Position: right', title: 'Right', body: 'Anchored to the right edge.', config: { position: 'right' } },

  // ---- size -------------------------------------------------------
  { key: 'size-xs', label: 'Size: xs', title: 'Extra small', body: 'width preset "xs".', config: { size: { preset: 'xs' } } },
  { key: 'size-xl', label: 'Size: xl', title: 'Extra large', body: 'width preset "xl".', config: { size: { preset: 'xl' } } },
  { key: 'size-fullscreen', label: 'Size: fullscreen', title: 'Fullscreen', body: 'Fills the entire viewport.', config: { size: { preset: 'fullscreen' } } },
  {
    key: 'size-responsive',
    label: 'Size: responsive width',
    title: 'Responsive width',
    body: 'Resize your browser: 100% wide under 768px, 480px from md, 720px from lg.',
    config: { size: { width: { base: '100%', md: 480, lg: 720 } } },
  },

  // ---- radius / shadow / border ---------------------------------------
  { key: 'radius-pill', label: 'Radius: pill', title: 'Pill radius', body: 'Fully rounded corners.', config: { radius: { token: 'pill' } } },
  { key: 'radius-none', label: 'Radius: none', title: 'No radius', body: 'Square corners.', config: { radius: { token: 'none' } } },
  { key: 'shadow-none', label: 'Shadow: none', title: 'No shadow', body: 'Flat, no drop shadow.', config: { shadow: { token: 'none' } } },
  {
    key: 'border-custom',
    label: 'Border: custom',
    title: 'Custom border',
    body: '2px solid accent-colored border.',
    config: { border: { width: 2, style: 'solid', color: '#db0707' } },
  },

  // ---- overlay ----------------------------------------------------------
  {
    key: 'overlay-blur',
    label: 'Overlay: blurred + dark',
    title: 'Blurred overlay',
    body: 'Overlay should be darker and visibly blurred behind it.',
    config: { overlay: { color: '#000000', opacity: 0.7, blur: 10 } },
  },

  // ---- animation types --------------------------------------------------
  { key: 'anim-fade', label: 'Animation: fade', title: 'Fade', body: 'Simple opacity fade.', config: { animation: { type: 'fade', duration: 200 } } },
  { key: 'anim-slide', label: 'Animation: slide', title: 'Slide', body: 'Slides in based on position.', config: { animation: { type: 'slide', duration: 250 } } },
  { key: 'anim-zoom', label: 'Animation: zoom', title: 'Zoom', body: 'Zooms in from smaller scale.', config: { animation: { type: 'zoom', duration: 250 } } },
  { key: 'anim-none', label: 'Animation: none', title: 'No animation', body: 'Should appear instantly, no transition.', config: { animation: { type: 'none', duration: 0 } } },

  // ---- header / footer / close button toggles ----------------------------
  { key: 'no-header', label: 'No header', body: 'This modal has no title/subtitle/icon, so the header block should not render at all.', config: { header: { visible: false } } },
  {
    key: 'no-footer',
    label: 'No footer',
    title: 'No footer',
    body: 'Footer content is passed, but footer.visible is false, so it should NOT show.',
    footer: true,
    config: { footer: { visible: false } },
  },
  {
    key: 'no-close-button',
    label: 'No close button (icon)',
    title: 'No close button',
    body: 'Only closable via Escape, overlay click, or the Cancel button in the footer.',
    footer: true,
    config: { closeButton: { visible: false } },
  },
  {
    key: 'close-left',
    label: 'Close button: top-left',
    title: 'Close button on the left',
    body: 'The X icon should be in the top-left corner instead of top-right.',
    config: { closeButton: { position: 'top-left', size: 'lg', animation: 'spin' } },
  },

  // ---- accessibility / interaction edge cases -----------------------------
  {
    key: 'no-overlay-close',
    label: 'closeOnOverlayClick = false',
    title: 'Overlay click disabled',
    body: 'Clicking the dark overlay should NOT close this one — only Escape or the close button.',
    modalProps: { closeOnOverlayClick: false },
  },
  {
    key: 'no-esc-close',
    label: 'closeOnEsc = false',
    title: 'Escape disabled',
    body: 'Pressing Escape should NOT close this one — only the close button or overlay click.',
    modalProps: { closeOnEsc: false },
  },
  {
    key: 'long-scroll',
    label: 'Long scrollable content',
    title: 'Scrollable body',
    body: Array.from({ length: 25 })
      .map((_, i) => `Paragraph ${i + 1}. `.repeat(6))
      .join('\n\n'),
    footer: true,
  },
  {
    key: 'no-title-aria-label',
    label: 'No title, ariaLabel only',
    body: 'No visible title anywhere, but screen readers get an accessible name via ariaLabel.',
    modalProps: { ariaLabel: 'Notice dialog with no visible heading' },
  },

  // ---- theme override ----------------------------------------------------
  {
    key: 'theme-dark',
    label: 'Theme: dark colors',
    title: 'Dark themed',
    body: 'Custom dark background + light text via config, without using a preset.',
    footer: true,
    config: {
      background: { color: '#111827' },
      theme: { colorScheme: 'dark', textColor: '#f9fafb', mutedTextColor: '#9ca3af', accentColor: '#22c55e' },
    },
  },
];

