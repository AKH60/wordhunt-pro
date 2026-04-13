// ─── Statuts ──────────────────────────────────────────────────────────────────

export type StatutCourse =
  | 'en_attente'
  | 'attribuee'
  | 'en_cours'
  | 'terminee'
  | 'annulee';

export type TypeCourse = 'standard' | 'medical' | 'vsl';

export type StatutChauffeur =
  | 'disponible'
  | 'en_course'
  | 'en_station'
  | 'hors_ligne';

export type RoleUtilisateur = 'dispatch' | 'chauffeur' | 'partenaire' | 'admin';

export type TypeLieu =
  | 'gare'
  | 'aeroport'
  | 'hopital'
  | 'hotel'
  | 'entreprise'
  | 'autre';

// ─── Géographie ───────────────────────────────────────────────────────────────

export interface Coordonnees {
  latitude: number;
  longitude: number;
}

export interface Lieu {
  adresse: string;
  complement?: string;
  coordonnees?: Coordonnees;
  lieuFrequentId?: string;
}

export interface LieuFrequent {
  id: string;
  nom: string;
  adresse: string;
  type: TypeLieu;
  coordonnees?: Coordonnees;
  estSysteme: boolean; // true = prédéfini système, false = ajouté par centrale
  centraleId?: string; // uniquement si estSysteme = false
}

// ─── Course ───────────────────────────────────────────────────────────────────

export interface InfosMedicales {
  nomPatient?: string;
  typeAssistance?: string;
  fauteuilRoulant?: boolean;
  brancardage?: boolean;
  notes?: string;
}

export interface Course {
  id: string;
  numeroCourse: string;
  statut: StatutCourse;
  type: TypeCourse;

  // Trajet
  depart: Lieu;
  arrivee: Lieu;

  // Horaire
  dateHeure: Date;
  estImmediat: boolean;

  // Client
  prenomClient: string;
  telephoneClient: string;

  // Médical
  infosMedicales?: InfosMedicales;

  // Attribution
  chauffeurId?: string;
  chauffeurNom?: string;

  // Méta
  noteInterne?: string;
  centraleId: string;
  creePar: string;
  creeLe: Date;
  modifieLe: Date;
}

// ─── Chauffeur ────────────────────────────────────────────────────────────────

export interface Chauffeur {
  id: string;
  nom: string;
  prenom: string;
  telephone: string;
  numeroVehicule: string;
  modeleVehicule: string;
  couleurVehicule?: string;
  statut: StatutChauffeur;
  localisation?: Coordonnees;
  photoUrl?: string;
  centraleId: string;
  coursesTerminees?: number;
}

// ─── Facture ──────────────────────────────────────────────────────────────────

export interface Facture {
  id: string;
  courseId: string;
  numeroCourse: string;
  numeroFacture: string;

  // Chauffeur (prestataire)
  nomChauffeur: string;
  prenomChauffeur: string;
  siretChauffeur: string;
  adresseChauffeur: string;
  telephoneChauffeur: string;

  // Client
  prenomClient: string;
  telephoneClient: string;
  nomEntreprise?: string;

  // Trajet
  adresseDepart: string;
  adresseArrivee: string;
  dateHeure: Date;

  // Tarification
  montantHT: number;
  tauxTVA: number;
  montantTVA: number;
  montantTTC: number;

  // Méta
  estDupliquee?: boolean;
  factureOriginaleId?: string;
  genereLe: Date;
  centraleId: string;
}

// ─── Centrale ─────────────────────────────────────────────────────────────────

export interface Centrale {
  id: string;
  nom: string;
  telephone: string;
  adresse: string;
  departement: string;
  codePostal: string;
  ville: string;
  logoUrl?: string;
  couleurPrimaire?: string;
  abonnementActif: boolean;
  abonnementExpireLe?: Date;
}

// ─── Utilisateur ──────────────────────────────────────────────────────────────

export interface Utilisateur {
  id: string;
  email: string;
  role: RoleUtilisateur;
  nom: string;
  prenom: string;
  centraleId: string;
  chauffeurId?: string;
  photoUrl?: string;
}

// ─── Forms ────────────────────────────────────────────────────────────────────

export interface FormulaireCourse {
  type: TypeCourse;
  departAdresse: string;
  departLieuFrequentId?: string;
  arriveeAdresse: string;
  arriveeLieuFrequentId?: string;
  estImmediat: boolean;
  dateHeure: Date;
  prenomClient: string;
  telephoneClient: string;
  noteInterne?: string;
  infosMedicales?: InfosMedicales;
}
