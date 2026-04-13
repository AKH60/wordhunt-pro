import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Couleurs, Typographie, Espacement, Bordures, Ombres } from '../constants/theme';

interface MicroFlottantProps {
  champActif: string | null;
  onTranscription: (texte: string) => void;
  style?: object;
}

export default function MicroFlottant({
  champActif,
  onTranscription,
  style,
}: MicroFlottantProps) {
  const [enEcoute, setEnEcoute] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const demarrerAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.5,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const arreterAnimation = () => {
    pulseAnim.stopAnimation();
    Animated.spring(pulseAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const toggleMicro = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    if (enEcoute) {
      setEnEcoute(false);
      arreterAnimation();
      return;
    }

    if (!champActif) {
      Alert.alert(
        'Champ requis',
        'Appuyez d\'abord sur un champ de saisie pour activer la dictée.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Sur le web, utilise l'API Web Speech
    if (Platform.OS === 'web' && 'webkitSpeechRecognition' in window) {
      demarrerReconnaissanceWeb();
      return;
    }

    // Sur native, affiche un dialogue de démonstration
    // Pour une implémentation complète, intégrer @react-native-voice/voice
    demarrerReconnaissanceMock();
  };

  const demarrerReconnaissanceWeb = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      Alert.alert('Non supporté', 'La reconnaissance vocale n\'est pas disponible sur ce navigateur.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'fr-FR';
    recognition.continuous = false;
    recognition.interimResults = false;

    setEnEcoute(true);
    demarrerAnimation();

    recognition.onresult = (event: any) => {
      const transcription = event.results[0][0].transcript;
      onTranscription(transcription);
      setEnEcoute(false);
      arreterAnimation();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    };

    recognition.onerror = () => {
      setEnEcoute(false);
      arreterAnimation();
    };

    recognition.onend = () => {
      setEnEcoute(false);
      arreterAnimation();
    };

    recognition.start();
  };

  const demarrerReconnaissanceMock = () => {
    setEnEcoute(true);
    demarrerAnimation();

    // Simulation pour tests — remplacer par @react-native-voice/voice en production
    setTimeout(() => {
      setEnEcoute(false);
      arreterAnimation();
      Alert.alert(
        'Dictée vocale',
        'Pour activer la dictée sur iOS/Android, intégrez le module @react-native-voice/voice.\n\nEn mode web, la reconnaissance fonctionne nativement.',
        [{ text: 'Compris' }]
      );
    }, 2000);
  };

  return (
    <View style={[styles.container, style]}>
      {/* Anneau de pulse */}
      {enEcoute && (
        <Animated.View
          style={[
            styles.pulse,
            {
              transform: [{ scale: pulseAnim }],
              opacity: pulseAnim.interpolate({
                inputRange: [1, 1.5],
                outputRange: [0.4, 0],
              }),
            },
          ]}
        />
      )}

      {/* Bouton micro */}
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          style={[
            styles.bouton,
            enEcoute && styles.boutonActif,
            Ombres.grande,
          ]}
          onPress={toggleMicro}
          activeOpacity={0.85}
        >
          <Ionicons
            name={enEcoute ? 'mic' : 'mic-outline'}
            size={26}
            color={enEcoute ? Couleurs.blanc : Couleurs.textePrimaire}
          />
        </TouchableOpacity>
      </Animated.View>

      {/* Étiquette du champ actif */}
      {champActif && (
        <View style={styles.etiquette}>
          <Text style={styles.texteEtiquette}>
            {enEcoute ? 'Écoute en cours...' : `Champ : ${champActif}`}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  pulse: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Couleurs.erreur,
  },
  bouton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Couleurs.fondCarte,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Couleurs.bordure,
  },
  boutonActif: {
    backgroundColor: Couleurs.erreur,
    borderColor: Couleurs.erreur,
  },
  etiquette: {
    marginTop: Espacement.xs,
    backgroundColor: Couleurs.textePrimaire,
    paddingHorizontal: Espacement.md,
    paddingVertical: 4,
    borderRadius: Bordures.rayon.plein,
    maxWidth: 200,
  },
  texteEtiquette: {
    fontSize: 11,
    color: Couleurs.texteInverse,
    fontWeight: Typographie.poids.moyen,
    textAlign: 'center',
  },
});
