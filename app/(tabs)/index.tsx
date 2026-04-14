import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../src/store';
import { ecouterCourses, ecouterCoursesChauffeur, accepterCourse } from '../../src/firebase/courses';
import CourseCard from '../../src/components/CourseCard';
import { Couleurs, Typographie, Espacement, Bordures } from '../../src/constants/theme';
import { Course, StatutCourse } from '../../src/types';

type Filtre = 'toutes' | 'en_attente' | 'en_cours' | 'attribuee';

const FILTRES: { id: Filtre; label: string }[] = [
  { id: 'toutes', label: 'Toutes' },
  { id: 'en_attente', label: 'En attente' },
  { id: 'attribuee', label: 'Attribuées' },
  { id: 'en_cours', label: 'En cours' },
];

export default function AccueilScreen() {
  const { utilisateur, centrale, courses, setCourses, modeDemo, seDeconnecter } = useAppStore();
  const [filtreActif, setFiltreActif] = useState<Filtre>('toutes');
  const [rafraichissement, setRafraichissement] = useState(false);

  const estChauffeur = utilisateur?.role === 'chauffeur';

  // ── Écoute temps réel (hors mode démo) ──────────────────────────────────────
  useEffect(() => {
    if (modeDemo || !centrale?.id) return;

    let desabonner: () => void;

    if (estChauffeur && utilisateur?.chauffeurId) {
      desabonner = ecouterCoursesChauffeur(centrale.id, utilisateur.chauffeurId, setCourses);
    } else {
      desabonner = ecouterCourses(centrale.id, setCourses);
    }

    return () => desabonner();
  }, [centrale?.id, estChauffeur, modeDemo]);

  // ── Courses filtrées ─────────────────────────────────────────────────────────
  const coursesFiltrees = courses.filter((c) => {
    if (filtreActif === 'toutes') return true;
    return c.statut === filtreActif;
  });

  // ── Compteurs ────────────────────────────────────────────────────────────────
  const nbAttente = courses.filter((c) => c.statut === 'en_attente').length;

  // ── Accepter une course ──────────────────────────────────────────────────────
  const handleAccepterCourse = async (course: Course) => {
    if (!utilisateur?.chauffeurId || !centrale?.id) return;

    const succes = await accepterCourse(
      course.id,
      centrale.id,
      utilisateur.chauffeurId,
      `${utilisateur.prenom} ${utilisateur.nom}`
    );

    if (!succes) {
      Alert.alert(
        'Course non disponible',
        'Un autre chauffeur vient de prendre cette course.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleDeconnexion = () => {
    Alert.alert('Déconnexion', 'Voulez-vous vraiment vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Déconnecter',
        style: 'destructive',
        onPress: seDeconnecter,
      },
    ]);
  };

  const renderCourse = ({ item }: { item: Course }) => (
    <CourseCard
      course={item}
      onPress={() => router.push(`/course/${item.id}`)}
      onAccepter={() => handleAccepterCourse(item)}
      onPasser={() => {}}
      afficherActions={estChauffeur}
    />
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* En-tête */}
      <View style={styles.entete}>
        <View>
          <Text style={styles.nomCentrale}>{centrale?.nom ?? 'CentraleTaxi'}</Text>
          <Text style={styles.roleLabel}>
            {estChauffeur
              ? `${utilisateur?.prenom} ${utilisateur?.nom} — Chauffeur`
              : `${utilisateur?.prenom} ${utilisateur?.nom} — Dispatch`}
          </Text>
        </View>
        <View style={styles.enteteActions}>
          {nbAttente > 0 && !estChauffeur && (
            <View style={styles.badgeAttente}>
              <Text style={styles.texteBadge}>{nbAttente}</Text>
            </View>
          )}
          <TouchableOpacity style={styles.btnProfile} onPress={handleDeconnexion}>
            <Ionicons name="person-circle-outline" size={32} color={Couleurs.textePrimaire} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filtres */}
      <View style={styles.filtresContainer}>
        {FILTRES.map((f) => {
          const actif = filtreActif === f.id;
          const nb = f.id === 'toutes'
            ? courses.length
            : courses.filter((c) => c.statut === f.id).length;
          return (
            <TouchableOpacity
              key={f.id}
              style={[styles.filtrePill, actif && styles.filtrePillActif]}
              onPress={() => setFiltreActif(f.id)}
            >
              <Text style={[styles.texteFiltre, actif && styles.texteFiltreActif]}>
                {f.label}
              </Text>
              {nb > 0 && (
                <View style={[styles.filtreBadge, actif && styles.filtreBadgeActif]}>
                  <Text style={[styles.texteFiltreBadge, actif && styles.texteFiltreBadgeActif]}>
                    {nb}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Liste des courses */}
      <FlatList
        data={coursesFiltrees}
        keyExtractor={(item) => item.id}
        renderItem={renderCourse}
        contentContainerStyle={styles.liste}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={rafraichissement}
            onRefresh={() => setRafraichissement(false)}
            tintColor={Couleurs.jauneAccent}
          />
        }
        ListEmptyComponent={
          <View style={styles.vide}>
            <Ionicons name="car-outline" size={56} color={Couleurs.texteTertiaire} />
            <Text style={styles.videTitle}>Aucune course</Text>
            <Text style={styles.videSub}>
              {filtreActif === 'toutes'
                ? 'Les nouvelles courses apparaîtront ici en temps réel.'
                : `Aucune course avec le statut "${FILTRES.find((f) => f.id === filtreActif)?.label}".`}
            </Text>
            {!estChauffeur && (
              <TouchableOpacity
                style={styles.btnCreer}
                onPress={() => router.push('/(tabs)/nouvelle-course')}
              >
                <Ionicons name="add" size={18} color={Couleurs.noir} />
                <Text style={styles.texteBtnCreer}>Créer une course</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Couleurs.fondPrincipal },
  entete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Espacement.base,
    paddingVertical: Espacement.md,
    backgroundColor: Couleurs.fondCarte,
    borderBottomWidth: 1,
    borderBottomColor: Couleurs.bordure,
  },
  nomCentrale: {
    fontSize: Typographie.taille.lg,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
  },
  roleLabel: {
    fontSize: Typographie.taille.sm,
    color: Couleurs.texteSecondaire,
    marginTop: 2,
  },
  enteteActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacement.sm,
  },
  badgeAttente: {
    backgroundColor: Couleurs.jauneAccent,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texteBadge: {
    fontSize: 11,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.noir,
  },
  btnProfile: { padding: 4 },
  filtresContainer: {
    flexDirection: 'row',
    paddingHorizontal: Espacement.base,
    paddingVertical: Espacement.md,
    gap: Espacement.sm,
    backgroundColor: Couleurs.fondCarte,
    borderBottomWidth: 1,
    borderBottomColor: Couleurs.bordure,
    flexWrap: 'wrap',
  },
  filtrePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Espacement.md,
    paddingVertical: 7,
    borderRadius: Bordures.rayon.plein,
    backgroundColor: Couleurs.fondPrincipal,
    borderWidth: 1,
    borderColor: Couleurs.bordure,
  },
  filtrePillActif: {
    backgroundColor: Couleurs.noir,
    borderColor: Couleurs.noir,
  },
  texteFiltre: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.moyen,
    color: Couleurs.texteSecondaire,
  },
  texteFiltreActif: {
    color: Couleurs.blanc,
    fontWeight: Typographie.poids.semiBold,
  },
  filtreBadge: {
    backgroundColor: Couleurs.bordure,
    borderRadius: 8,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  filtreBadgeActif: { backgroundColor: Couleurs.jauneAccent },
  texteFiltreBadge: {
    fontSize: 10,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.texteSecondaire,
  },
  texteFiltreBadgeActif: { color: Couleurs.noir },
  liste: { paddingVertical: Espacement.sm, paddingBottom: Espacement.xxxl },
  vide: {
    alignItems: 'center',
    paddingVertical: Espacement.xxxl,
    paddingHorizontal: Espacement.xl,
    gap: Espacement.md,
  },
  videTitle: {
    fontSize: Typographie.taille.lg,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
  },
  videSub: {
    fontSize: Typographie.taille.base,
    color: Couleurs.texteSecondaire,
    textAlign: 'center',
    lineHeight: 22,
  },
  btnCreer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacement.sm,
    backgroundColor: Couleurs.jauneAccent,
    paddingHorizontal: Espacement.xl,
    paddingVertical: Espacement.md,
    borderRadius: Bordures.rayon.lg,
    marginTop: Espacement.sm,
  },
  texteBtnCreer: {
    fontSize: Typographie.taille.base,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.noir,
  },
});
