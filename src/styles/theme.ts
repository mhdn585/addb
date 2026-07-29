export interface AppTheme {
  mode: 'light' | 'dark'
  bg: string
  bgElev: string
  bgElev2: string
  bgHover: string
  bgSelect: string
  bgSelectHover: string
  border: string
  borderSoft: string
  text: string
  textDim: string
  accent: string
  accentHover: string
  accentDim: string
  accentGlow: string
  accentGlowSoft: string
  danger: string
  dangerHover: string
  dangerDim: string
  ok: string
  okDim: string
  warn: string
  warnDim: string
  sans: string
  mono: string
}

export const lightTheme: AppTheme = {
  mode: 'light',
  bg: '#ffffff',
  bgElev: '#f8f9fa',
  bgElev2: '#f0f1f2',
  bgHover: '#e8eaed',
  bgSelect: '#e2f0f0',
  bgSelectHover: '#cde8e8',
  border: '#dadce0',
  borderSoft: '#e8e8e8',
  text: '#1a1a1a',
  textDim: '#5f6368',
  accent: '#5A8A8C',
  accentHover: '#6DA0A2',
  accentDim: 'rgba(90, 138, 140, 0.12)',
  accentGlow: 'rgba(90, 138, 140, 0.3)',
  accentGlowSoft: 'rgba(90, 138, 140, 0.08)',
  danger: '#d93025',
  dangerHover: '#e8453a',
  dangerDim: 'rgba(217, 48, 37, 0.12)',
  ok: '#1e8e3e',
  okDim: 'rgba(30, 142, 62, 0.12)',
  warn: '#f9ab00',
  warnDim: 'rgba(249, 171, 0, 0.12)',
  sans: '"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif',
  mono: '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace'
}

export const darkTheme: AppTheme = {
  mode: 'dark',
  bg: '#1e1e1e',
  bgElev: '#252525',
  bgElev2: '#2d2d2d',
  bgHover: '#3a3a3a',
  bgSelect: '#1a3a3a',
  bgSelectHover: '#1e4545',
  border: '#3c3c3c',
  borderSoft: '#333333',
  text: '#e0e0e0',
  textDim: '#a0a0a0',
  accent: '#70B0B0',
  accentHover: '#8CC4C4',
  accentDim: 'rgba(112, 176, 176, 0.15)',
  accentGlow: 'rgba(112, 176, 176, 0.35)',
  accentGlowSoft: 'rgba(112, 176, 176, 0.1)',
  danger: '#f14c4c',
  dangerHover: '#ff6b6b',
  dangerDim: 'rgba(241, 76, 76, 0.15)',
  ok: '#4ec9b0',
  okDim: 'rgba(78, 201, 176, 0.15)',
  warn: '#dcdcaa',
  warnDim: 'rgba(220, 220, 170, 0.15)',
  sans: '"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif',
  mono: '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace'
}
