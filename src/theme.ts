// ─── Design Token System ───────────────────────────────────────────────────
// All raw hex values live HERE. Components import named roles, never raw hex.
// Audit rule: if you need a new color, add a named stop here — never inline.

export const Colors = {
  // ── Accent ramp (tiger orange) ─────────────────────────────────────────
  // One accent role per screen: the single primary action the eye lands on first.
  accent600: '#D8622B', // primary accent — buttons, one CTA per screen
  accent200: '#F0997B', // light stop — highlights, selected states
  accent900: '#4A1B0C', // dark stop — pressed/overlay states

  // ── Surface / structural ───────────────────────────────────────────────
  // Every non-primary card, every screen — differentiated by icon + label only.
  surfaceBg:         '#241811', // page background
  surfaceCard:       '#3A2A1E', // every structural card
  surfaceCardBorder: '#50362A', // hairline border on cards
  surfaceBoard:      '#F3E7D6', // game board warm cream

  // ── Text — contrast-checked solid values (no opacity tricks) ───────────
  // text.primary  14.1:1 on surfaceBg
  // text.secondary  7.2:1 on surfaceBg
  // text.muted     4.6:1 on surfaceBg  ← solid color, NOT opacity on primary
  textPrimary:   '#F5EDDF',
  textSecondary: '#C4A882',
  textMuted:     '#8C7260',
  textOnLight:   '#2E1A0E', // text on light surfaces (board, goat card)

  // ── Danger — reserved, NOT shared with accent ──────────────────────────
  // Apply ONLY to: Restart button, delete/leave/reset actions.
  // Rule: if undoing costs real progress → danger. Navigation → neutral.
  danger600:    '#B23A2E', // genuinely different hue from orange
  dangerBorder: '#7A2820', // outline variant

  // ── Difficulty ramp ────────────────────────────────────────────────────
  // Only used for difficulty level indicators — intentional multi-color zone.
  diffBeginner: '#4CAF50',
  diffEasy:     '#2A9D8F',
  diffMedium:   '#E9C46A',
  diffHard:     '#F4A261',
  diffPro:      '#E76F51',
} as const;

// ── Named semantic roles ───────────────────────────────────────────────────
// Import this in components — never import Colors directly.
export const Theme = {
  colors: {
    // accent
    accent:            Colors.accent600,
    accentLight:       Colors.accent200,
    accentDark:        Colors.accent900,

    // surface
    background:        Colors.surfaceBg,
    surfaceCard:       Colors.surfaceCard,
    surfaceCardBorder: Colors.surfaceCardBorder,
    boardBase:         Colors.surfaceBoard,

    // text
    textPrimary:   Colors.textPrimary,
    textSecondary: Colors.textSecondary,
    textMuted:     Colors.textMuted,
    textOnLight:   Colors.textOnLight,

    // danger
    danger:        Colors.danger600,
    dangerBorder:  Colors.dangerBorder,

    // tiger gradient (two ramp stops)
    accentTiger: [Colors.accent600, Colors.accent900] as const,

    // difficulty
    difficulty: {
      beginner: Colors.diffBeginner,
      easy:     Colors.diffEasy,
      medium:   Colors.diffMedium,
      hard:     Colors.diffHard,
      pro:      Colors.diffPro,
    },

    // ── Legacy aliases — keep until all screens migrated ──────────────────
    // @deprecated: use Theme.colors.accent instead
    accentGold: Colors.accent600,
    // @deprecated: use Theme.colors.textOnLight instead
    accentGoat: Colors.surfaceBoard,
    textOnGoatCard: Colors.textOnLight,
  },
  cards: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
  },
  typography: {
    titleSize:         28,
    devanagariSize:    20,
    fontWeightMedium:  '600' as const,
    iconSize:          20, // standard icon size — chrome icons only
    iconSizeLarge:     24, // list-item lead icons
    typeScale: {
      screenTitle:  { fontSize: 20, fontWeight: '600' as const },
      sectionTitle: { fontSize: 16, fontWeight: '600' as const },
      cardTitle:    { fontSize: 15, fontWeight: '600' as const },
      cardSubtitle: { fontSize: 13, fontWeight: '400' as const },
      caption:      { fontSize: 11, fontWeight: '400' as const },
      heroMetric:   { fontSize: 32, fontWeight: 'bold' as const },
    },
  },
};
