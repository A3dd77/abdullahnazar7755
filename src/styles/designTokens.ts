/**
 * NEWMAX Centralized Design Tokens
 * Built around the official logo palette:
 * - Medical Blue: #0072CE / #0060B2
 * - Turquoise / Cyan: #00B8D9 / #00A3C4
 * - Medical Slate / Navy: #0F172A / #1E293B
 */

export const DESIGN_TOKENS = {
  colors: {
    // Brand Core
    primary: '#0072CE', // NEWMAX Medical Blue
    primaryDark: '#0059A3',
    primaryLight: '#EBF5FF',
    
    secondary: '#00B8D9', // NEWMAX Turquoise / Cyan
    secondaryDark: '#009BB8',
    secondaryLight: '#E6F9FC',

    // Neutral Surfaces & Canvas
    background: '#F8FAFC',
    surface: '#FFFFFF',
    surfaceSubtle: '#F1F5F9',
    
    // Typography
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',
    textInverse: '#FFFFFF',

    // Structural Dividers & Borders
    border: '#E2E8F0',
    borderStrong: '#CBD5E1',

    // Semantics & Status
    success: '#10B981',
    successLight: '#ECFDF5',
    warning: '#F59E0B',
    warningLight: '#FFFBEB',
    error: '#EF4444',
    errorLight: '#FEF2F2',
    info: '#0072CE',
    infoLight: '#EFF6FF',
  },
  typography: {
    fontFamily: "'Cairo', 'IBM Plex Sans Arabic', system-ui, sans-serif",
    brandFont: "'Montserrat', system-ui, sans-serif",
  },
  borderRadius: {
    sm: '0.375rem', // 6px
    md: '0.625rem', // 10px
    lg: '0.875rem', // 14px
    xl: '1.125rem', // 18px
    full: '9999px',
  },
  shadows: {
    subtle: '0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)',
    card: '0 4px 12px -2px rgb(15 23 42 / 0.06), 0 2px 6px -2px rgb(15 23 42 / 0.04)',
    elevated: '0 12px 24px -4px rgb(15 23 42 / 0.08), 0 4px 12px -4px rgb(15 23 42 / 0.04)',
  },
} as const;

export type DesignTokens = typeof DESIGN_TOKENS;
