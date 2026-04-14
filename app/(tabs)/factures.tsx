import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../src/store';
import { getFactures, creerFacture, dupliquerFacture } from '../../src/firebase/factures';
import { Couleurs, Typographie, Espacement, Bordures, Ombres } from '../../src/constants/theme';
import { Facture, Course } from '../../src/types';
import {
  formaterDateCourte,
  formaterHeure,
  formaterMontant,
  formaterDateRelative,
} from '../../src/utils/formatters';
import { imprimerFacture, partagerFacturePDF } from '../../src/utils/pdfGenerator';

interface InfosPrestataire {
  nomChauffeur: string;
  prenomChauffeur: string;
  siretChauffeur: string;
  adresseChauffeur: string;
  telephoneChauffeur: string;
}

// Infos prestataire par défaut (à remplir par l'utilisateur dans les paramètres)
const PRESTATAIRE_DEFAUT: InfosPrestataire = {
  nomChauffeur: '',
  prenomChauffeur: '',
  siretChauffeur: '',
  adresseChauffeur: '',
  telephoneChauffeur: '',
};

export default function FacturesScreen() {
  const { centrale, courses, modeDemo } = useAppStore();
  const [factures, setFactures] = useState<Facture[]>([]);
  const [chargement, setChargement] = useState(false);
  const [modalNouvelle, setModalNouvelle] = useState(false);
  const [courseSelectionnee, setCourseSelectionnee] = useState<Course | null>(null);
  const [prestataire, setPrestataire] = useState<InfosPrestataire>({ ...PRESTATAIRE_DEFAUT });
  const [montantHT, setMontantHT] = useState('');
  const [tauxTVA, setTauxTVA] = useState('10');
  const [creation, setCreation] = useState(false);

  // ── Charger les factures ─────────────────────────────────────────────────────
  useEffect(() => {
    if (modeDemo || !centrale?.id) return;
    chargerFactures();
  }, [centrale?.id, modeDemo]);

  const chargerFactures = async () => {
    if (!centrale?.id) return;
    setChargement(true);
    try {
      const liste = await getFactures(centrale.id);
      setFactures(liste);
    } catch {
      Alert.alert('Erreur', 'Impossible de charger les factures.');
    } finally {
      setChargement(false);
    }
  };

  // ── Créer une facture ────────────────────────────────────────────────────────
  const creerNouvelleFacture = async () => {
    if (!courseSelectionnee || !centrale?.id) return;
    if (!prestataire.nomChauffeur || !prestataire.siretChauffeur || !montantHT) {
      Alert.alert('Champs requis', 'Renseignez toutes les informations du prestataire et le montant.');
      return;
    }

    setCreation(true);
    try {
      if (modeDemo) {
        await new Promise((r) => setTimeout(r, 600));
        Alert.alert('Facture créée !', 'La facture a été générée (mode démonstration).');
        setModalNouvelle(false);
        return;
      }

      await creerFacture(
        centrale.id,
        courseSelectionnee,
        prestataire,
        { montantHT: parseFloat(montantHT), tauxTVA: parseFloat(tauxTVA) }
      );
      await chargerFactures();
      setModalNouvelle(false);
      Alert.alert('Facture créée !', 'La facture a été générée avec succès.');
    } catch {
      Alert.alert('Erreur', 'Impossible de créer la facture.');
    } finally {
      setCreation(false);
    }
  };

  // ── Dupliquer une facture ────────────────────────────────────────────────────
  const handleDupliquer = async (facture: Facture) => {
    Alert.alert(
      'Dupliquer la facture',
      `Créer un duplicata de la facture ${facture.numeroFacture} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Dupliquer',
          onPress: async () => {
            if (!centrale?.id) return;
            try {
              await dupliquerFacture(centrale.id, facture);
              await chargerFactures();
            } catch {
              Alert.alert('Erreur', 'Impossible de dupliquer la facture.');
            }
          },
        },
      ]
    );
  };

  // ── Cours terminées disponibles pour facturation ─────────────────────────────
  const coursesTerminees = courses.filter((c) => c.statut === 'terminee');

  const renderFacture = ({ item }: { item: Facture }) => (
    <View style={[styles.carteFacture, Ombres.petite]}>
      {item.estDupliquee && (
        <View style={styles.bandeauDuplicata}>
          <Text style={styles.texteDuplicata}>DUPLICATA</Text>
        </View>
      )}

      <View style={styles.facEntete}>
        <View>
          <Text style={styles.facNumero}>{item.numeroFacture}</Text>
          <Text style={styles.facDate}>{formaterDateRelative(item.genereLe)}</Text>
        </View>
        <Text style={styles.facMontant}>{formaterMontant(item.montantTTC)}</Text>
      </View>

      <View style={styles.facTrajet}>
        <View style={styles.facAdresseLigne}>
          <View style={styles.pointDepart} />
          <Text style={styles.facAdresse} numberOfLines={1}>{item.adresseDepart}</Text>
        </View>
        <View style={styles.facAdresseLigne}>
          <View style={styles.pointArrivee} />
          <Text style={styles.facAdresse} numberOfLines={1}>{item.adresseArrivee}</Text>
        </View>
      </View>

      <View style={styles.facPied}>
        <Text style={styles.facClient}>
          {item.prenomClient} — {formaterDateCourte(item.dateHeure)} à {formaterHeure(item.dateHeure)}
        </Text>
        <View style={styles.facActions}>
          <TouchableOpacity
            style={styles.facBtnAction}
            onPress={() => imprimerFacture(item).catch(() => Alert.alert('Erreur', 'Impression impossible.'))}
          >
            <Ionicons name="print-outline" size={18} color={Couleurs.textePrimaire} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.facBtnAction}
            onPress={() => partagerFacturePDF(item).catch(() => Alert.alert('Erreur', 'Partage impossible.'))}
          >
            <Ionicons name="share-outline" size={18} color={Couleurs.textePrimaire} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.facBtnAction}
            onPress={() => handleDupliquer(item)}
          >
            <Ionicons name="copy-outline" size={18} color={Couleurs.textePrimaire} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* En-tête */}
      <View style={styles.entete}>
        <Text style={styles.titre}>Factures</Text>
        <TouchableOpacity
          style={styles.btnNouv}
          onPress={() => setModalNouvelle(true)}
        >
          <Ionicons name="add" size={20} color={Couleurs.noir} />
          <Text style={styles.texteBtnNouv}>Nouvelle</Text>
        </TouchableOpacity>
      </View>

      {/* Liste des factures */}
      <FlatList
        data={factures}
        keyExtractor={(item) => item.id}
        renderItem={renderFacture}
        contentContainerStyle={styles.liste}
        showsVerticalScrollIndicator={false}
        onRefresh={chargerFactures}
        refreshing={chargement}
        ListEmptyComponent={
          <View style={styles.vide}>
            <Ionicons name="receipt-outline" size={56} color={Couleurs.texteTertiaire} />
            <Text style={styles.videTitle}>Aucune facture</Text>
            <Text style={styles.videSub}>
              {modeDemo
                ? 'En mode démo, les factures créées ne sont pas persistées.'
                : 'Créez votre première facture en appuyant sur "+ Nouvelle".'}
            </Text>
          </View>
        }
      />

      {/* Modal création facture */}
      <Modal
        visible={modalNouvelle}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalNouvelle(false)}
      >
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalEntete}>
            <Text style={styles.modalTitre}>Nouvelle facture</Text>
            <TouchableOpacity
              style={styles.btnFermer}
              onPress={() => setModalNouvelle(false)}
            >
              <Ionicons name="close" size={20} color={Couleurs.textePrimaire} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalContenu} showsVerticalScrollIndicator={false}>
            {/* Sélection course */}
            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitre}>Course à facturer</Text>
              {coursesTerminees.length === 0 ? (
                <View style={styles.aucuneCourse}>
                  <Ionicons name="information-circle-outline" size={24} color={Couleurs.texteSecondaire} />
                  <Text style={styles.texteAucuneCourse}>
                    Aucune course terminée disponible.
                  </Text>
                </View>
              ) : (
                coursesTerminees.map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    style={[
                      styles.coursePicker,
                      courseSelectionnee?.id === c.id && styles.coursePickerActif,
                    ]}
                    onPress={() => setCourseSelectionnee(c)}
                  >
                    <View style={styles.coursePickerContent}>
                      <Text style={styles.coursePickerNum}>{c.numeroCourse}</Text>
                      <Text style={styles.coursePickerTrajet} numberOfLines={1}>
                        {c.depart.adresse} → {c.arrivee.adresse}
                      </Text>
                    </View>
                    {courseSelectionnee?.id === c.id && (
                      <Ionicons name="checkmark-circle" size={22} color={Couleurs.jauneAccent} />
                    )}
                  </TouchableOpacity>
                ))
              )}
            </View>

            {/* Infos prestataire */}
            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitre}>Prestataire (chauffeur)</Text>
              {[
                { champ: 'prenomChauffeur', label: 'Prénom', placeholder: 'Jean' },
                { champ: 'nomChauffeur', label: 'Nom', placeholder: 'Martin' },
                { champ: 'siretChauffeur', label: 'SIRET', placeholder: '123 456 789 00001', kbType: 'numeric' },
                { champ: 'adresseChauffeur', label: 'Adresse', placeholder: '1 Rue de la Paix, 60100 Creil' },
                { champ: 'telephoneChauffeur', label: 'Téléphone', placeholder: '06 12 34 56 78', kbType: 'phone-pad' },
              ].map(({ champ, label, placeholder, kbType }) => (
                <View key={champ} style={styles.champModal}>
                  <Text style={styles.champModalLabel}>{label}</Text>
                  <TextInput
                    style={styles.champModalInput}
                    placeholder={placeholder}
                    placeholderTextColor={Couleurs.texteTertiaire}
                    value={(prestataire as any)[champ]}
                    onChangeText={(v) => setPrestataire((p) => ({ ...p, [champ]: v }))}
                    keyboardType={(kbType as any) ?? 'default'}
                  />
                </View>
              ))}
            </View>

            {/* Tarification */}
            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitre}>Tarification</Text>
              <View style={styles.rowMontant}>
                <View style={[styles.champModal, { flex: 2 }]}>
                  <Text style={styles.champModalLabel}>Montant HT (€)</Text>
                  <TextInput
                    style={styles.champModalInput}
                    placeholder="0.00"
                    placeholderTextColor={Couleurs.texteTertiaire}
                    value={montantHT}
                    onChangeText={setMontantHT}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={[styles.champModal, { flex: 1 }]}>
                  <Text style={styles.champModalLabel}>TVA (%)</Text>
                  <TextInput
                    style={styles.champModalInput}
                    placeholder="10"
                    placeholderTextColor={Couleurs.texteTertiaire}
                    value={tauxTVA}
                    onChangeText={setTauxTVA}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>

              {montantHT && tauxTVA && (
                <View style={styles.recapMontant}>
                  <View style={styles.recapLigne}>
                    <Text style={styles.recapLabel}>HT</Text>
                    <Text style={styles.recapValeur}>{formaterMontant(parseFloat(montantHT) || 0)}</Text>
                  </View>
                  <View style={styles.recapLigne}>
                    <Text style={styles.recapLabel}>TVA ({tauxTVA}%)</Text>
                    <Text style={styles.recapValeur}>
                      {formaterMontant((parseFloat(montantHT) || 0) * (parseFloat(tauxTVA) / 100))}
                    </Text>
                  </View>
                  <View style={[styles.recapLigne, styles.recapTotal]}>
                    <Text style={styles.recapTotalLabel}>TTC</Text>
                    <Text style={styles.recapTotalValeur}>
                      {formaterMontant((parseFloat(montantHT) || 0) * (1 + parseFloat(tauxTVA) / 100))}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          </ScrollView>

          {/* Bouton créer */}
          <View style={styles.modalPied}>
            <TouchableOpacity
              style={[styles.btnCreerFacture, creation && styles.btnDesactive]}
              onPress={creerNouvelleFacture}
              disabled={creation}
            >
              <Ionicons name="receipt" size={18} color={Couleurs.noir} />
              <Text style={styles.texteCreer}>
                {creation ? 'Création...' : 'Créer la facture'}
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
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
  btnNouv: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacement.xs,
    backgroundColor: Couleurs.jauneAccent,
    paddingHorizontal: Espacement.md,
    paddingVertical: Espacement.sm,
    borderRadius: Bordures.rayon.md,
  },
  texteBtnNouv: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.noir,
  },
  liste: { padding: Espacement.base, gap: Espacement.md, paddingBottom: Espacement.xxxl },
  carteFacture: {
    backgroundColor: Couleurs.fondCarte,
    borderRadius: Bordures.rayon.xl,
    overflow: 'hidden',
  },
  bandeauDuplicata: {
    backgroundColor: Couleurs.enCourse,
    paddingVertical: 4,
    alignItems: 'center',
  },
  texteDuplicata: {
    fontSize: 10,
    fontWeight: Typographie.poids.extraBold,
    color: Couleurs.blanc,
    letterSpacing: 2,
  },
  facEntete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: Espacement.base,
    paddingBottom: Espacement.sm,
  },
  facNumero: {
    fontSize: Typographie.taille.base,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
  },
  facDate: {
    fontSize: Typographie.taille.xs,
    color: Couleurs.texteSecondaire,
    marginTop: 2,
  },
  facMontant: {
    fontSize: Typographie.taille.xl,
    fontWeight: Typographie.poids.extraBold,
    color: Couleurs.jauneAccent,
  },
  facTrajet: {
    marginHorizontal: Espacement.base,
    backgroundColor: Couleurs.fondPrincipal,
    borderRadius: Bordures.rayon.md,
    padding: Espacement.md,
    gap: 8,
  },
  facAdresseLigne: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pointDepart: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Couleurs.jauneAccent,
    flexShrink: 0,
  },
  pointArrivee: {
    width: 8,
    height: 8,
    borderRadius: 2,
    backgroundColor: Couleurs.succes,
    flexShrink: 0,
  },
  facAdresse: {
    flex: 1,
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.moyen,
    color: Couleurs.textePrimaire,
  },
  facPied: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Espacement.base,
    paddingTop: Espacement.sm,
  },
  facClient: { fontSize: Typographie.taille.sm, color: Couleurs.texteSecondaire, flex: 1 },
  facActions: { flexDirection: 'row', gap: Espacement.sm },
  facBtnAction: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Couleurs.fondPrincipal,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Couleurs.bordure,
  },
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
  },
  // Modal
  modalSafe: { flex: 1, backgroundColor: Couleurs.fondPrincipal },
  modalEntete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Espacement.base,
    paddingTop: Espacement.lg,
    backgroundColor: Couleurs.fondCarte,
    borderBottomWidth: 1,
    borderBottomColor: Couleurs.bordure,
  },
  modalTitre: {
    fontSize: Typographie.taille.xl,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
  },
  btnFermer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Couleurs.fondPrincipal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContenu: { padding: Espacement.base, gap: Espacement.md, paddingBottom: Espacement.xxxl },
  modalSection: {
    backgroundColor: Couleurs.fondCarte,
    borderRadius: Bordures.rayon.xl,
    padding: Espacement.base,
    gap: Espacement.md,
    ...Ombres.petite,
  },
  modalSectionTitre: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  aucuneCourse: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacement.sm,
    padding: Espacement.md,
    backgroundColor: Couleurs.fondPrincipal,
    borderRadius: Bordures.rayon.md,
  },
  texteAucuneCourse: {
    fontSize: Typographie.taille.sm,
    color: Couleurs.texteSecondaire,
  },
  coursePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Couleurs.fondPrincipal,
    borderRadius: Bordures.rayon.md,
    padding: Espacement.md,
    borderWidth: 1.5,
    borderColor: Couleurs.bordure,
  },
  coursePickerActif: {
    borderColor: Couleurs.jauneAccent,
    backgroundColor: '#FFFCF0',
  },
  coursePickerContent: { flex: 1 },
  coursePickerNum: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
  },
  coursePickerTrajet: {
    fontSize: Typographie.taille.xs,
    color: Couleurs.texteSecondaire,
    marginTop: 2,
  },
  champModal: { gap: 4 },
  champModalLabel: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.semiBold,
    color: Couleurs.textePrimaire,
  },
  champModalInput: {
    backgroundColor: Couleurs.fondPrincipal,
    borderRadius: Bordures.rayon.md,
    borderWidth: 1.5,
    borderColor: Couleurs.bordure,
    paddingHorizontal: Espacement.md,
    paddingVertical: 11,
    fontSize: Typographie.taille.base,
    color: Couleurs.textePrimaire,
  },
  rowMontant: { flexDirection: 'row', gap: Espacement.md },
  recapMontant: {
    backgroundColor: Couleurs.fondPrincipal,
    borderRadius: Bordures.rayon.md,
    padding: Espacement.md,
    gap: Espacement.sm,
  },
  recapLigne: { flexDirection: 'row', justifyContent: 'space-between' },
  recapLabel: { fontSize: Typographie.taille.sm, color: Couleurs.texteSecondaire },
  recapValeur: { fontSize: Typographie.taille.sm, fontWeight: Typographie.poids.semiBold, color: Couleurs.textePrimaire },
  recapTotal: {
    borderTopWidth: 1,
    borderTopColor: Couleurs.bordure,
    paddingTop: Espacement.sm,
    marginTop: Espacement.xs,
  },
  recapTotalLabel: { fontSize: Typographie.taille.base, fontWeight: Typographie.poids.bold, color: Couleurs.textePrimaire },
  recapTotalValeur: { fontSize: Typographie.taille.lg, fontWeight: Typographie.poids.extraBold, color: Couleurs.jauneAccent },
  modalPied: {
    padding: Espacement.base,
    backgroundColor: Couleurs.fondCarte,
    borderTopWidth: 1,
    borderTopColor: Couleurs.bordure,
  },
  btnCreerFacture: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Espacement.sm,
    backgroundColor: Couleurs.jauneAccent,
    borderRadius: Bordures.rayon.lg,
    paddingVertical: 16,
  },
  texteCreer: {
    fontSize: Typographie.taille.md,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.noir,
  },
  btnDesactive: { opacity: 0.5 },
});
