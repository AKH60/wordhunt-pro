import { create } from 'zustand';
import { Course, Chauffeur, Utilisateur, Centrale, LieuFrequent } from '../types';
import { LIEUX_SYSTEME } from '../constants/lieuxFrequents';

// ─── Types du store ───────────────────────────────────────────────────────────

interface AppStore {
  // Auth
  utilisateur: Utilisateur | null;
  centrale: Centrale | null;
  estConnecte: boolean;
  modeDemo: boolean;

  // Courses
  courses: Course[];
  courseSelectionnee: Course | null;

  // Chauffeurs
  chauffeurs: Chauffeur[];

  // Lieux fréquents
  lieuxFrequents: LieuFrequent[];

  // UI
  chargement: boolean;
  erreur: string | null;

  // Actions — Auth
  setUtilisateur: (utilisateur: Utilisateur | null) => void;
  setCentrale: (centrale: Centrale | null) => void;
  setModeDemo: (actif: boolean) => void;
  seDeconnecter: () => void;

  // Actions — Courses
  setCourses: (courses: Course[]) => void;
  ajouterCourse: (course: Course) => void;
  mettreAJourCourse: (courseId: string, modifications: Partial<Course>) => void;
  setCourseSelectionnee: (course: Course | null) => void;

  // Actions — Chauffeurs
  setChauffeurs: (chauffeurs: Chauffeur[]) => void;

  // Actions — Lieux
  ajouterLieuPersonnalise: (lieu: LieuFrequent) => void;

  // Actions — UI
  setChargement: (chargement: boolean) => void;
  setErreur: (erreur: string | null) => void;
}

// ─── Données de démonstration ─────────────────────────────────────────────────

const DEMO_CENTRALE: Centrale = {
  id: 'demo-centrale',
  nom: 'Taxi Creil Central',
  telephone: '03 44 XX XX XX',
  adresse: '1 Place de la République',
  departement: 'Oise',
  codePostal: '60100',
  ville: 'Creil',
  abonnementActif: true,
};

const DEMO_UTILISATEUR: Utilisateur = {
  id: 'demo-user',
  email: 'demo@centraletaxi.fr',
  role: 'dispatch',
  nom: 'Dupont',
  prenom: 'Marie',
  centraleId: 'demo-centrale',
};

const DEMO_CHAUFFEURS: Chauffeur[] = [
  {
    id: 'ch-1',
    nom: 'Martin',
    prenom: 'Jean',
    telephone: '06 12 34 56 78',
    numeroVehicule: 'AB-123-CD',
    modeleVehicule: 'Peugeot 508',
    couleurVehicule: 'Blanc',
    statut: 'disponible',
    localisation: { latitude: 49.2573, longitude: 2.4818 },
    centraleId: 'demo-centrale',
    coursesTerminees: 142,
  },
  {
    id: 'ch-2',
    nom: 'Bernard',
    prenom: 'Sophie',
    telephone: '06 98 76 54 32',
    numeroVehicule: 'EF-456-GH',
    modeleVehicule: 'Toyota Prius',
    couleurVehicule: 'Noir',
    statut: 'en_course',
    localisation: { latitude: 49.2450, longitude: 2.4650 },
    centraleId: 'demo-centrale',
    coursesTerminees: 87,
  },
  {
    id: 'ch-3',
    nom: 'Leclerc',
    prenom: 'Paul',
    telephone: '06 55 44 33 22',
    numeroVehicule: 'IJ-789-KL',
    modeleVehicule: 'Renault Talisman',
    couleurVehicule: 'Gris',
    statut: 'en_station',
    localisation: { latitude: 49.2620, longitude: 2.4900 },
    centraleId: 'demo-centrale',
    coursesTerminees: 231,
  },
  {
    id: 'ch-4',
    nom: 'Petit',
    prenom: 'Luc',
    telephone: '06 11 22 33 44',
    numeroVehicule: 'MN-012-OP',
    modeleVehicule: 'Mercedes Classe E',
    couleurVehicule: 'Noir',
    statut: 'hors_ligne',
    centraleId: 'demo-centrale',
    coursesTerminees: 58,
  },
];

