import { createGlobalStyle } from 'styled-components'

const GlobalStyles = createGlobalStyle`
  :root {
    color-scheme: ${({ theme }) => (theme.bg === '#ffffff' ? 'light' : 'dark')};
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  html,
  body {
    margin: 0;
    padding: 0;
    height: 100%;
    background: ${({ theme }) => theme.bg};
    color: ${({ theme }) => theme.text};
    font-family: ${({ theme }) => theme.sans};
    font-size: 13.5px;
    line-height: 1.5;
    font-variant-numeric: tabular-nums;
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    -webkit-tap-highlight-color: transparent;
    overscroll-behavior: none;
  }

  #root {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  button {
    font-family: inherit;
    font-size: inherit;
    cursor: pointer;
  }

  button:disabled {
    cursor: not-allowed;
  }

  input,
  textarea,
  select {
    font-family: inherit;
    font-size: inherit;
  }

  ::selection {
    background: ${({ theme }) => theme.accentDim};
    color: inherit;
  }

  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  ::-webkit-scrollbar-track {
    background: transparent;
  }

  ::-webkit-scrollbar-thumb {
    background: color-mix(in srgb, ${({ theme }) => theme.textDim} 28%, transparent);
    border-radius: 4px;
    border: 2px solid transparent;
    background-clip: content-box;
    transition: background-color 0.15s ease;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: color-mix(in srgb, ${({ theme }) => theme.accent} 55%, transparent);
  }

  ::-webkit-scrollbar-thumb:active {
    background: color-mix(in srgb, ${({ theme }) => theme.accent} 75%, transparent);
  }

  ::-webkit-scrollbar-corner {
    background: transparent;
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      transition-duration: 0.01ms !important;
      animation-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
`

export default GlobalStyles
