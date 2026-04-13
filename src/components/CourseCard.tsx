import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Course } from '../types';
import { Couleurs, Typographie, Espacement, Bordures, Ombres } from '../constants/theme';
import { StatutCourseBadge, TypeCourseBadge } from './StatutBadge';
import { formaterDateHeure, raccourcirAdresse } from '../utils/formatters';

interface CourseCardProps {
  course: Course;
  onPress?: () => void;
  onAccepter?: () => void;
  onPasser?: () => void;
  afficherActions?: boolean;
  compact?: boolean;
}

export default function CourseCard({
  course,
  onPress,
  onAccepter,
  onPasser,
  afficherActions = false,
  compact = false,
}: CourseCardProps) {
  const scale = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.98,
      useNativeDriver: true,
      speed: 50,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
    }).start();
  };

  const estUrgent = course.estImmediat && course.statut === 'en_attente';

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        style={[
          styles.carte,
          Ombres.petite,
          estUrgent && styles.carteUrgente,
          compact && styles.carteCompacte,
        ]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.95}
      >
        {/* Bandeau urgent */}
        {estUrgent && (
          <View style={styles.bandeauUrgent}>
            <Ionicons name="flash" size={12} color={Couleurs.noir} />
            <Text style={styles.texteUrgent}>IMMÉDIAT</Text>
          </View>
        )}

        {/* En-tête */}
        <View style={styles.entete}>
          <View style={styles.enteteGauche}>
            <Text style={styles.numeroCourse}>{course.numeroCourse}</Text>
            <Text style={styles.dateHeure}>{formaterDateHeure(course.dateHeure)}</Text>
          </View>
          <View style={styles.enteteDropit}>
            <StatutCourseBadge statut={course.statut} />
            {course.type !== 'standard' && (
              <TypeCourseBadge type={course.type} />
            )}
          </View>
        </View>

        {/* Trajet */}
        <View style={styles.trajet}>
          {/* Départ */}
          <View style={styles.ligneTrajet}>
            <View style={styles.pointTrajet}>
              <View style={styles.pointDepart} />
              <View style={styles.ligneConnexion} />
            </View>
            <View style={styles.infoTrajet}>
              <Text style={styles.labelTrajet}>Départ</Text>
              <Text style={styles.adresse} numberOfLines={1}>
                {raccourcirAdresse(course.depart.adresse)}
              </Text>
            </View>
          </View>

          {/* Arrivée */}
          <View style={[styles.ligneTrajet, { marginTop: 0 }]}>
            <View style={styles.pointTrajet}>
              <View style={styles.pointArrivee} />
            </View>
            <View style={styles.infoTrajet}>
              <Text style={styles.labelTrajet}>Destination</Text>
              <Text style={styles.adresse} numberOfLines={1}>
                {raccourcirAdresse(course.arrivee.adresse)}
              </Text>
            </View>
          </View>
        </View>

        {/* Pied de carte */}
        {!compact && (
          <View style={styles.pied}>
            <View style={styles.infoClient}>
              <Ionicons name="person-outline" size={13} color={Couleurs.texteSecondaire} />
              <Text style={styles.texteClient}>{course.prenomClient}</Text>
              {course.chauffeurNom && (
                <>
                  <View style={styles.separateur} />
                  <Ionicons name="car-outline" size={13} color={Couleurs.texteSecondaire} />
                  <Text style={styles.texteClient}>{course.chauffeurNom}</Text>
                </>
              )}
            </View>

            {/* Actions chauffeur */}
            {afficherActions && course.statut === 'en_attente' && (
              <View style={styles.actionsContainer}>
                <TouchableOpacity
                  style={styles.btnPasser}
                  onPress={onPasser}
                >
                  <Text style={styles.textePasserBtn}>Passer</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.btnAccepter}
                  onPress={onAccepter}
                >
                  <Ionicons name="checkmark" size={16} color={Couleurs.noir} />
                  <Text style={styles.texteAccepterBtn}>Prendre</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  carte: {
    backgroundColor: Couleurs.fondCarte,
    borderRadius: Bordures.rayon.xl,
    marginHorizontal: Espacement.base,
    marginVertical: Espacement.xs,
    overflow: 'hidden',
  },
  carteCompacte: {
    marginHorizontal: 0,
  },
  carteUrgente: {
    borderWidth: 1.5,
    borderColor: Couleurs.jauneAccent,
  },
  bandeauUrgent: {
    backgroundColor: Couleurs.jauneAccent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    gap: 4,
  },
  texteUrgent: {
    fontSize: Typographie.taille.xs,
    fontWeight: Typographie.poids.extraBold,
    color: Couleurs.noir,
    letterSpacing: 1.5,
  },
  entete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: Espacement.base,
    paddingBottom: Espacement.sm,
  },
  enteteGauche: { flex: 1 },
  enteteDropit: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  numeroCourse: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.textePrimaire,
    letterSpacing: 0.3,
  },
  dateHeure: {
    fontSize: Typographie.taille.xs,
    color: Couleurs.texteSecondaire,
    marginTop: 2,
  },
  trajet: {
    marginHorizontal: Espacement.base,
    backgroundColor: Couleurs.fondPrincipal,
    borderRadius: Bordures.rayon.md,
    padding: Espacement.md,
  },
  ligneTrajet: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  pointTrajet: {
    width: 20,
    alignItems: 'center',
    paddingTop: 2,
  },
  pointDepart: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Couleurs.jauneAccent,
  },
  ligneConnexion: {
    width: 1.5,
    height: 18,
    backgroundColor: Couleurs.bordure,
    marginTop: 3,
  },
  pointArrivee: {
    width: 10,
    height: 10,
    borderRadius: 3,
    backgroundColor: Couleurs.succes,
  },
  infoTrajet: { flex: 1, marginLeft: Espacement.sm },
  labelTrajet: {
    fontSize: 10,
    color: Couleurs.texteSecondaire,
    fontWeight: Typographie.poids.moyen,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 1,
  },
  adresse: {
    fontSize: Typographie.taille.base,
    fontWeight: Typographie.poids.semiBold,
    color: Couleurs.textePrimaire,
  },
  pied: {
    padding: Espacement.base,
    paddingTop: Espacement.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoClient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  texteClient: {
    fontSize: Typographie.taille.sm,
    color: Couleurs.texteSecondaire,
  },
  separateur: {
    width: 1,
    height: 12,
    backgroundColor: Couleurs.bordure,
    marginHorizontal: 4,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: Espacement.sm,
  },
  btnPasser: {
    paddingHorizontal: Espacement.md,
    paddingVertical: Espacement.sm,
    borderRadius: Bordures.rayon.md,
    backgroundColor: Couleurs.fondPrincipal,
    borderWidth: 1,
    borderColor: Couleurs.bordure,
  },
  textePasserBtn: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.moyen,
    color: Couleurs.texteSecondaire,
  },
  btnAccepter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Espacement.md,
    paddingVertical: Espacement.sm,
    borderRadius: Bordures.rayon.md,
    backgroundColor: Couleurs.jauneAccent,
  },
  texteAccepterBtn: {
    fontSize: Typographie.taille.sm,
    fontWeight: Typographie.poids.bold,
    color: Couleurs.noir,
  },
});
