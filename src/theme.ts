export const Theme = {
  colors: {
    background: '#2B1410',
    surfaceCard: '#3D251C',
    surfaceCardBorder: '#5A3A28',
    accentTiger: ['#C24A1F', '#8F3216'] as const,
    accentGoat: '#F4E9D8',
    accentGold: '#E0912F',
    textPrimary: '#F7E7C4',
    textSecondary: '#C9A98A',
    textOnGoatCard: '#3A2313',
    boardBase: '#F6E7C1',
    difficulty: {
      beginner: '#4CAF50', // green
      easy: '#2A9D8F',     // teal
      medium: '#E9C46A',   // amber
      hard: '#F4A261',     // orange
      pro: '#E76F51',      // red
    }
  },
  typography: {
    titleSize: 28,
    devanagariSize: 20,
    fontWeightMedium: '600' as const,
  }
};
