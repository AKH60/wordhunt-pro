import { LieuFrequent } from '../types';

// ─── Lieux système prédéfinis — Secteur Creil / Oise (60) ────────────────────
// Ces lieux sont disponibles pour toutes les centrales.
// Chaque centrale peut ajouter ses propres lieux (hotels, entreprises, partenaires).

export const LIEUX_SYSTEME: LieuFrequent[] = [
  // ── Gares ──────────────────────────────────────────────────────────────────
  {
    id: 'gare-creil',
    nom: 'Gare de Creil',
    adresse: 'Place de la Gare, 60100 Creil',
    type: 'gare',
    coordonnees: { latitude: 49.2573, longitude: 2.4818 },
    estSysteme: true,
  },
  {
    id: 'gare-chantilly',
    nom: 'Gare de Chantilly-Gouvieux',
    adresse: 'Rue de Gouvieux, 60500 Chantilly',
    type: 'gare',
    coordonnees: { latitude: 49.1947, longitude: 2.4656 },
    estSysteme: true,
  },
  {
    id: 'gare-senlis',
    nom: 'Gare de Senlis',
    adresse: 'Place de la Gare, 60300 Senlis',
    type: 'gare',
    coordonnees: { latitude: 49.2081, longitude: 2.5853 },
    estSysteme: true,
  },
  {
    id: 'gare-nord',
    nom: 'Gare du Nord (Paris)',
    adresse: '18 Rue de Dunkerque, 75010 Paris',
    type: 'gare',
    coordonnees: { latitude: 48.8809, longitude: 2.3553 },
    estSysteme: true,
  },
  {
    id: 'gare-est',
    nom: 'Gare de l\'Est (Paris)',
    adresse: 'Place du 11 Novembre 1918, 75010 Paris',
    type: 'gare',
    coordonnees: { latitude: 48.8768, longitude: 2.3590 },
    estSysteme: true,
  },
  {
    id: 'gare-beauvais',
    nom: 'Gare de Beauvais',
    adresse: 'Rue Desgroux, 60000 Beauvais',
    type: 'gare',
    coordonnees: { latitude: 49.4277, longitude: 2.0827 },
    estSysteme: true,
  },
  {
    id: 'gare-saint-maximin',
    nom: 'Gare de Saint-Maximin',
    adresse: 'Place de la Gare, 60740 Saint-Maximin',
    type: 'gare',
    coordonnees: { latitude: 49.2133, longitude: 2.4627 },
    estSysteme: true,
  },

  // ── Aéroports ──────────────────────────────────────────────────────────────
  {
    id: 'aeroport-cdg',
    nom: 'Aéroport CDG — Roissy',
    adresse: '95700 Roissy-en-France',
    type: 'aeroport',
    coordonnees: { latitude: 49.0097, longitude: 2.5479 },
    estSysteme: true,
  },
  {
    id: 'aeroport-cdg-t1',
    nom: 'CDG Terminal 1',
    adresse: 'Terminal 1, 95700 Roissy-en-France',
    type: 'aeroport',
    coordonnees: { latitude: 49.0097, longitude: 2.5479 },
    estSysteme: true,
  },
  {
    id: 'aeroport-cdg-t2',
    nom: 'CDG Terminal 2',
    adresse: 'Terminal 2, 95700 Roissy-en-France',
    type: 'aeroport',
    coordonnees: { latitude: 49.0046, longitude: 2.5697 },
    estSysteme: true,
  },
  {
    id: 'aeroport-beauvais',
    nom: 'Aéroport Beauvais-Tillé',
    adresse: 'Aéroport Beauvais Tillé, 60000 Beauvais',
    type: 'aeroport',
    coordonnees: { latitude: 49.4544, longitude: 2.1128 },
    estSysteme: true,
  },
  {
    id: 'aeroport-lebourget',
    nom: 'Aéroport du Bourget',
    adresse: '93350 Le Bourget',
    type: 'aeroport',
    coordonnees: { latitude: 48.9694, longitude: 2.4411 },
    estSysteme: true,
  },

  // ── Hôpitaux ───────────────────────────────────────────────────────────────
  {
    id: 'hopital-laennec-creil',
    nom: 'Hôpital Laënnec — Creil',
    adresse: 'Rue Pasteur, 60100 Creil',
    type: 'hopital',
    coordonnees: { latitude: 49.2558, longitude: 2.4754 },
    estSysteme: true,
  },
  {
    id: 'ch-creil',
    nom: 'Centre Hospitalier de Creil',
    adresse: '4 Rue Henri Adnot, 60100 Creil',
    type: 'hopital',
    coordonnees: { latitude: 49.2565, longitude: 2.4742 },
    estSysteme: true,
  },
  {
    id: 'clinique-creil',
    nom: 'Clinique Sainte-Elizabeth — Noyon',
    adresse: '25 Rue des Fossés, 60400 Noyon',
    type: 'hopital',
    coordonnees: { latitude: 49.5781, longitude: 3.0017 },
    estSysteme: true,
  },
  {
    id: 'hopital-beauvais',
    nom: 'Centre Hospitalier de Beauvais',
    adresse: 'Av. Léon Blum, 60000 Beauvais',
    type: 'hopital',
    coordonnees: { latitude: 49.4239, longitude: 2.0854 },
    estSysteme: true,
  },
  {
    id: 'hopital-lariboisiere',
    nom: 'Hôpital Lariboisière (Paris)',
    adresse: '2 Rue Ambroise Paré, 75010 Paris',
    type: 'hopital',
    coordonnees: { latitude: 48.8818, longitude: 2.3564 },
    estSysteme: true,
  },
];

// ─── Icônes par type de lieu ──────────────────────────────────────────────────

export const ICONE_PAR_TYPE: Record<string, string> = {
  gare: 'train',
  aeroport: 'airplane',
  hopital: 'medkit',
  hotel: 'bed',
  entreprise: 'business',
  autre: 'location',
};

// ─── Couleurs par type de lieu ────────────────────────────────────────────────

export const COULEUR_PAR_TYPE: Record<string, string> = {
  gare: '#007AFF',
  aeroport: '#5856D6',
  hopital: '#FF3B30',
  hotel: '#FF9500',
  entreprise: '#34C759',
  autre: '#8E8E93',
};
