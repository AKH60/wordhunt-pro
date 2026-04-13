import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Couleurs, Typographie, Espacement, Bordures, Ombres } from '../../src/constants/theme';
import { nettoyerTelephone, formaterTelephone } from '../../src/utils/formatters';

// ─── Interface partenaire ultra-simplifiée ────────────────────────────────────
// Accessible aux hôtels, entreprises et partenaires de la centrale.
// Design minimaliste : 3 actions maximum.

export default function PartenaireScreen() {
  const [mode, setMode] = useState<'accueil' | 'immediate' | 'planifiee'>('accueil');
  const [prenom, setPrenom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [destination, setDestination] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const envoyerDemande = async () => {
    if (!prenom.trim() || !destination.trim()) {
      Alert.alert('Champs requis', 'Veuillez renseigner le nom et la destination.');
      return;
    }
    setEnvoi(true);
    await new Promise((r) => setTimeout(r, 1000));
    setEnvoi(false);
    Alert.alert(
      'Demande envoyée !',
      'Votre demande de taxi a bien été transmise à la centrale. Un chauffeur va vous contacter.',
      [{ text: 'OK', onPress: () => { setMode('accueil'); setPrenom(''); setTelephone(''); setDestination(''); } }]
    );
  };

  // ── Vue accueil partenaire ───────────────────────────────────────────────────
  if (mode === 'accueil') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.logo}>
            <Ionicons name="car" size={40} color={Couleurs.noir} />
          </View>
          <Text style={styles.titre}>Commander un taxi</Text>
          <Text style={styles.sousTitre}>Service partenaire</Text>

          <View style={styles.boutonsContainer}>
            {/* Immédiat */}
            <TouchableOpacity
              style={styles.grosBtn}
              onPress={() => setMode('immediate')}
              activeOpacity={0.85}
            >
              <View style={styles.grosBtnIcone}>
                <Ionicons name="flash" size={32} color={Couleurs.noir} />
              </View>
              <Text style={styles.grosBtnTitre}>Maintenant</Text>
              <Text style={styles.grosBtnSous}>Taxi disponible immédiatement</Text>
            </TouchableOpacity>

            {/* Planifié */}
            <TouchableOpacity
              style={[styles.grosBtn, styles.grosBtnSecondaire]}
              onPress={() => setMode('planifiee')}
              activeOpacity={0.85}
            >
              <View style={[styles.grosBtnIcone, styles.grosBtnIconeSecondaire]}>
                <Ionicons name="calendar" size={32} color={Couleurs.textePrimaire} />
              </View>
              <Text style={[styles.grosBtnTitre, { color: Couleurs.textePrimaire }]}>
                Planifier
              </Text>
              <Text style={styles.grosBtnSous}>Réserver pour plus tard</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // ── Formulaire (immédiat ou planifié) ─────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.entete}>
        <TouchableOpacity style={styles.btnRetour} onPress={() => setMode('accueil')}>
          <Ionicons name="arrow-back" size={22} color={Couleurs.textePrimaire} />
        </TouchableOpacity>
        <Text style={styles.enteteTitle}>
          {mode === 'immediate' ? 'Taxi immédiat' : 'Réservation'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.formContainer} showsVerticalScrollIndicator={false}>
        {/* Destination */}
        <View style={styles.champGroupe}>
          <Text style={styles.champLabel}>Destination</Text>
          <View style={styles.champInput}>
            <Ionicons name="location" size={20} color={Couleurs.jauneAccent} />
            <TextInput
              style={styles.input}
              placeholder="Où allez-vous ?"
              placeholderTextColor={Couleurs.texteTertiaire}
              value={destination}
              onChangeText={setDestination}
              selectionColor={Couleurs.jauneAccent}
              autoFocus
            />
          </View>
        </View>

        {/* Nom client */}
        <View style={styles.champGroupe}>
          <Text style={styles.champLabel}>Nom du client</Text>
          <View style={styles.champInput}>
            <Ionicons name="person" size={20} color={Couleurs.texteSecondaire} />
            <TextInput
              style={styles.input}
              placeholder="Prénom et nom"
              placeholderTextColor={Couleurs.texteTertiaire}
              value={prenom}
              onChangeText={setPrenom}
              autoCapitalize="words"
              selectionColor={Couleurs.jauneAccent}
            />
          </View>
        </View>

        {/* Téléphone */}
        <View style={styles.champGroupe}>
          <Text style={styles.champLabel}>Téléphone (optionnel)</Text>
          <View style={styles.champInput}>
            <Ionicons name="call" size={20} color={Couleurs.texteSecondaire} />
            <TextInput
              style={styles.input}
              placeholder="06 XX XX XX XX"
              placeholderTextColor={Couleurs.texteTertiaire}
              value={formaterTelephone(telephone)}
              onChangeText={(v) => setTelephone(nettoyerTelephone(v))}
              keyboardType="phone-pad"
              selectionColor={Couleurs.jauneAccent}
            />
          </View>
        </View>

        {/* Bouton envoyer */}
        <TouchableOpacity
          style={[styles.btnEnvoyer, envoi && styles.btnDesactive]}
          onPress={envoyerDemande}
          disabled={envoi}
          activeOpacity={0.85}
        >
          <Ionicons
            name={mode === 'immediate' ? 'flash' : 'calendar'}
            size={22}
            color={Couleurs.noir}
          />
          <Text style={styles.texteBtnEnvoyer}>
            {envoi
              ? 'Transmission...'
              : mode === 'immediate'
              ? 'Commander maintenant'
              : 'Réserver'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.infoConfidentialite}>
          Votre demande sera transmise directement à la centrale taxi.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Couleurs.fondPrincipal },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Espacement.xl,
    gap: Espacement.lg,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: Couleurs.jauneAccent,
    alignItems: 'center',
    justifyContent: 'center',
    ...Ombres.grande,
  },
  titre: {
    fontSize: Typographie.taille.xxl,
    fontWeight: Typographie.poids.extraBold,
    color: Couleurs.textePrimaire,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  sousTitre: {
    fontSize: Typographie.taille.base,
    color: Couleurs.texteSecondaire,
    marginTop: -Espacement.sm,
  },
  boutonsContainer: { width: '100%', gap: Espacement.md, marginTop: Espacement.md },
  grosBtn: {
    backgroundColor: Couleurs.jauneAccent,
    borderRadius: Bordures.rayon.xxl,
    padding: Espacement.xl,
    alignItems: 'center',
    gap: Espacement.sm,
    ...Ombres.moyenne,
  },
  grosBtnSecondaire: {
    backgroundColor: Couleurs.fondCarte,
    borderWidth: 1.5,
    borderColor: Couleurs.bordure,
  },
  grosBtnIcone: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0,0,0,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  grosBtnIconeSecondaire: {
    backgroundColor: Couleurs.fondPrincipal,
  },
  grosBtnTitre: {
    fontSize: Typographie.taille.xl,
    fontWeight: Typographie.poids.extraBold,
    color: Couleurs.noir,
  },
  grosBtnSous: {
    fontSize: Typographie.taille.sm,
    color: 'rgba(0,0,0,0.6)',
  },
  // Formulaire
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
  enteteTitle: {
    fontSize: Typographie.taille.lg,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
  },
  formContainer: {
    padding: Espacement.base,
    gap: Espacement.lg,
    paddingTop: Espacement.xl,
  },
  champGroupe: { gap: Espacement.sm },
  champLabel: {
    fontSize: Typographie.taille.base,
    fontWeight: Typographie.poids.semiBold,
    color: Couleurs.textePrimaire,
  },
  champInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacement.md,
    backgroundColor: Couleurs.fondCarte,
    borderRadius: Bordures.rayon.lg,
    borderWidth: 1.5,
    borderColor: Couleurs.bordure,
    paddingHorizontal: Espacement.md,
    height: 58,
    ...Ombres.petite,
  },
  input: {
    flex: 1,
    fontSize: Typographie.taille.lg,
    color: Couleurs.textePrimaire,
  },
  btnEnvoyer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Espacement.md,
    backgroundColor: Couleurs.jauneAccent,
    borderRadius: Bordures.rayon.xl,
    paddingVertical: 18,
    marginTop: Espacement.md,
    ...Ombres.moyenne,
  },
  btnDesactive: { opacity: 0.5 },
  texteBtnEnvoyer: {
    fontSize: Typographie.taille.lg,
    fontWeight: Typographie.poids.extraBold,
    color: Couleurs.noir,
  },
  infoConfidentialite: {
    textAlign: 'center',
    fontSize: Typographie.taille.sm,
    color: Couleurs.texteSecondaire,
    lineHeight: 20,
  },
});
