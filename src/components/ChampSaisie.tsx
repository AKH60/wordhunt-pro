import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  TextInputProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Couleurs, Typographie, Espacement, Bordures } from '../constants/theme';

interface ChampSaisieProps extends TextInputProps {
  label: string;
  icone?: keyof typeof Ionicons.glyphMap;
  valeur: string;
  onChanger: (texte: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  actif?: boolean;
  boutonDroit?: React.ReactNode;
  erreur?: string;
  optionnel?: boolean;
}

export default function ChampSaisie({
  label,
  icone,
  valeur,
  onChanger,
  onFocus,
  onBlur,
  actif = false,
  boutonDroit,
  erreur,
  optionnel = false,
  ...inputProps
}: ChampSaisieProps) {
  const [estFocusse, setEstFocusse] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const handleFocus = () => {
    setEstFocusse(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setEstFocusse(false);
    onBlur?.();
  };

  const estActif = actif || estFocusse;

  return (
    <View style={styles.container}>
      {/* Label */}
      <Text style={styles.label}>
        {label}
        {optionnel && <Text style={styles.optionnel}> (optionnel)</Text>}
      </Text>

      {/* Champ */}
      <View
        style={[
          styles.champ,
          estActif && styles.champActif,
          !!erreur && styles.champErreur,
        ]}
      >
        {icone && (
          <Ionicons
            name={icone}
            size={18}
            color={estActif ? Couleurs.jauneAccent : Couleurs.texteSecondaire}
            style={styles.icone}
          />
        )}
        <TextInput
          ref={inputRef}
          style={styles.input}
          value={valeur}
          onChangeText={onChanger}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholderTextColor={Couleurs.texteTertiaire}
          selectionColor={Couleurs.jauneAccent}
          {...inputProps}
        />
        {boutonDroit}
        {valeur.length > 0 && !boutonDroit && (
          <TouchableOpacity
            onPress={() => {
              onChanger('');
              inputRef.current?.focus();
            }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="close-circle" size={18} color={Couleurs.texteTertiaire} />
          </TouchableOpacity>
        )}
      </View>

      {/* Erreur */}
      {erreur && (
        <View style={styles.erreurContainer}>
          <Ionicons name="alert-circle-outline" size={14} color={Couleurs.erreur} />
          <Text style={styles.texteErreur}>{erreur}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Espacement.md,
  },
  label: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.semiBold,
    color: Couleurs.textePrimaire,
    marginBottom: Espacement.xs,
    letterSpacing: 0.1,
  },
  optionnel: {
    fontWeight: Typographie.poids.normal,
    color: Couleurs.texteSecondaire,
  },
  champ: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Couleurs.fondCarte,
    borderRadius: Bordures.rayon.lg,
    borderWidth: 1.5,
    borderColor: Couleurs.bordure,
    paddingHorizontal: Espacement.md,
    minHeight: 52,
  },
  champActif: {
    borderColor: Couleurs.jauneAccent,
    backgroundColor: '#FFFCF0',
  },
  champErreur: {
    borderColor: Couleurs.erreur,
  },
  icone: {
    marginRight: Espacement.sm,
  },
  input: {
    flex: 1,
    fontSize: Typographie.taille.base,
    color: Couleurs.textePrimaire,
    paddingVertical: Espacement.md,
  },
  erreurContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 5,
  },
  texteErreur: {
    fontSize: Typographie.taille.sm,
    color: Couleurs.erreur,
  },
});
