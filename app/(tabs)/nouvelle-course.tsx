import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAppStore } from '../../src/store';
import { creerCourse } from '../../src/firebase/courses';
import ChampSaisie from '../../src/components/ChampSaisie';
import LieuxFrequents from '../../src/components/LieuxFrequents';
import MicroFlottant from '../../src/components/MicroFlottant';
import BoutonPrincipal from '../../src/components/BoutonPrincipal';
import { Couleurs, Typographie, Espacement, Bordures, Ombres } from '../../src/constants/theme';
import { FormulaireCourse, LieuFrequent, TypeCourse, InfosMedicales } from '../../src/types';
import { formaterHeure, formaterDateCourte, nettoyerTelephone, formaterTelephone } from '../../src/utils/formatters';

type ChampActif = 'depart' | 'arrivee' | 'prenom' | 'telephone' | null;

const FORMULAIRE_INITIAL: FormulaireCourse = {
  type: 'standard',
  departAdresse: '',
  arriveeAdresse: '',
  estImmediat: true,
  dateHeure: new Date(),
  prenomClient: '',
  telephoneClient: '',
};

export default function NouvelleCourseScreen() {
  const { utilisateur, centrale, modeDemo, ajouterCourse } = useAppStore();
  const [form, setForm] = useState<FormulaireCourse>({ ...FORMULAIRE_INITIAL });
  const [champActif, setChampActif] = useState<ChampActif>(null);
  const [afficherLieuxDepart, setAfficherLieuxDepart] = useState(false);
  const [afficherLieuxArrivee, setAfficherLieuxArrivee] = useState(false);
  const [afficherDatePicker, setAfficherDatePicker] = useState(false);
  const [afficherHeurePicker, setAfficherHeurePicker] = useState(false);
  const [modeMedical, setModeMedical] = useState(false);
  const [infosMed, setInfosMed] = useState<InfosMedicales>({});
  const [envoi, setEnvoi] = useState(false);
  const [erreurs, setErreurs] = useState<Partial<Record<keyof FormulaireCourse, string>>>({});

  // ── Mise à jour des champs ───────────────────────────────────────────────────
  const maj = (champ: keyof FormulaireCourse, valeur: unknown) => {
    setForm((f) => ({ ...f, [champ]: valeur }));
    setErreurs((e) => ({ ...e, [champ]: undefined }));
  };

  // ── Sélection d'un lieu fréquent ─────────────────────────────────────────────
  const selectionnerLieuDepart = (lieu: LieuFrequent) => {
    maj('departAdresse', lieu.adresse);
    maj('departLieuFrequentId', lieu.id);
  };

  const selectionnerLieuArrivee = (lieu: LieuFrequent) => {
    maj('arriveeAdresse', lieu.adresse);
    maj('arriveeLieuFrequentId', lieu.id);
  };

  // ── Transcription micro ──────────────────────────────────────────────────────
  const handleTranscription = (texte: string) => {
    if (champActif === 'depart') maj('departAdresse', texte);
    else if (champActif === 'arrivee') maj('arriveeAdresse', texte);
    else if (champActif === 'prenom') maj('prenomClient', texte);
    else if (champActif === 'telephone') {
      const chiffres = nettoyerTelephone(texte);
      maj('telephoneClient', chiffres);
    }
  };

  // ── Validation ───────────────────────────────────────────────────────────────
  const valider = (): boolean => {
    const e: typeof erreurs = {};
    if (!form.departAdresse.trim()) e.departAdresse = 'L\'adresse de départ est requise.';
    if (!form.arriveeAdresse.trim()) e.arriveeAdresse = 'L\'adresse d\'arrivée est requise.';
    if (!form.prenomClient.trim()) e.prenomClient = 'Le prénom du client est requis.';
    if (!form.telephoneClient.trim()) e.telephoneClient = 'Le numéro de téléphone est requis.';
    setErreurs(e);
    return Object.keys(e).length === 0;
  };

  // ── Envoi de la mission ──────────────────────────────────────────────────────
  const envoyerMission = async () => {
    if (!valider()) return;

    setEnvoi(true);
    try {
      const formulaire: FormulaireCourse = {
        ...form,
        type: modeMedical ? 'medical' : form.type,
        infosMedicales: modeMedical ? infosMed : undefined,
      };

      if (modeDemo) {
        // Mode démo : simulation
        await new Promise((r) => setTimeout(r, 800));
        Alert.alert(
          'Mission envoyée !',
          'Course créée avec succès (mode démonstration).\nLes chauffeurs reçoivent la course en temps réel.',
          [{ text: 'OK', onPress: () => { setForm({ ...FORMULAIRE_INITIAL }); setModeMedical(false); } }]
        );
      } else {
        if (!centrale?.id || !utilisateur?.id) throw new Error('Non connecté');
        await creerCourse(formulaire, centrale.id, utilisateur.id);
        Alert.alert(
          'Mission envoyée !',
          'La course a été transmise aux chauffeurs disponibles.',
          [{ text: 'OK', onPress: () => setForm({ ...FORMULAIRE_INITIAL }) }]
        );
      }
    } catch {
      Alert.alert('Erreur', 'Impossible d\'envoyer la mission. Vérifiez votre connexion.');
    } finally {
      setEnvoi(false);
    }
  };

  const typeCourseBtnStyle = (type: TypeCourse) => [
    styles.typeCourseBtn,
    form.type === type && styles.typeCourseBtnActif,
    type === 'medical' && form.type === type && styles.typeCourseBtnMedical,
    type === 'vsl' && form.type === type && styles.typeCourseBtnVsl,
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* En-tête */}
        <View style={styles.entete}>
          <Text style={styles.titre}>Nouvelle course</Text>
          <TouchableOpacity style={styles.btnReset} onPress={() => setForm({ ...FORMULAIRE_INITIAL })}>
            <Ionicons name="refresh" size={20} color={Couleurs.texteSecondaire} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Type de course ──────────────────────────────────────────────── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitre}>Type de course</Text>
            <View style={styles.typeCourseRow}>
              {(['standard', 'medical', 'vsl'] as TypeCourse[]).map((type) => (
                <TouchableOpacity
                  key={type}
                  style={typeCourseBtnStyle(type)}
                  onPress={() => {
                    maj('type', type);
                    setModeMedical(type === 'medical' || type === 'vsl');
                  }}
                >
                  <Ionicons
                    name={type === 'standard' ? 'car' : type === 'medical' ? 'medical' : 'accessibility'}
                    size={16}
                    color={form.type === type ? Couleurs.blanc : Couleurs.texteSecondaire}
                  />
                  <Text style={[
                    styles.texteTypeBtn,
                    form.type === type && styles.texteTypeBtnActif,
                  ]}>
                    {type === 'standard' ? 'Standard' : type === 'medical' ? 'Médical' : 'VSL'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ── Trajet ──────────────────────────────────────────────────────── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitre}>Trajet</Text>

            {/* Départ */}
            <View>
              <ChampSaisie
                label="Adresse de départ"
                icone="radio-button-on-outline"
                valeur={form.departAdresse}
                onChanger={(v) => maj('departAdresse', v)}
                onFocus={() => setChampActif('depart')}
                onBlur={() => setChampActif(null)}
                actif={champActif === 'depart'}
                placeholder="Ex: Gare de Creil..."
                erreur={erreurs.departAdresse}
                boutonDroit={
                  <TouchableOpacity
                    onPress={() => setAfficherLieuxDepart(true)}
                    style={styles.btnLieux}
                  >
                    <Ionicons name="star" size={18} color={Couleurs.jauneAccent} />
                  </TouchableOpacity>
                }
              />
            </View>

            {/* Arrivée */}
            <View>
              <ChampSaisie
                label="Destination"
                icone="location-outline"
                valeur={form.arriveeAdresse}
                onChanger={(v) => maj('arriveeAdresse', v)}
                onFocus={() => setChampActif('arrivee')}
                onBlur={() => setChampActif(null)}
                actif={champActif === 'arrivee'}
                placeholder="Ex: Aéroport CDG..."
                erreur={erreurs.arriveeAdresse}
                boutonDroit={
                  <TouchableOpacity
                    onPress={() => setAfficherLieuxArrivee(true)}
                    style={styles.btnLieux}
                  >
                    <Ionicons name="star" size={18} color={Couleurs.jauneAccent} />
                  </TouchableOpacity>
                }
              />
            </View>
          </View>

          {/* ── Horaire ─────────────────────────────────────────────────────── */}
          <View style={styles.section}>
            <View style={styles.sectionEntete}>
              <Text style={styles.sectionTitre}>Horaire</Text>
              <View style={styles.immediatRow}>
                <Text style={styles.immediatLabel}>Immédiat</Text>
                <Switch
                  value={form.estImmediat}
                  onValueChange={(v) => maj('estImmediat', v)}
                  trackColor={{ false: Couleurs.bordure, true: Couleurs.jauneAccent }}
                  thumbColor={Couleurs.blanc}
                />
              </View>
            </View>

            {!form.estImmediat && (
              <View style={styles.dateHeurePickers}>
                <TouchableOpacity
                  style={styles.pickerBtn}
                  onPress={() => setAfficherDatePicker(true)}
                >
                  <Ionicons name="calendar-outline" size={18} color={Couleurs.texteSecondaire} />
                  <Text style={styles.pickerTexte}>
                    {formaterDateCourte(form.dateHeure)}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.pickerBtn}
                  onPress={() => setAfficherHeurePicker(true)}
                >
                  <Ionicons name="time-outline" size={18} color={Couleurs.texteSecondaire} />
                  <Text style={styles.pickerTexte}>
                    {formaterHeure(form.dateHeure)}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {afficherDatePicker && (
              <DateTimePicker
                value={form.dateHeure}
                mode="date"
                display="default"
                locale="fr-FR"
                onChange={(_, date) => {
                  setAfficherDatePicker(false);
                  if (date) maj('dateHeure', date);
                }}
                minimumDate={new Date()}
              />
            )}
            {afficherHeurePicker && (
              <DateTimePicker
                value={form.dateHeure}
                mode="time"
                display="default"
                locale="fr-FR"
                onChange={(_, date) => {
                  setAfficherHeurePicker(false);
                  if (date) maj('dateHeure', date);
                }}
              />
            )}
          </View>

          {/* ── Client ──────────────────────────────────────────────────────── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitre}>Client</Text>

            <ChampSaisie
              label="Prénom"
              icone="person-outline"
              valeur={form.prenomClient}
              onChanger={(v) => maj('prenomClient', v)}
              onFocus={() => setChampActif('prenom')}
              onBlur={() => setChampActif(null)}
              actif={champActif === 'prenom'}
              placeholder="Ex: Michel"
              erreur={erreurs.prenomClient}
              autoCapitalize="words"
            />

            <ChampSaisie
              label="Téléphone"
              icone="call-outline"
              valeur={formaterTelephone(form.telephoneClient)}
              onChanger={(v) => maj('telephoneClient', nettoyerTelephone(v))}
              onFocus={() => setChampActif('telephone')}
              onBlur={() => setChampActif(null)}
              actif={champActif === 'telephone'}
              placeholder="06 XX XX XX XX"
              keyboardType="phone-pad"
              erreur={erreurs.telephoneClient}
              boutonDroit={
                <TouchableOpacity
                  style={styles.btnNumeroAppelant}
                  onPress={() => {
                    // En production : récupérer le numéro de l'appelant depuis la gestion d'appel
                    Alert.alert(
                      'Numéro appelant',
                      'Fonctionnalité disponible avec intégration téléphonie VoIP.',
                      [{ text: 'OK' }]
                    );
                  }}
                >
                  <Ionicons name="call" size={16} color={Couleurs.info} />
                  <Text style={styles.texteNumeroAppelant}>Appelant</Text>
                </TouchableOpacity>
              }
            />
          </View>

          {/* ── Mode médical ─────────────────────────────────────────────────── */}
          {modeMedical && (
            <View style={[styles.section, styles.sectionMedicale]}>
              <View style={styles.sectionEntete}>
                <View style={styles.sectionEnteteGauche}>
                  <Ionicons name="medical" size={18} color={Couleurs.erreur} />
                  <Text style={[styles.sectionTitre, { color: Couleurs.erreur }]}>
                    Informations médicales
                  </Text>
                </View>
              </View>

              <ChampSaisie
                label="Nom du patient"
                icone="person-outline"
                valeur={infosMed.nomPatient ?? ''}
                onChanger={(v) => setInfosMed((i) => ({ ...i, nomPatient: v }))}
                placeholder="Nom et prénom du patient"
                optionnel
              />

              <ChampSaisie
                label="Type d'assistance"
                icone="medkit-outline"
                valeur={infosMed.typeAssistance ?? ''}
                onChanger={(v) => setInfosMed((i) => ({ ...i, typeAssistance: v }))}
                placeholder="Ex: Dialyse, Soins, Kiné..."
                optionnel
              />

              {/* Options rapides */}
              <Text style={styles.champLabel}>Options</Text>
              <View style={styles.optionsMedRow}>
                <TouchableOpacity
                  style={[styles.optionMed, infosMed.fauteuilRoulant && styles.optionMedActif]}
                  onPress={() => setInfosMed((i) => ({ ...i, fauteuilRoulant: !i.fauteuilRoulant }))}
                >
                  <Ionicons
                    name="accessibility"
                    size={18}
                    color={infosMed.fauteuilRoulant ? Couleurs.blanc : Couleurs.texteSecondaire}
                  />
                  <Text style={[styles.texteOptionMed, infosMed.fauteuilRoulant && styles.texteOptionMedActif]}>
                    Fauteuil roulant
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.optionMed, infosMed.brancardage && styles.optionMedActif]}
                  onPress={() => setInfosMed((i) => ({ ...i, brancardage: !i.brancardage }))}
                >
                  <Ionicons
                    name="bed"
                    size={18}
                    color={infosMed.brancardage ? Couleurs.blanc : Couleurs.texteSecondaire}
                  />
                  <Text style={[styles.texteOptionMed, infosMed.brancardage && styles.texteOptionMedActif]}>
                    Brancardage
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* ── Note interne ─────────────────────────────────────────────────── */}
          <View style={styles.section}>
            <ChampSaisie
              label="Note interne"
              icone="document-text-outline"
              valeur={form.noteInterne ?? ''}
              onChanger={(v) => maj('noteInterne', v)}
              placeholder="Informations pour le chauffeur..."
              multiline
              numberOfLines={3}
              optionnel
            />
          </View>
        </ScrollView>

        {/* ── Bas de page : micro + bouton envoi ────────────────────────────── */}
        <View style={styles.piedsPage}>
          <MicroFlottant
            champActif={
              champActif === 'depart'
                ? 'Départ'
                : champActif === 'arrivee'
                ? 'Arrivée'
                : champActif === 'prenom'
                ? 'Prénom'
                : champActif === 'telephone'
                ? 'Téléphone'
                : null
            }
            onTranscription={handleTranscription}
            style={styles.micro}
          />

          <BoutonPrincipal
            label={envoi ? 'Envoi en cours...' : 'Envoyer la mission'}
            onPress={envoyerMission}
            chargement={envoi}
            icone={<Ionicons name="send" size={18} color={Couleurs.noir} />}
            style={styles.btnEnvoyer}
          />
        </View>
      </KeyboardAvoidingView>

      {/* Modals lieux fréquents */}
      <LieuxFrequents
        visible={afficherLieuxDepart}
        titre="Lieu de départ"
        onSelectLieu={selectionnerLieuDepart}
        onFermer={() => setAfficherLieuxDepart(false)}
      />
      <LieuxFrequents
        visible={afficherLieuxArrivee}
        titre="Destination"
        onSelectLieu={selectionnerLieuArrivee}
        onFermer={() => setAfficherLieuxArrivee(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Couleurs.fondPrincipal },
  flex: { flex: 1 },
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
  btnReset: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Couleurs.fondPrincipal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: Espacement.base,
    paddingBottom: Espacement.xxxl,
    gap: Espacement.sm,
  },
  section: {
    backgroundColor: Couleurs.fondCarte,
    borderRadius: Bordures.rayon.xl,
    padding: Espacement.base,
    ...Ombres.petite,
  },
  sectionMedicale: {
    borderWidth: 1.5,
    borderColor: Couleurs.erreur + '30',
  },
  sectionTitre: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Espacement.md,
  },
  sectionEntete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Espacement.md,
  },
  sectionEnteteGauche: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacement.xs,
  },
  typeCourseRow: {
    flexDirection: 'row',
    gap: Espacement.sm,
  },
  typeCourseBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: Bordures.rayon.md,
    backgroundColor: Couleurs.fondPrincipal,
    borderWidth: 1.5,
    borderColor: Couleurs.bordure,
  },
  typeCourseBtnActif: {
    backgroundColor: Couleurs.noir,
    borderColor: Couleurs.noir,
  },
  typeCourseBtnMedical: {
    backgroundColor: Couleurs.erreur,
    borderColor: Couleurs.erreur,
  },
  typeCourseBtnVsl: {
    backgroundColor: '#AF52DE',
    borderColor: '#AF52DE',
  },
  texteTypeBtn: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.semiBold,
    color: Couleurs.texteSecondaire,
  },
  texteTypeBtnActif: { color: Couleurs.blanc },
  immediatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacement.sm,
  },
  immediatLabel: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.moyen,
    color: Couleurs.texteSecondaire,
  },
  dateHeurePickers: {
    flexDirection: 'row',
    gap: Espacement.sm,
  },
  pickerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacement.sm,
    backgroundColor: Couleurs.fondPrincipal,
    borderRadius: Bordures.rayon.md,
    padding: Espacement.md,
    borderWidth: 1,
    borderColor: Couleurs.bordure,
  },
  pickerTexte: {
    fontSize: Typographie.taille.base,
    fontWeight: Typographie.poids.semiBold,
    color: Couleurs.textePrimaire,
  },
  btnLieux: {
    padding: 4,
    marginLeft: 4,
  },
  btnNumeroAppelant: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Couleurs.info + '15',
    paddingHorizontal: Espacement.sm,
    paddingVertical: 4,
    borderRadius: Bordures.rayon.sm,
  },
  texteNumeroAppelant: {
    fontSize: 11,
    fontWeight: Typographie.poids.semiBold,
    color: Couleurs.info,
  },
  champLabel: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.semiBold,
    color: Couleurs.textePrimaire,
    marginBottom: Espacement.sm,
  },
  optionsMedRow: {
    flexDirection: 'row',
    gap: Espacement.sm,
  },
  optionMed: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Espacement.sm,
    paddingVertical: Espacement.md,
    borderRadius: Bordures.rayon.md,
    backgroundColor: Couleurs.fondPrincipal,
    borderWidth: 1.5,
    borderColor: Couleurs.bordure,
  },
  optionMedActif: {
    backgroundColor: Couleurs.erreur,
    borderColor: Couleurs.erreur,
  },
  texteOptionMed: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.semiBold,
    color: Couleurs.texteSecondaire,
  },
  texteOptionMedActif: { color: Couleurs.blanc },
  piedsPage: {
    backgroundColor: Couleurs.fondCarte,
    borderTopWidth: 1,
    borderTopColor: Couleurs.bordure,
    padding: Espacement.base,
    paddingBottom: Platform.OS === 'ios' ? Espacement.lg : Espacement.base,
    gap: Espacement.md,
    alignItems: 'center',
  },
  micro: { marginBottom: Espacement.xs },
  btnEnvoyer: {
    width: '100%',
    borderRadius: Bordures.rayon.lg,
  },
});
