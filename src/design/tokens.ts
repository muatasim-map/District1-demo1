// District 1 design tokens: the single source of truth for colour, type, spacing, radius and motion.
// Values follow the Google Stitch design system. Web CSS reads them as custom properties
// (see web/applyTokens.ts); a React Native app can import this module directly.

export const color = {
  lime: '#C5FF41',
  onLime: '#141F00',
  limeSoft: '#CEEE8B',
  limeContainer: '#253500',
  onLimeContainer: '#D7FF83',
  brandGreen: '#0F2417',
  onBrandGreen: '#E3F2D3',
  brandOlive: '#2A381D',
  onBrandOlive: '#EEF4D7',
  olive: '#6A7F36',
  forestGlow: '#367040',
  deepGreen: '#173A2A',
  surface: '#0B0D0E',
  surfaceLow: '#111416',
  surfaceContainer: '#16191B',
  surfaceHigh: '#1E2225',
  surfaceHighest: '#282C30',
  onSurface: '#F5F5F5',
  onSurfaceVariant: '#92989E',
  muted: '#A2A9AB',
  outline: '#2F3132',
  outlineVariant: '#1E2225',
  success: '#34D399',
  onSuccess: '#052E16',
  warning: '#FBBF24',
  onWarning: '#451A03',
  error: '#FF5449',
  onError: '#410002',
  errorContainer: '#410002',
  onErrorContainer: '#FFDAD6',
} as const

export const font = {
  display: '"Sofia Sans Condensed Variable", "Arial Narrow", sans-serif',
  body: '"Inter Variable", system-ui, sans-serif',
  mono: '"Source Code Pro", ui-monospace, "Cascadia Mono", Menlo, Consolas, monospace',
  arabic: '"IBM Plex Sans Arabic", "Inter Variable", sans-serif',
} as const

// [size px, line height px, letter spacing px, weight]
export const type = {
  displayLg: [32, 34, -0.4, 800],
  displayMd: [28, 30, -0.25, 700],
  headlineLg: [24, 28, -0.15, 700],
  headlineMd: [20, 24, 0, 700],
  titleLg: [18, 24, -0.1, 600],
  titleMd: [16, 22, -0.1, 600],
  bodyLg: [15, 22, 0, 400],
  bodyMd: [14, 20, 0, 400],
  bodySm: [13, 18, 0, 400],
  labelLg: [15, 20, 0, 600],
  labelMd: [13, 18, 0.1, 500],
  labelSm: [12, 16, 0.2, 500],
  monoMd: [13, 18, 0.2, 600],
} as const satisfies Record<string, readonly [number, number, number, number]>

export const radius = { sm: 6, md: 8, lg: 12, xl: 16, xxl: 20, full: 9999 } as const
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, section: 28, sectionLg: 32, page: 20 } as const
export const motion = {
  stateChange: 100,
  surfaceEnter: 220,
  surfaceExit: 150,
  easeEnter: 'cubic-bezier(0.2, 0, 0, 1)',
  easeExit: 'cubic-bezier(0.3, 0, 1, 1)',
} as const

const kebab = (name: string) => name.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase())

// Flat CSS custom properties, e.g. --d1-lime, --d1-type-body-md-size.
export function cssVariables(): Record<string, string> {
  const vars: Record<string, string> = {}
  for (const [name, value] of Object.entries(color)) vars['--d1-' + kebab(name)] = value
  for (const [name, value] of Object.entries(font)) vars['--d1-font-' + kebab(name)] = value
  for (const [name, [size, line, tracking, weight]] of Object.entries(type)) {
    const key = '--d1-type-' + kebab(name)
    vars[key + '-size'] = size + 'px'
    vars[key + '-line'] = line + 'px'
    vars[key + '-tracking'] = tracking + 'px'
    vars[key + '-weight'] = String(weight)
  }
  for (const [name, value] of Object.entries(radius)) vars['--d1-radius-' + kebab(name)] = value + 'px'
  for (const [name, value] of Object.entries(space)) vars['--d1-space-' + kebab(name)] = value + 'px'
  vars['--d1-ease-enter'] = motion.easeEnter
  vars['--d1-ease-exit'] = motion.easeExit
  // Aliases used by the earlier screens' stylesheets.
  Object.assign(vars, {
    '--bg': color.surface,
    '--surface': color.surfaceContainer,
    '--lime': color.lime,
    '--green': color.deepGreen,
    '--muted': color.muted,
    '--display': font.display,
  })
  return vars
}
