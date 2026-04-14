import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LieuFrequent } from '../types';
import { useAppStore } from '../store';
import { Couleurs, Typographie, Espacement, Bordures, Ombres } from '../constants/theme';
import { ICONE_PAR_TYPE, COULEUR_PAR_TYPE } from '../constants/lieuxFrequents';

interface LieuxFrequentsProps {
  visible: boolean;
  onSelectLieu: (lieu: LieuFrequent) => void;
  onFermer: () => void;
  titre?: string;
}

export default function LieuxFrequents({
  visible,
  onSelectLieu,
  onFermer,
  titre = 'Lieux fréquents',
}: LieuxFrequentsProps) {
  const { lieuxFrequents } = useAppStore();
  const [recherche, setRecherche] = useState('');
  const [categorieActive, setCategorieActive] = useState<string | null>(null);

  const categories = useMemo(() => {
    const types = [...new Set(lieuxFrequents.map((l) => l.type))];
    return types;
  }, [lieuxFrequents]);

  const lieuxFiltres = useMemo(() => {
    let liste = lieuxFrequents;

    if (categorieActive) {
      liste = liste.filter((l) => l.type === categorieActive);
    }

    if (recherche.trim()) {
      const q = recherche.toLowerCase().trim();
      liste = liste.filter(
        (l) =>
          l.nom.toLowerCase().includes(q) ||
          l.adresse.toLowerCase().includes(q)
      );
    }

    return liste;
  }, [lieuxFrequents, recherche, categorieActive]);

  const LABELS_CATEGORIE: Record<string, string> = {
    gare: 'Gares',
    aeroport: 'Aéroports',
    hopital: 'Hôpitaux',
    hotel: 'Hôtels',
    entreprise: 'Entreprises',
    autre: 'Autres',
  };

  const renderLieu = ({ item }: { item: LieuFrequent }) => {
    const couleur = COULEUR_PAR_TYPE[item.type] ?? Couleurs.texteSecondaire;
    const icone = ICONE_PAR_TYPE[item.type] ?? 'location';

    return (
      <TouchableOpacity
        style={styles.itemLieu}
        onPress={() => {
          onSelectLieu(item);
          onFermer();
          setRecherche('');
          setCategorieActive(null);
        }}
        activeOpacity={0.7}
      >
        <View style={[styles.iconeLieu, { backgroundColor: couleur + '1A' }]}>
          <Ionicons name={icone as any} size={20} color={couleur} />
        </View>
        <View style={styles.infoLieu}>
          <Text style={styles.nomLieu}>{item.nom}</Text>
          <Text style={styles.adresseLieu} numberOfLines={1}>{item.adresse}</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={Couleurs.texteSecondaire} />
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onFermer}
    >
      <View style={styles.container}>
        {/* En-tête */}
        <View style={styles.entete}>
          <Text style={styles.titre}>{titre}</Text>
          <TouchableOpacity style={styles.btnFermer} onPress={onFermer}>
            <Ionicons name="close" size={20} color={Couleurs.textePrimaire} />
          </TouchableOpacity>
        </View>

        {/* Recherche */}
        <View style={styles.rechercheContainer}>
          <Ionicons
            name="search"
            size={18}
            color={Couleurs.texteSecondaire}
            style={styles.iconeRecherche}
          />
          <TextInput
            style={styles.champRecherche}
            placeholder="Rechercher un lieu..."
            placeholderTextColor={Couleurs.texteTertiaire}
            value={recherche}
            onChangeText={setRecherche}
            autoFocus
          />
          {recherche.length > 0 && (
            <TouchableOpacity onPress={() => setRecherche('')}>
              <Ionicons name="close-circle" size={18} color={Couleurs.texteTertiaire} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filtres catégories */}
        <View style={styles.filtresContainer}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={[null, ...categories]}
            keyExtractor={(item) => item ?? 'tous'}
            contentContainerStyle={styles.filtresList}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.filtrePill,
                  categorieActive === item && styles.filtrePillActif,
                ]}
                onPress={() => setCategorieActive(item)}
              >
                {item && (
                  <Ionicons
                    name={ICONE_PAR_TYPE[item] as any}
                    size={13}
                    color={
                      categorieActive === item
                        ? Couleurs.noir
                        : Couleurs.texteSecondaire
                    }
                  />
                )}
                <Text
                  style={[
                    styles.texteFiltre,
                    categorieActive === item && styles.texteFiltreActif,
                  ]}
                >
                  {item ? LABELS_CATEGORIE[item] : 'Tous'}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>

        {/* Liste */}
        <FlatList
          data={lieuxFiltres}
          keyExtractor={(item) => item.id}
          renderItem={renderLieu}
          contentContainerStyle={styles.liste}
          ListEmptyComponent={
            <View style={styles.vide}>
              <Ionicons name="location-outline" size={40} color={Couleurs.texteTertiaire} />
              <Text style={styles.texteVide}>Aucun lieu trouvé</Text>
            </View>
          }
          ItemSeparatorComponent={() => <View style={styles.separateur} />}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Couleurs.fondPrincipal,
  },
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Espacement.base,
    paddingTop: Espacement.lg,
    backgroundColor: Couleurs.fondCarte,
    borderBottomWidth: 1,
    borderBottomColor: Couleurs.bordure,
  },
  titre: {
    fontSize: Typographie.taille.lg,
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
  rechercheContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Couleurs.fondCarte,
    marginHorizontal: Espacement.base,
    marginVertical: Espacement.md,
    borderRadius: Bordures.rayon.lg,
    paddingHorizontal: Espacement.md,
    ...Ombres.petite,
  },
  iconeRecherche: { marginRight: Espacement.sm },
  champRecherche: {
    flex: 1,
    paddingVertical: 13,
    fontSize: Typographie.taille.base,
    color: Couleurs.textePrimaire,
  },
  filtresContainer: { marginBottom: Espacement.sm },
  filtresList: { paddingHorizontal: Espacement.base, gap: Espacement.sm },
  filtrePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Espacement.md,
    paddingVertical: Espacement.sm,
    borderRadius: Bordures.rayon.plein,
    backgroundColor: Couleurs.fondCarte,
    borderWidth: 1,
    borderColor: Couleurs.bordure,
  },
  filtrePillActif: {
    backgroundColor: Couleurs.jauneAccent,
    borderColor: Couleurs.jauneAccent,
  },
  texteFiltre: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.moyen,
    color: Couleurs.texteSecondaire,
  },
  texteFiltreActif: {
    color: Couleurs.noir,
    fontWeight: Typographie.poids.bold,
  },
  liste: { padding: Espacement.base, gap: 0 },
  itemLieu: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Couleurs.fondCarte,
    padding: Espacement.md,
    borderRadius: Bordures.rayon.lg,
    gap: Espacement.md,
  },
  iconeLieu: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoLieu: { flex: 1 },
  nomLieu: {
    fontSize: Typographie.taille.base,
    fontWeight: Typographie.poids.semiBold,
    color: Couleurs.textePrimaire,
    marginBottom: 2,
  },
  adresseLieu: {
    fontSize: Typographie.taille.sm,
    color: Couleurs.texteSecondaire,
  },
  separateur: {
    height: Espacement.xs,
  },
  vide: {
    alignItems: 'center',
    paddingVertical: Espacement.xxxl,
    gap: Espacement.md,
  },
  texteVide: {
    fontSize: Typographie.taille.base,
    color: Couleurs.texteSecondaire,
  },
});
