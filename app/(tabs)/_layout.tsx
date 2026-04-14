import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Couleurs, Typographie } from '../../src/constants/theme';
import { useAppStore } from '../../src/store';

export default function TabsLayout() {
  const utilisateur = useAppStore((s) => s.utilisateur);
  const estChauffeur = utilisateur?.role === 'chauffeur';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: Couleurs.jauneAccent,
        tabBarInactiveTintColor: Couleurs.texteSecondaire,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
      }}
    >
      {/* Accueil / Courses */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Courses',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'car' : 'car-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />

      {/* Nouvelle course (dispatch uniquement) */}
      {!estChauffeur && (
        <Tabs.Screen
          name="nouvelle-course"
          options={{
            title: 'Saisir',
            tabBarIcon: ({ color, focused }) => (
              <View style={[styles.plusBtn, focused && styles.plusBtnActif]}>
                <Ionicons name="add" size={28} color={focused ? Couleurs.noir : Couleurs.blanc} />
              </View>
            ),
          }}
        />
      )}

      {/* Carte flotte */}
      <Tabs.Screen
        name="carte"
        options={{
          title: 'Flotte',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'map' : 'map-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />

      {/* Factures */}
      <Tabs.Screen
        name="factures"
        options={{
          title: 'Factures',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'receipt' : 'receipt-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Couleurs.fondCarte,
    borderTopWidth: 0,
    height: 80,
    paddingBottom: 16,
    paddingTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 10,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: Typographie.poids.semiBold,
    marginTop: 2,
  },
  tabItem: {
    paddingVertical: 0,
  },
  plusBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Couleurs.noir,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  plusBtnActif: {
    backgroundColor: Couleurs.jauneAccent,
  },
});
