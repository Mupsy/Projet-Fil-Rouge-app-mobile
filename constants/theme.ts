export const colors = {
  bgTop: '#05060F',
  bgBottom: '#0B0F1F',
  surface: 'rgba(22, 27, 46, 0.7)',
  surfaceSolid: '#161B2E',
  border: 'rgba(124, 140, 255, 0.25)',
  borderStrong: 'rgba(124, 140, 255, 0.5)',

  neonBlue: '#3DA9FC',
  neonViolet: '#A06CFF',
  neonPink: '#FF5FB8',

  success: '#2DD4A7',
  warning: '#F5A524',
  danger: '#FF5C7A',

  textPrimary: '#F4F6FF',
  textSecondary: '#9AA4C7',
  textMuted: '#5C6488',
};

export const gradients = {
  background: [colors.bgTop, colors.bgBottom] as const,
  primaryButton: [colors.neonBlue, colors.neonViolet] as const,
  dangerButton: ['#FF5C7A', '#C72C4E'] as const,
  successButton: [colors.success, '#159E7E'] as const,
  cardGlow: ['rgba(61,169,252,0.18)', 'rgba(160,108,255,0.06)'] as const,
};

export const glow = {
  blue: {
    shadowColor: colors.neonBlue,
    shadowOpacity: 0.6,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  violet: {
    shadowColor: colors.neonViolet,
    shadowOpacity: 0.55,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radii = {
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999,
};

export const typography = {
  title: { fontSize: 30, fontWeight: '800' as const, color: colors.textPrimary, letterSpacing: 0.3 },
  subtitle: { fontSize: 15, color: colors.textSecondary },
  sectionTitle: { fontSize: 13, fontWeight: '700' as const, color: colors.textSecondary, letterSpacing: 1.5, textTransform: 'uppercase' as const },
  body: { fontSize: 15, color: colors.textPrimary },
  label: { fontSize: 12, fontWeight: '600' as const, color: colors.textMuted, letterSpacing: 1 },
};

export const theme = { colors, gradients, glow, spacing, radii, typography };
export default theme;
