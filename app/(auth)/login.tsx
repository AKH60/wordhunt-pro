import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  signInWithEmailAndPassword,
  getAuth,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../src/firebase/config';
import { useAppStore } from '../../src/store';
import { Couleurs, Typographie, Espacement, Bordures, Ombres } from '../../src/constants/theme';
import { Utilisateur } from '../../src/types';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [afficherMdp, setAfficherMdp] = useState(false);
  const [chargement, setChargement] = useState(false);

  const { setUtilisateur, setCentrale, setModeDemo } = useAppStore();

  // ── Connexion Firebase ───────────────────────────────────────────────────────
  const seConnecter = async () => {
    if (!email.trim() || !motDePasse.trim()) {
      Alert.alert('Champs requis', 'Veuillez renseigner votre email et mot de passe.');
      return;
    }

    setChargement(true);
    try {
      const auth = getAuth();
      const cred = await signInWithEmailAndPassword(auth, email.trim(), motDePasse);

      // Récupérer le profil utilisateur depuis Firestore
      const userDoc = await getDoc(doc(db, 'utilisateurs', cred.user.uid));
      if (!userDoc.exists()) {
        Alert.alert('Erreur', 'Profil introuvable. Contactez votre administrateur.');
        return;
      }

      const userData = userDoc.data() as Utilisateur;
      setUtilisateur(userData);

      // Récupérer la centrale
      const centraleDoc = await getDoc(doc(db, 'centrales', userData.centraleId));
      if (centraleDoc.exists()) {
        setCentrale(centraleDoc.data() as any);
      }

      router.replace('/(tabs)');
    } catch (err: any) {
      const message =
        err.code === 'auth/invalid-credential'
          ? 'Email ou mot de passe incorrect.'
          : err.code === 'auth/too-many-requests'
          ? 'Trop de tentatives. Réessayez dans quelques minutes.'
          : 'Erreur de connexion. Vérifiez votre connexion internet.';
      Alert.alert('Connexion impossible', message);
    } finally {
      setChargement(false);
    }
  };

  // ── Mode démo ─────────────────────────────────────────────────────────────
  const activerModeDemo = () => {
    setModeDemo(true);
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo + Titre */}
          <View style={styles.entete}>
            <View style={styles.logoContainer}>
              <View style={styles.logoBg}>
                <Ionicons name="car" size={36} color={Couleurs.noir} />
              </View>
            </View>
            <Text style={styles.titre}>
              Taxi<Text style={styles.titreAccent}>Centrale</Text>
            </Text>
            <Text style={styles.sousTitre}>
              Plateforme de dispatch professionnelle
            </Text>
          </View>

          {/* Formulaire */}
          <View style={styles.formCard}>
            <Text style={styles.formTitre}>Connexion</Text>

            {/* Email */}
            <View style={styles.champContainer}>
              <Text style={styles.champLabel}>Email professionnel</Text>
              <View style={styles.champInput}>
                <Ionicons
                  name="mail-outline"
                  size={18}
                  color={Couleurs.texteSecondaire}
                />
                <TextInput
                  style={styles.input}
                  placeholder="votre@email.fr"
                  placeholderTextColor={Couleurs.texteTertiaire}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  selectionColor={Couleurs.jauneAccent}
                />
              </View>
            </View>

            {/* Mot de passe */}
            <View style={styles.champContainer}>
              <Text style={styles.champLabel}>Mot de passe</Text>
              <View style={styles.champInput}>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color={Couleurs.texteSecondaire}
                />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor={Couleurs.texteTertiaire}
                  value={motDePasse}
                  onChangeText={setMotDePasse}
                  secureTextEntry={!afficherMdp}
                  autoComplete="password"
                  selectionColor={Couleurs.jauneAccent}
                />
                <TouchableOpacity onPress={() => setAfficherMdp(!afficherMdp)}>
                  <Ionicons
                    name={afficherMdp ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color={Couleurs.texteSecondaire}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Bouton connexion */}
            <TouchableOpacity
              style={[styles.btnConnexion, chargement && styles.btnDesactive]}
              onPress={seConnecter}
              disabled={chargement}
              activeOpacity={0.85}
            >
              <Text style={styles.texteConnexion}>
                {chargement ? 'Connexion...' : 'Se connecter'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Séparateur */}
          <View style={styles.separateur}>
            <View style={styles.ligneSepar} />
            <Text style={styles.texteSepar}>ou</Text>
            <View style={styles.ligneSepar} />
          </View>

          {/* Mode démo */}
          <TouchableOpacity
            style={styles.btnDemo}
            onPress={activerModeDemo}
            activeOpacity={0.8}
          >
            <Ionicons name="flask-outline" size={20} color={Couleurs.jauneAccent} />
            <View>
              <Text style={styles.texteBtnDemo}>Mode démonstration</Text>
              <Text style={styles.texteBtnDemoSub}>
                Tester l'app sans Firebase — données fictives
              </Text>
            </View>
          </TouchableOpacity>

          {/* Footer */}
          <Text style={styles.footer}>
            CentraleTaxi v1.0 — Secteur Oise (60)
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Couleurs.fondPrincipal },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    padding: Espacement.base,
    justifyContent: 'center',
    gap: Espacement.lg,
  },
  entete: { alignItems: 'center', paddingVertical: Espacement.xl },
  logoContainer: { marginBottom: Espacement.md },
  logoBg: {
    width: 84,
    height: 84,
    borderRadius: 24,
    backgroundColor: Couleurs.jauneAccent,
    alignItems: 'center',
    justifyContent: 'center',
    ...Ombres.grande,
  },
  titre: {
    fontSize: Typographie.taille.xxxl,
    fontWeight: Typographie.poids.extraBold,
    color: Couleurs.textePrimaire,
    letterSpacing: -1,
  },
  titreAccent: { color: Couleurs.jauneAccent },
  sousTitre: {
    fontSize: Typographie.taille.base,
    color: Couleurs.texteSecondaire,
    marginTop: Espacement.xs,
    textAlign: 'center',
  },
  formCard: {
    backgroundColor: Couleurs.fondCarte,
    borderRadius: Bordures.rayon.xxl,
    padding: Espacement.xl,
    ...Ombres.moyenne,
  },
  formTitre: {
    fontSize: Typographie.taille.xl,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
    marginBottom: Espacement.xl,
  },
  champContainer: { marginBottom: Espacement.md },
  champLabel: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.semiBold,
    color: Couleurs.textePrimaire,
    marginBottom: Espacement.xs,
  },
  champInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Couleurs.fondPrincipal,
    borderRadius: Bordures.rayon.lg,
    borderWidth: 1.5,
    borderColor: Couleurs.bordure,
    paddingHorizontal: Espacement.md,
    gap: Espacement.sm,
    height: 52,
  },
  input: {
    flex: 1,
    fontSize: Typographie.taille.base,
    color: Couleurs.textePrimaire,
  },
  btnConnexion: {
    backgroundColor: Couleurs.jauneAccent,
    borderRadius: Bordures.rayon.lg,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Espacement.sm,
    ...Ombres.petite,
  },
  btnDesactive: { opacity: 0.6 },
  texteConnexion: {
    fontSize: Typographie.taille.md,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.noir,
    letterSpacing: 0.2,
  },
  separateur: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacement.md,
  },
  ligneSepar: { flex: 1, height: 1, backgroundColor: Couleurs.bordure },
  texteSepar: {
    fontSize: Typographie.taille.sm,
    color: Couleurs.texteSecondaire,
  },
  btnDemo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacement.md,
    backgroundColor: Couleurs.fondCarte,
    borderRadius: Bordures.rayon.xl,
    padding: Espacement.lg,
    borderWidth: 1.5,
    borderColor: Couleurs.jauneAccent + '50',
    ...Ombres.petite,
  },
  texteBtnDemo: {
    fontSize: Typographie.taille.base,
    fontWeight: Typographie.poids.semiBold,
    color: Couleurs.textePrimaire,
  },
  texteBtnDemoSub: {
    fontSize: Typographie.taille.sm,
    color: Couleurs.texteSecondaire,
    marginTop: 2,
  },
  footer: {
    textAlign: 'center',
    fontSize: Typographie.taille.xs,
    color: Couleurs.texteTertiaire,
    paddingVertical: Espacement.md,
  },
});