const DEMO_COURSES: Course[] = [
  {
    id: 'c-1',
    numeroCourse: 'C-20260413-0001',
    statut: 'en_attente',
    type: 'standard',
    depart: { adresse: 'Gare de Creil', lieuFrequentId: 'gare-creil' },
    arrivee: { adresse: 'Aéroport CDG — Roissy', lieuFrequentId: 'aeroport-cdg' },
    dateHeure: new Date(),
    estImmediat: true,
    prenomClient: 'Michel',
    telephoneClient: '06 78 90 12 34',
    centraleId: 'demo-centrale',
    creePar: 'demo-user',
    creeLe: new Date(),
    modifieLe: new Date(),
  },
  {
    id: 'c-2',
    numeroCourse: 'C-20260413-0002',
    statut: 'attribuee',
    type: 'medical',
    depart: { adresse: 'Hôpital Laënnec — Creil', lieuFrequentId: 'hopital-laennec-creil' },
    arrivee: { adresse: '12 Rue des Lilas, 60100 Creil' },
    dateHeure: new Date(Date.now() + 3600000),
    estImmediat: false,
    prenomClient: 'Hélène',
    telephoneClient: '06 23 45 67 89',
    chauffeurId: 'ch-2',
    chauffeurNom: 'Bernard Sophie',
    infosMedicales: {
      nomPatient: 'Hélène Moreau',
      fauteuilRoulant: false,
      brancardage: false,
    },
    centraleId: 'demo-centrale',
    creePar: 'demo-user',
    creeLe: new Date(),
    modifieLe: new Date(),
  },
];

// ─── Store ────────────────────────────────────────────────────────────────────

export const useAppStore = create<AppStore>((set) => ({
  // État initial
  utilisateur: null,
  centrale: null,
  estConnecte: false,
  modeDemo: false,
  courses: [],
  courseSelectionnee: null,
  chauffeurs: [],
  lieuxFrequents: LIEUX_SYSTEME,
  chargement: false,
  erreur: null,

  // Auth
  setUtilisateur: (utilisateur) =>
    set({ utilisateur, estConnecte: utilisateur !== null }),

  setCentrale: (centrale) => set({ centrale }),

  setModeDemo: (actif) =>
    set({
      modeDemo: actif,
      estConnecte: actif,
      utilisateur: actif ? DEMO_UTILISATEUR : null,
      centrale: actif ? DEMO_CENTRALE : null,
      courses: actif ? DEMO_COURSES : [],
      chauffeurs: actif ? DEMO_CHAUFFEURS : [],
    }),

  seDeconnecter: () =>
    set({
      utilisateur: null,
      centrale: null,
      estConnecte: false,
      modeDemo: false,
      courses: [],
      chauffeurs: [],
      courseSelectionnee: null,
    }),

  // Courses
  setCourses: (courses) => set({ courses }),

  ajouterCourse: (course) =>
    set((state) => ({ courses: [course, ...state.courses] })),

  mettreAJourCourse: (courseId, modifications) =>
    set((state) => ({
      courses: state.courses.map((c) =>
        c.id === courseId ? { ...c, ...modifications } : c
      ),
    })),

  setCourseSelectionnee: (course) => set({ courseSelectionnee: course }),

  // Chauffeurs
  setChauffeurs: (chauffeurs) => set({ chauffeurs }),

  // Lieux
  ajouterLieuPersonnalise: (lieu) =>
    set((state) => ({ lieuxFrequents: [...state.lieuxFrequents, lieu] })),

  // UI
  setChargement: (chargement) => set({ chargement }),
  setErreur: (erreur) => set({ erreur }),
}));
