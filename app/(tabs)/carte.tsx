import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { useAppStore } from '../../src/store';
import { ecouterChauffeursActifs } from '../../src/firebase/chauffeurs';
import { Couleurs, Typographie, Espacement, Bordures, Ombres } from '../../src/constants/theme';
import { StatutChauffeurBadge } from '../../src/components/StatutBadge';
import { Chauffeur, StatutChauffeur } from '../../src/types';
import { getInitiales } from '../../src/utils/formatters';

const COULEUR_MARQUEUR: Record<StatutChauffeur, string> = {
  disponible: Couleurs.disponible,
  en_course: Couleurs.enCourse,
  en_station: Couleurs.enStation,
  hors_ligne: Couleurs.horsLigne,
};

const FILTRE_OPTIONS: { id: StatutChauffeur | 'tous'; label: string }[] = [
  { id: 'tous', label: 'Tous' },
  { id: 'disponible', label: 'Disponibles' },
  { id: 'en_course', label: 'En course' },
  { id: 'en_station', label: 'En station' },
];

// Région par défaut : Creil, Oise (60)
const REGION_INITIALE = {
  latitude: 49.2573,
  longitude: 2.4818,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

export default function CarteScreen() {
  const { centrale, chauffeurs, setChauffeurs, modeDemo } = useAppStore();
  const [filtreStatut, setFiltreStatut] = useState<StatutChauffeur | 'tous'>('tous');
  const [chauffeurSelectionne, setChauffeurSelectionne] = useState<Chauffeur | null>(null);
  const mapRef = useRef<MapView>(null);

  // ── Écoute temps réel des chauffeurs ────────────────────────────────────────
  useEffect(() => {
    if (modeDemo || !centrale?.id) return;
    const desabonner = ecouterChauffeursActifs(centrale.id, setChauffeurs);
    return () => desabonner();
  }, [centrale?.id, modeDemo]);

  // ── Demande de permission de localisation ────────────────────────────────────
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Localisation requise',
          'Autorisez la localisation pour voir votre position sur la carte.',
          [{ text: 'OK' }]
        );
      }
    })();
  }, []);

  // ── Centrer sur un chauffeur ──────────────────────────────────────────────────
  const centrerSurChauffeur = (chauffeur: Chauffeur) => {
    if (!chauffeur.localisation) return;
    mapRef.current?.animateToRegion({
      ...chauffeur.localisation,
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
    }, 800);
  };

  const chauffeursFiltres = chauffeurs.filter((c) =>
    filtreStatut === 'tous' ? true : c.statut === filtreStatut
  );

  const chauffeursPosistion = chauffeursFiltres.filter((c) => !!c.localisation);

  const handleMarkerPress = (chauffeur: Chauffeur) => {
    setChauffeurSelectionne(chauffeur);
  };

  const compteParStatut = (statut: StatutChauffeur) =>
    chauffeurs.filter((c) => c.statut === statut).length;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* En-tête */}
      <View style={styles.entete}>
        <Text style={styles.titre}>Carte flotte</Text>
        <View style={styles.statsRapides}>
          <View style={[styles.statPill, { backgroundColor: Couleurs.disponible + '20' }]}>
            <View style={[styles.statPoint, { backgroundColor: Couleurs.disponible }]} />
            <Text style={[styles.statTexte, { color: Couleurs.disponible }]}>
              {compteParStatut('disponible')}
            </Text>
          </View>
          <View style={[styles.statPill, { backgroundColor: Couleurs.enCourse + '20' }]}>
            <View style={[styles.statPoint, { backgroundColor: Couleurs.enCourse }]} />
            <Text style={[styles.statTexte, { color: Couleurs.enCourse }]}>
              {compteParStatut('en_course')}
            </Text>
          </View>
        </View>
      </View>

      {/* Carte */}
      <View style={styles.carteContainer}>
        <MapView
          ref={mapRef}
          style={styles.carte}
          provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
          initialRegion={REGION_INITIALE}
          showsUserLocation
          showsMyLocationButton={false}
          showsCompass={false}
          mapType="standard"
        >
          {chauffeursPosistion.map((chauffeur) => (
            <Marker
              key={chauffeur.id}
              coordinate={chauffeur.localisation!}
              onPress={() => handleMarkerPress(chauffeur)}
            >
              <View style={styles.marqueurContainer}>
                <View
                  style={[
                    styles.marqueur,
                    { backgroundColor: COULEUR_MARQUEUR[chauffeur.statut] },
                  ]}
                >
                  <Text style={styles.texteMarqueur}>
                    {getInitiales(chauffeur.prenom, chauffeur.nom)}
                  </Text>
                </View>
                <View
                  style={[
                    styles.marqueurPointe,
                    { borderTopColor: COULEUR_MARQUEUR[chauffeur.statut] },
                  ]}
                />
              </View>
            </Marker>
          ))}
        </MapView>

        {/* Filtres flottants */}
        <View style={styles.filtresFlottants}>
          {FILTRE_OPTIONS.map((f) => (
            <TouchableOpacity
              key={f.id}
              style={[
                styles.filtreBtn,
                filtreStatut === f.id && styles.filtreBtnActif,
              ]}
              onPress={() => setFiltreStatut(f.id as any)}
            >
              <Text
                style={[
                  styles.texteFiltre,
                  filtreStatut === f.id && styles.texteFiltreActif,
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Bouton recentrer */}
        <TouchableOpacity
          style={styles.btnRecentrer}
          onPress={() => mapRef.current?.animateToRegion(REGION_INITIALE, 800)}
        >
          <Ionicons name="locate" size={22} color={Couleurs.textePrimaire} />
        </TouchableOpacity>
      </View>

      {/* Liste chauffeurs */}
      <View style={styles.panneauChauffeurs}>
        <Text style={styles.panneauTitre}>
          {chauffeursFiltres.length} chauffeur{chauffeursFiltres.length !== 1 ? 's' : ''}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollChauffeurs}>
          {chauffeursFiltres.map((chauffeur) => (
            <TouchableOpacity
              key={chauffeur.id}
              style={styles.carteChauffeur}
              onPress={() => {
                handleMarkerPress(chauffeur);
                centrerSurChauffeur(chauffeur);
              }}
            >
              <View
                style={[
                  styles.avatarChauffeur,
                  { borderColor: COULEUR_MARQUEUR[chauffeur.statut] },
                ]}
              >
                <Text style={styles.initialesChauffeur}>
                  {getInitiales(chauffeur.prenom, chauffeur.nom)}
                </Text>
              </View>
              <Text style={styles.nomChauffeur} numberOfLines={1}>
                {chauffeur.prenom}
              </Text>
              <StatutChauffeurBadge statut={chauffeur.statut} compact />
            </TouchableOpacity>
          ))}
          {chauffeursFiltres.length === 0 && (
            <View style={styles.videFlotte}>
              <Text style={styles.texteVideFlotte}>Aucun chauffeur</Text>
            </View>
          )}
        </ScrollView>
      </View>

      {/* Modal détail chauffeur */}
      <Modal
        visible={!!chauffeurSelectionne}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setChauffeurSelectionne(null)}
      >
        {chauffeurSelectionne && (
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalEntete}>
              <Text style={styles.modalTitre}>Détail chauffeur</Text>
              <TouchableOpacity
                style={styles.btnFermerModal}
                onPress={() => setChauffeurSelectionne(null)}
              >
                <Ionicons name="close" size={20} color={Couleurs.textePrimaire} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalContenu}>
              {/* Avatar + statut */}
              <View style={styles.chauffeurHero}>
                <View
                  style={[
                    styles.avatarGrand,
                    { borderColor: COULEUR_MARQUEUR[chauffeurSelectionne.statut] },
                  ]}
                >
                  <Text style={styles.initialesGrand}>
                    {getInitiales(chauffeurSelectionne.prenom, chauffeurSelectionne.nom)}
                  </Text>
                </View>
                <Text style={styles.nomComplet}>
                  {chauffeurSelectionne.prenom} {chauffeurSelectionne.nom}
                </Text>
                <StatutChauffeurBadge statut={chauffeurSelectionne.statut} />
              </View>

              {/* Infos */}
              <View style={styles.infoGrid}>
                {[
                  { icone: 'call-outline', label: 'Téléphone', valeur: chauffeurSelectionne.telephone },
                  { icone: 'car-outline', label: 'Véhicule', valeur: chauffeurSelectionne.modeleVehicule },
                  { icone: 'key-outline', label: 'Immatriculation', valeur: chauffeurSelectionne.numeroVehicule },
                  {
                    icone: 'checkmark-circle-outline',
                    label: 'Courses terminées',
                    valeur: String(chauffeurSelectionne.coursesTerminees ?? 0),
                  },
                ].map((info) => (
                  <View key={info.label} style={styles.infoItem}>
                    <Ionicons name={info.icone as any} size={20} color={Couleurs.jauneAccent} />
                    <View>
                      <Text style={styles.infoLabel}>{info.label}</Text>
                      <Text style={styles.infoValeur}>{info.valeur}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>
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
  titre: {
    fontSize: Typographie.taille.xl,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
  },
  statsRapides: { flexDirection: 'row', gap: Espacement.sm },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Espacement.md,
    paddingVertical: 5,
    borderRadius: Bordures.rayon.plein,
  },
  statPoint: { width: 7, height: 7, borderRadius: 4 },
  statTexte: { fontSize: Typographie.taille.sm, fontWeight: Typographie.poids.bold },
  carteContainer: { flex: 1, position: 'relative' },
  carte: { flex: 1 },
  marqueurContainer: { alignItems: 'center' },
  marqueur: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Couleurs.blanc,
    ...Ombres.moyenne,
  },
  texteMarqueur: {
    fontSize: 12,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.blanc,
  },
  marqueurPointe: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -1,
  },
  filtresFlottants: {
    position: 'absolute',
    top: Espacement.md,
    left: Espacement.md,
    flexDirection: 'row',
    gap: Espacement.xs,
    flexWrap: 'wrap',
  },
  filtreBtn: {
    paddingHorizontal: Espacement.md,
    paddingVertical: 7,
    borderRadius: Bordures.rayon.plein,
    backgroundColor: Couleurs.fondCarte,
    ...Ombres.petite,
    borderWidth: 1,
    borderColor: Couleurs.bordure,
  },
  filtreBtnActif: {
    backgroundColor: Couleurs.noir,
    borderColor: Couleurs.noir,
  },
  texteFiltre: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.semiBold,
    color: Couleurs.texteSecondaire,
  },
  texteFiltreActif: { color: Couleurs.blanc },
  btnRecentrer: {
    position: 'absolute',
    bottom: Espacement.base,
    right: Espacement.base,
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Couleurs.fondCarte,
    alignItems: 'center',
    justifyContent: 'center',
    ...Ombres.moyenne,
    borderWidth: 1,
    borderColor: Couleurs.bordure,
  },
  panneauChauffeurs: {
    backgroundColor: Couleurs.fondCarte,
    borderTopWidth: 1,
    borderTopColor: Couleurs.bordure,
    paddingTop: Espacement.md,
    paddingBottom: Espacement.sm,
  },
  panneauTitre: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.texteSecondaire,
    paddingHorizontal: Espacement.base,
    marginBottom: Espacement.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  scrollChauffeurs: {
    paddingHorizontal: Espacement.base,
    gap: Espacement.md,
    paddingBottom: Espacement.sm,
  },
  carteChauffeur: {
    alignItems: 'center',
    gap: 5,
    width: 64,
  },
  avatarChauffeur: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Couleurs.fondPrincipal,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
  },
  initialesChauffeur: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
  },
  nomChauffeur: {
    fontSize: 11,
    fontWeight: Typographie.poids.moyen,
    color: Couleurs.textePrimaire,
    textAlign: 'center',
  },
  videFlotte: { padding: Espacement.base },
  texteVideFlotte: {
    fontSize: Typographie.taille.sm,
    color: Couleurs.texteSecondaire,
  },
  // Modal
  modalContainer: { flex: 1, backgroundColor: Couleurs.fondPrincipal },
  modalEntete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Espacement.base,
    borderBottomWidth: 1,
    borderBottomColor: Couleurs.bordure,
    backgroundColor: Couleurs.fondCarte,
  },
  modalTitre: {
    fontSize: Typographie.taille.lg,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
  },
  btnFermerModal: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Couleurs.fondPrincipal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContenu: { padding: Espacement.base, gap: Espacement.lg },
  chauffeurHero: {
    backgroundColor: Couleurs.fondCarte,
    borderRadius: Bordures.rayon.xxl,
    padding: Espacement.xl,
    alignItems: 'center',
    gap: Espacement.md,
    ...Ombres.petite,
  },
  avatarGrand: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Couleurs.fondPrincipal,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
  },
  initialesGrand: {
    fontSize: Typographie.taille.xl,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
  },
  nomComplet: {
    fontSize: Typographie.taille.xl,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
  },
  infoGrid: {
    backgroundColor: Couleurs.fondCarte,
    borderRadius: Bordures.rayon.xl,
    overflow: 'hidden',
    ...Ombres.petite,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacement.md,
    padding: Espacement.base,
    borderBottomWidth: 1,
    borderBottomColor: Couleurs.bordure,
  },
  infoLabel: {
    fontSize: Typographie.taille.xs,
    color: Couleurs.texteSecondaire,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  infoValeur: {
    fontSize: Typographie.taille.base,
    fontWeight: Typographie.poids.semiBold,
    color: Couleurs.textePrimaire,
  },
});
