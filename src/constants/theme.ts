// ─── Palette de couleurs ──────────────────────────────────────────────────────

export const Couleurs = {
  // Primaires
  noir: '#0A0A0A',
  blanc: '#FFFFFF',
  jauneAccent: '#FFB800',
  jauneAccentSombre: '#E6A600',

  // Arrière-plans
  fondPrincipal: '#F5F5F7',
  fondCarte: '#FFFFFF',
  fondSombre: '#1C1C1E',

  // Texte
  textePrimaire: '#1C1C1E',
  texteSecondaire: '#6E6E73',
  texteTertiaire: '#AEAEB2',
  texteInverse: '#FFFFFF',

  // Statuts chauffeur
  disponible: '#34C759',
  enCourse: '#FF9500',
  enStation: '#007AFF',
  horsLigne: '#8E8E93',

  // Statuts course
  enAttente: '#FF9500',
  attribuee: '#007AFF',
  enCours: '#34C759',
  terminee: '#8E8E93',
  annulee: '#FF3B30',

  // UI
  bordure: '#E5E5EA',
  bordureFocusee: '#FFB800',
  ombre: 'rgba(0, 0, 0, 0.08)',
  ombreMoyenne: 'rgba(0, 0, 0, 0.15)',
  ombreForte: 'rgba(0, 0, 0, 0.25)',

  // Alertes
  succes: '#34C759',
  avertissement: '#FF9500',
  erreur: '#FF3B30',
  info: '#007AFF',

  // Medical
  medical: '#FF3B30',
  vsl: '#AF52DE',
  standard: '#007AFF',

  // Overlay
  overlayClaire: 'rgba(255, 255, 255, 0.9)',
  overlayNoir: 'rgba(0, 0, 0, 0.5)',
} as const;

// ─── Typographie ──────────────────────────────────────────────────────────────

export const Typographie = {
  // Tailles
  taille: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    xxl: 28,
    xxxl: 34,
  },
  // Poids
  poids: {
    normal: '400' as const,
    moyen: '500' as const,
    semiBold: '600' as const,
    bold: '700' as const,
    extraBold: '800' as const,
  },
  // Hauteurs de ligne
  ligne: {
    serree: 1.2,
    normale: 1.4,
    large: 1.6,
  },
} as const;

// ─── Espacement ───────────────────────────────────────────────────────────────

export const Espacement = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

// ─── Bordures ─────────────────────────────────────────────────────────────────

export const Bordures = {
  rayon: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 28,
    plein: 9999,
  },
} as const;

// ─── Ombres ───────────────────────────────────────────────────────────────────

export const Ombres = {
  petite: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  moyenne: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 5,
  },
  grande: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
} as const;

// ─── Labels des statuts ───────────────────────────────────────────────────────

export const LABELS_STATUT_COURSE: Record<string, string> = {
  en_attente: 'En attente',
  attribuee: 'Attribuée',
  en_cours: 'En cours',
  terminee: 'Terminée',
  annulee: 'Annulée',
};

export const LABELS_STATUT_CHAUFFEUR: Record<string, string> = {
  disponible: 'Disponible',
  en_course: 'En course',
  en_station: 'En station',
  hors_ligne: 'Hors ligne',
};

export const LABELS_TYPE_COURSE: Record<string, string> = {
  standard: 'Standard',
  medical: 'Médical',
  vsl: 'VSL',
};
