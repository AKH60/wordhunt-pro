import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Couleurs, Typographie, Espacement, Bordures } from '../constants/theme';
import { StatutCourse, StatutChauffeur, TypeCourse } from '../types';

// ─── Statut de course ──────────────────────────────────────────────────────────

interface StatutCourseProps {
  statut: StatutCourse;
  compact?: boolean;
}

const CONFIG_STATUT_COURSE: Record<StatutCourse, { label: string; couleur: string; fond: string }> = {
  en_attente: { label: 'En attente', couleur: '#FF9500', fond: '#FFF5E5' },
  attribuee: { label: 'Attribuée', couleur: '#007AFF', fond: '#E5F0FF' },
  en_cours: { label: 'En cours', couleur: '#34C759', fond: '#E5F9EC' },
  terminee: { label: 'Terminée', couleur: '#8E8E93', fond: '#F2F2F7' },
  annulee: { label: 'Annulée', couleur: '#FF3B30', fond: '#FFE5E4' },
};

export function StatutCourseBadge({ statut, compact = false }: StatutCourseProps) {
  const config = CONFIG_STATUT_COURSE[statut];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: config.fond },
        compact && styles.compact,
      ]}
    >
      <View style={[styles.point, { backgroundColor: config.couleur }]} />
      {!compact && (
        <Text style={[styles.texte, { color: config.couleur }]}>
          {config.label}
        </Text>
      )}
    </View>
  );
}

// ─── Statut de chauffeur ───────────────────────────────────────────────────────

interface StatutChauffeurProps {
  statut: StatutChauffeur;
  compact?: boolean;
}

const CONFIG_STATUT_CHAUFFEUR: Record<StatutChauffeur, { label: string; couleur: string; fond: string }> = {
  disponible: { label: 'Disponible', couleur: Couleurs.disponible, fond: '#E5F9EC' },
  en_course: { label: 'En course', couleur: Couleurs.enCourse, fond: '#FFF5E5' },
  en_station: { label: 'En station', couleur: Couleurs.enStation, fond: '#E5F0FF' },
  hors_ligne: { label: 'Hors ligne', couleur: Couleurs.horsLigne, fond: '#F2F2F7' },
};

export function StatutChauffeurBadge({ statut, compact = false }: StatutChauffeurProps) {
  const config = CONFIG_STATUT_CHAUFFEUR[statut];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: config.fond },
        compact && styles.compact,
      ]}
    >
      <View style={[styles.point, { backgroundColor: config.couleur }]} />
      {!compact && (
        <Text style={[styles.texte, { color: config.couleur }]}>
          {config.label}
        </Text>
      )}
    </View>
  );
}

// ─── Type de course ───────────────────────────────────────────────────────────

interface TypeCourseProps {
  type: TypeCourse;
}

const CONFIG_TYPE_COURSE: Record<TypeCourse, { label: string; couleur: string; fond: string }> = {
  standard: { label: 'Standard', couleur: '#007AFF', fond: '#E5F0FF' },
  medical: { label: 'Médical', couleur: '#FF3B30', fond: '#FFE5E4' },
  vsl: { label: 'VSL', couleur: '#AF52DE', fond: '#F5E5FF' },
};

export function TypeCourseBadge({ type }: TypeCourseProps) {
  const config = CONFIG_TYPE_COURSE[type];
  return (
    <View style={[styles.badge, { backgroundColor: config.fond }]}>
      <Text style={[styles.texte, { color: config.couleur }]}>{config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Espacement.sm,
    paddingVertical: 4,
    borderRadius: Bordures.rayon.plein,
    gap: 5,
  },
  compact: {
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  point: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  texte: {
    fontSize: Typographie.taille.xs,
    fontWeight: Typographie.poids.semiBold,
    letterSpacing: 0.3,
  },
});
