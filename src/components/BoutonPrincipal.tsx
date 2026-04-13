import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Couleurs, Typographie, Espacement, Bordures, Ombres } from '../constants/theme';

interface BoutonPrincipalProps {
  label: string;
  onPress: () => void;
  variante?: 'primaire' | 'secondaire' | 'danger' | 'succes' | 'fantome';
  taille?: 'sm' | 'md' | 'lg';
  chargement?: boolean;
  desactive?: boolean;
  icone?: React.ReactNode;
  style?: ViewStyle;
  styleTexte?: TextStyle;
  fullWidth?: boolean;
}

export default function BoutonPrincipal({
  label,
  onPress,
  variante = 'primaire',
  taille = 'md',
  chargement = false,
  desactive = false,
  icone,
  style,
  styleTexte,
  fullWidth = true,
}: BoutonPrincipalProps) {
  const handlePress = async () => {
    if (!desactive && !chargement) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onPress();
    }
  };

  const stylesVariante = {
    primaire: {
      container: { backgroundColor: Couleurs.jauneAccent },
      texte: { color: Couleurs.noir },
    },
    secondaire: {
      container: { backgroundColor: Couleurs.fondPrincipal, borderWidth: 1.5, borderColor: Couleurs.bordure },
      texte: { color: Couleurs.textePrimaire },
    },
    danger: {
      container: { backgroundColor: Couleurs.erreur },
      texte: { color: Couleurs.blanc },
    },
    succes: {
      container: { backgroundColor: Couleurs.succes },
      texte: { color: Couleurs.blanc },
    },
    fantome: {
      container: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: Couleurs.jauneAccent },
      texte: { color: Couleurs.jauneAccent },
    },
  };

  const stylesTaille = {
    sm: { paddingVertical: Espacement.sm, paddingHorizontal: Espacement.md, borderRadius: Bordures.rayon.md },
    md: { paddingVertical: 14, paddingHorizontal: Espacement.lg, borderRadius: Bordures.rayon.lg },
    lg: { paddingVertical: 18, paddingHorizontal: Espacement.xl, borderRadius: Bordures.rayon.xl },
  };

  const tailleTexte = {
    sm: Typographie.taille.sm,
    md: Typographie.taille.base,
    lg: Typographie.taille.md,
  };

  return (
    <TouchableOpacity
      style={[
        styles.base,
        stylesVariante[variante].container,
        stylesTaille[taille],
        fullWidth && styles.fullWidth,
        (desactive || chargement) && styles.desactive,
        ...Ombres.moyenne ? [Ombres.petite] : [],
        style,
      ]}
      onPress={handlePress}
      activeOpacity={0.75}
      disabled={desactive || chargement}
    >
      {chargement ? (
        <ActivityIndicator
          color={variante === 'primaire' ? Couleurs.noir : Couleurs.blanc}
          size="small"
        />
      ) : (
        <>
          {icone && <>{icone}</>}
          <Text
            style={[
              styles.texte,
              { fontSize: tailleTexte[taille] },
              stylesVariante[variante].texte,
              icone ? { marginLeft: 8 } : {},
              styleTexte,
            ]}
          >
            {label}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  texte: {
    fontWeight: Typographie.poids.bold,
    letterSpacing: 0.2,
  },
  desactive: {
    opacity: 0.45,
  },
});
