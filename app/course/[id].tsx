import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../src/store';
import { getCourse, modifierCourse, mettreAJourStatutCourse } from '../../src/firebase/courses';
import { Couleurs, Typographie, Espacement, Bordures, Ombres } from '../../src/constants/theme';
import { StatutCourseBadge, TypeCourseBadge } from '../../src/components/StatutBadge';
import { Course, StatutCourse } from '../../src/types';
import {
  formaterDate,
  formaterHeure,
  formaterTelephone,
  formaterDateRelative,
} from '../../src/utils/formatters';

export default function DetailCourseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { centrale, utilisateur, courses, mettreAJourCourse, modeDemo } = useAppStore();

  const [course, setCourse] = useState<Course | null>(
    courses.find((c) => c.id === id) ?? null
  );
  const [enEdition, setEnEdition] = useState(false);
  const [note, setNote] = useState(course?.noteInterne ?? '');
  const [sauvegarde, setSauvegarde] = useState(false);

  // ── Charger la course si non présente dans le store ──────────────────────────
  useEffect(() => {
    if (course || !centrale?.id || modeDemo) return;
    getCourse(id, centrale.id).then((c) => {
      if (c) {
        setCourse(c);
        setNote(c.noteInterne ?? '');
      }
    });
  }, [id, centrale?.id]);

  if (!course) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.chargement}>
          <Text style={styles.texteChargement}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── Changement de statut ──────────────────────────────────────────────────────
  const changerStatut = (nouveauStatut: StatutCourse) => {
    Alert.alert(
      'Changer le statut',
      `Confirmer : passer la course au statut "${nouveauStatut.replace('_', ' ')}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          onPress: async () => {
            if (!modeDemo && centrale?.id) {
              await mettreAJourStatutCourse(course.id, centrale.id, nouveauStatut);
            }
            const updated = { ...course, statut: nouveauStatut };
            setCourse(updated);
            mettreAJourCourse(course.id, { statut: nouveauStatut });
          },
        },
      ]
    );
  };

  // ── Sauvegarder les modifications ─────────────────────────────────────────────
  const sauvegarderNote = async () => {
    setSauvegarde(true);
    try {
      if (!modeDemo && centrale?.id) {
        await modifierCourse(course.id, centrale.id, { noteInterne: note });
      }
      setCourse((c) => c ? { ...c, noteInterne: note } : null);
      mettreAJourCourse(course.id, { noteInterne: note });
      setEnEdition(false);
    } catch {
      Alert.alert('Erreur', 'Impossible de sauvegarder la note.');
    } finally {
      setSauvegarde(false);
    }
  };

  const estDispatch = utilisateur?.role !== 'chauffeur';

  const BOUTONS_STATUT: { id: StatutCourse; label: string; icone: string; couleur: string }[] = [
    { id: 'en_cours', label: 'Démarrer', icone: 'play-circle', couleur: Couleurs.succes },
    { id: 'terminee', label: 'Terminer', icone: 'checkmark-circle', couleur: Couleurs.enStation },
    { id: 'annulee', label: 'Annuler', icone: 'close-circle', couleur: Couleurs.erreur },
  ].filter((b) => b.id !== course.statut);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* En-tête */}
      <View style={styles.entete}>
        <TouchableOpacity style={styles.btnRetour} onPress={() => router.back()}>
          <Ionicons name="chevron-down" size={24} color={Couleurs.textePrimaire} />
        </TouchableOpacity>
        <Text style={styles.titre}>Détail course</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Numéro + statuts */}
        <View style={[styles.carte, Ombres.petite]}>
          <View style={styles.carteEntete}>
            <Text style={styles.numeroCourse}>{course.numeroCourse}</Text>
            <View style={styles.badges}>
              <StatutCourseBadge statut={course.statut} />
              {course.type !== 'standard' && <TypeCourseBadge type={course.type} />}
            </View>
          </View>
          <Text style={styles.dateCreation}>
            Créée {formaterDateRelative(course.creeLe)}
          </Text>
        </View>

        {/* Trajet */}
        <View style={[styles.carte, styles.carteTrajet, Ombres.petite]}>
          <Text style={styles.carteTitre}>Trajet</Text>
          <View style={styles.trajetContainer}>
            <View style={styles.trajetLigne}>
              <View style={styles.colIndicateur}>
                <View style={styles.pointDepart} />
                <View style={styles.ligneConnexion} />
              </View>
              <View style={styles.trajetInfo}>
                <Text style={styles.trajetLabel}>Départ</Text>
                <Text style={styles.trajetAdresse}>{course.depart.adresse}</Text>
              </View>
            </View>
            <View style={styles.trajetLigne}>
              <View style={styles.colIndicateur}>
                <View style={styles.pointArrivee} />
              </View>
              <View style={styles.trajetInfo}>
                <Text style={styles.trajetLabel}>Destination</Text>
                <Text style={styles.trajetAdresse}>{course.arrivee.adresse}</Text>
              </View>
            </View>
          </View>

          {/* Date/heure */}
          <View style={styles.dateHeureBanner}>
            <Ionicons name="time-outline" size={16} color={Couleurs.jauneAccent} />
            <Text style={styles.dateHeure}>
              {course.estImmediat
                ? 'Course immédiate'
                : `${formaterDate(course.dateHeure)} à ${formaterHeure(course.dateHeure)}`}
            </Text>
          </View>
        </View>

        {/* Client */}
        <View style={[styles.carte, Ombres.petite]}>
          <Text style={styles.carteTitre}>Client</Text>
          <View style={styles.infoLigne}>
            <Ionicons name="person-outline" size={18} color={Couleurs.texteSecondaire} />
            <Text style={styles.infoValeur}>{course.prenomClient}</Text>
          </View>
          <View style={styles.infoLigne}>
            <Ionicons name="call-outline" size={18} color={Couleurs.texteSecondaire} />
            <Text style={styles.infoValeur}>{formaterTelephone(course.telephoneClient)}</Text>
          </View>
        </View>

        {/* Chauffeur */}
        <View style={[styles.carte, Ombres.petite]}>
          <Text style={styles.carteTitre}>Attribution</Text>
          {course.chauffeurNom ? (
            <View style={styles.chauffeurBanner}>
              <View style={styles.chauffeurAvatar}>
                <Ionicons name="person" size={20} color={Couleurs.jauneAccent} />
              </View>
              <View>
                <Text style={styles.chauffeurNom}>{course.chauffeurNom}</Text>
                <Text style={styles.chauffeurSub}>Chauffeur assigné</Text>
              </View>
            </View>
          ) : (
            <View style={styles.nonAssigne}>
              <Ionicons name="time-outline" size={20} color={Couleurs.texteSecondaire} />
              <Text style={styles.texteNonAssigne}>En attente d'un chauffeur...</Text>
            </View>
          )}
        </View>

        {/* Informations médicales */}
        {course.infosMedicales && (
          <View style={[styles.carte, styles.carteMedicale, Ombres.petite]}>
            <View style={styles.carteTitreRow}>
              <Ionicons name="medical" size={16} color={Couleurs.erreur} />
              <Text style={[styles.carteTitre, { color: Couleurs.erreur }]}>Informations médicales</Text>
            </View>
            {course.infosMedicales.nomPatient && (
              <View style={styles.infoLigne}>
                <Ionicons name="person-outline" size={18} color={Couleurs.texteSecondaire} />
                <Text style={styles.infoValeur}>Patient : {course.infosMedicales.nomPatient}</Text>
              </View>
            )}
            {course.infosMedicales.typeAssistance && (
              <View style={styles.infoLigne}>
                <Ionicons name="medkit-outline" size={18} color={Couleurs.texteSecondaire} />
                <Text style={styles.infoValeur}>{course.infosMedicales.typeAssistance}</Text>
              </View>
            )}
            {course.infosMedicales.fauteuilRoulant && (
              <View style={styles.infoLigne}>
                <Ionicons name="accessibility" size={18} color={Couleurs.texteSecondaire} />
                <Text style={styles.infoValeur}>Fauteuil roulant requis</Text>
              </View>
            )}
            {course.infosMedicales.brancardage && (
              <View style={styles.infoLigne}>
                <Ionicons name="bed" size={18} color={Couleurs.texteSecondaire} />
                <Text style={styles.infoValeur}>Brancardage requis</Text>
              </View>
            )}
          </View>
        )}

        {/* Note interne */}
        <View style={[styles.carte, Ombres.petite]}>
          <View style={styles.noteTitreLigne}>
            <Text style={styles.carteTitre}>Note interne</Text>
            {estDispatch && !enEdition && (
              <TouchableOpacity onPress={() => setEnEdition(true)}>
                <Ionicons name="pencil-outline" size={18} color={Couleurs.texteSecondaire} />
              </TouchableOpacity>
            )}
          </View>

          {enEdition ? (
            <>
              <TextInput
                style={styles.noteInput}
                value={note}
                onChangeText={setNote}
                multiline
                numberOfLines={4}
                placeholder="Informations pour le chauffeur..."
                placeholderTextColor={Couleurs.texteTertiaire}
                selectionColor={Couleurs.jauneAccent}
              />
              <View style={styles.noteActions}>
                <TouchableOpacity
                  style={styles.btnAnnulerNote}
                  onPress={() => { setEnEdition(false); setNote(course.noteInterne ?? ''); }}
                >
                  <Text style={styles.texteAnnulerNote}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btnSauveNote, sauvegarde && { opacity: 0.5 }]}
                  onPress={sauvegarderNote}
                  disabled={sauvegarde}
                >
                  <Text style={styles.texteSauveNote}>{sauvegarde ? '...' : 'Sauvegarder'}</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <Text style={styles.noteTexte}>
              {course.noteInterne ?? 'Aucune note pour cette course.'}
            </Text>
          )}
        </View>

        {/* Actions statut (dispatch uniquement) */}
        {estDispatch && course.statut !== 'terminee' && course.statut !== 'annulee' && (
          <View style={[styles.carte, Ombres.petite]}>
            <Text style={styles.carteTitre}>Actions</Text>
            <View style={styles.actionsRow}>
              {BOUTONS_STATUT.map((btn) => (
                <TouchableOpacity
                  key={btn.id}
                  style={[styles.actionBtn, { borderColor: btn.couleur + '40' }]}
                  onPress={() => changerStatut(btn.id)}
                >
                  <Ionicons name={btn.icone as any} size={20} color={btn.couleur} />
                  <Text style={[styles.actionBtnTexte, { color: btn.couleur }]}>{btn.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Couleurs.fondPrincipal },
  chargement: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  texteChargement: { fontSize: Typographie.taille.base, color: Couleurs.texteSecondaire },
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Espacement.base,
    backgroundColor: Couleurs.fondCarte,
    borderBottomWidth: 1,
    borderBottomColor: Couleurs.bordure,
  },
  btnRetour: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Couleurs.fondPrincipal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titre: {
    fontSize: Typographie.taille.lg,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
  },
  scrollContent: { padding: Espacement.base, gap: Espacement.md, paddingBottom: Espacement.xxxl },
  carte: {
    backgroundColor: Couleurs.fondCarte,
    borderRadius: Bordures.rayon.xl,
    padding: Espacement.base,
    gap: Espacement.md,
  },
  carteMedicale: {
    borderWidth: 1.5,
    borderColor: Couleurs.erreur + '25',
  },
  carteEntete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  numeroCourse: {
    fontSize: Typographie.taille.lg,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
  },
  badges: { flexDirection: 'row', gap: Espacement.sm },
  dateCreation: {
    fontSize: Typographie.taille.sm,
    color: Couleurs.texteSecondaire,
    marginTop: -Espacement.sm,
  },
  carteTrajet: { gap: Espacement.md },
  carteTitre: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  carteTitreRow: { flexDirection: 'row', alignItems: 'center', gap: Espacement.sm },
  trajetContainer: { gap: 4 },
  trajetLigne: { flexDirection: 'row', alignItems: 'flex-start', gap: Espacement.md },
  colIndicateur: { width: 20, alignItems: 'center', paddingTop: 2 },
  pointDepart: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Couleurs.jauneAccent,
  },
  ligneConnexion: {
    width: 2,
    height: 20,
    backgroundColor: Couleurs.bordure,
    marginTop: 3,
    marginBottom: -4,
  },
  pointArrivee: {
    width: 12,
    height: 12,
    borderRadius: 3,
    backgroundColor: Couleurs.succes,
  },
  trajetInfo: { flex: 1 },
  trajetLabel: {
    fontSize: 10,
    color: Couleurs.texteSecondaire,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  trajetAdresse: {
    fontSize: Typographie.taille.base,
    fontWeight: Typographie.poids.semiBold,
    color: Couleurs.textePrimaire,
  },
  dateHeureBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacement.sm,
    backgroundColor: Couleurs.fondPrincipal,
    borderRadius: Bordures.rayon.md,
    padding: Espacement.md,
  },
  dateHeure: {
    fontSize: Typographie.taille.base,
    fontWeight: Typographie.poids.semiBold,
    color: Couleurs.textePrimaire,
  },
  infoLigne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacement.md,
    backgroundColor: Couleurs.fondPrincipal,
    borderRadius: Bordures.rayon.md,
    padding: Espacement.md,
  },
  infoValeur: {
    fontSize: Typographie.taille.base,
    fontWeight: Typographie.poids.moyen,
    color: Couleurs.textePrimaire,
  },
  chauffeurBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacement.md,
    backgroundColor: Couleurs.fondPrincipal,
    borderRadius: Bordures.rayon.md,
    padding: Espacement.md,
  },
  chauffeurAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Couleurs.jauneAccent + '25',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chauffeurNom: {
    fontSize: Typographie.taille.base,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
  },
  chauffeurSub: {
    fontSize: Typographie.taille.sm,
    color: Couleurs.texteSecondaire,
    marginTop: 1,
  },
  nonAssigne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacement.md,
    backgroundColor: Couleurs.fondPrincipal,
    borderRadius: Bordures.rayon.md,
    padding: Espacement.md,
  },
  texteNonAssigne: {
    fontSize: Typographie.taille.base,
    color: Couleurs.texteSecondaire,
    fontStyle: 'italic',
  },
  noteTitreLigne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  noteTexte: {
    fontSize: Typographie.taille.base,
    color: course => course ? Couleurs.textePrimaire : Couleurs.texteSecondaire,
    lineHeight: 22,
    fontStyle: 'italic',
  } as any,
  noteInput: {
    backgroundColor: Couleurs.fondPrincipal,
    borderRadius: Bordures.rayon.md,
    borderWidth: 1.5,
    borderColor: Couleurs.jauneAccent,
    padding: Espacement.md,
    fontSize: Typographie.taille.base,
    color: Couleurs.textePrimaire,
    minHeight: 90,
    textAlignVertical: 'top',
  },
  noteActions: {
    flexDirection: 'row',
    gap: Espacement.sm,
    justifyContent: 'flex-end',
  },
  btnAnnulerNote: {
    paddingHorizontal: Espacement.md,
    paddingVertical: Espacement.sm,
    borderRadius: Bordures.rayon.md,
    backgroundColor: Couleurs.fondPrincipal,
    borderWidth: 1,
    borderColor: Couleurs.bordure,
  },
  texteAnnulerNote: {
    fontSize: Typographie.taille.sm,
    color: Couleurs.texteSecondaire,
  },
  btnSauveNote: {
    paddingHorizontal: Espacement.md,
    paddingVertical: Espacement.sm,
    borderRadius: Bordures.rayon.md,
    backgroundColor: Couleurs.jauneAccent,
  },
  texteSauveNote: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.noir,
  },
  actionsRow: { flexDirection: 'row', gap: Espacement.sm, flexWrap: 'wrap' },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Espacement.sm,
    paddingVertical: Espacement.md,
    borderRadius: Bordures.rayon.md,
    borderWidth: 1.5,
    backgroundColor: Couleurs.fondPrincipal,
    minWidth: 100,
  },
  actionBtnTexte: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.semiBold,
  },
});
