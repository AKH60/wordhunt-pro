import {
  collection,
  doc,
  addDoc,
  getDocs,
  query,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from './config';
import { Facture, Course } from '../types';

// ─── Helper ───────────────────────────────────────────────────────────────────

function factureDepuisFirestore(id: string, data: Record<string, unknown>): Facture {
  return {
    id,
    courseId: data.courseId as string,
    numeroCourse: data.numeroCourse as string,
    numeroFacture: data.numeroFacture as string,
    nomChauffeur: data.nomChauffeur as string,
    prenomChauffeur: data.prenomChauffeur as string,
    siretChauffeur: data.siretChauffeur as string,
    adresseChauffeur: data.adresseChauffeur as string,
    telephoneChauffeur: data.telephoneChauffeur as string,
    prenomClient: data.prenomClient as string,
    telephoneClient: data.telephoneClient as string,
    nomEntreprise: data.nomEntreprise as string | undefined,
    adresseDepart: data.adresseDepart as string,
    adresseArrivee: data.adresseArrivee as string,
    dateHeure: (data.dateHeure as Timestamp).toDate(),
    montantHT: data.montantHT as number,
    tauxTVA: data.tauxTVA as number,
    montantTVA: data.montantTVA as number,
    montantTTC: data.montantTTC as number,
    estDupliquee: data.estDupliquee as boolean | undefined,
    factureOriginaleId: data.factureOriginaleId as string | undefined,
    genereLe: (data.genereLe as Timestamp).toDate(),
    centraleId: data.centraleId as string,
  };
}

// ─── Générer un numéro de facture ─────────────────────────────────────────────

function genererNumeroFacture(): string {
  const date = new Date();
  const annee = date.getFullYear();
  const mois = String(date.getMonth() + 1).padStart(2, '0');
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `FAC-${annee}${mois}-${rand}`;
}

// ─── Créer une facture ────────────────────────────────────────────────────────

export async function creerFacture(
  centraleId: string,
  course: Course,
  infosPrestataire: {
    nomChauffeur: string;
    prenomChauffeur: string;
    siretChauffeur: string;
    adresseChauffeur: string;
    telephoneChauffeur: string;
  },
  tarification: {
    montantHT: number;
    tauxTVA: number;
  }
): Promise<string> {
  const facturesRef = collection(db, 'centrales', centraleId, 'factures');
  const { montantHT, tauxTVA } = tarification;
  const montantTVA = montantHT * (tauxTVA / 100);
  const montantTTC = montantHT + montantTVA;

  const data = {
    courseId: course.id,
    numeroCourse: course.numeroCourse,
    numeroFacture: genererNumeroFacture(),
    ...infosPrestataire,
    prenomClient: course.prenomClient,
    telephoneClient: course.telephoneClient,
    adresseDepart: course.depart.adresse,
    adresseArrivee: course.arrivee.adresse,
    dateHeure: Timestamp.fromDate(course.dateHeure),
    montantHT,
    tauxTVA,
    montantTVA,
    montantTTC,
    estDupliquee: false,
    genereLe: Timestamp.now(),
    centraleId,
  };

  const docRef = await addDoc(facturesRef, data);
  return docRef.id;
}

// ─── Dupliquer une facture ────────────────────────────────────────────────────

export async function dupliquerFacture(
  centraleId: string,
  factureOriginale: Facture
): Promise<string> {
  const facturesRef = collection(db, 'centrales', centraleId, 'factures');

  const { id, ...data } = factureOriginale;
  const docRef = await addDoc(facturesRef, {
    ...data,
    numeroFacture: genererNumeroFacture(),
    estDupliquee: true,
    factureOriginaleId: id,
    dateHeure: Timestamp.fromDate(factureOriginale.dateHeure),
    genereLe: Timestamp.now(),
  });

  return docRef.id;
}

// ─── Récupérer toutes les factures d'une centrale ─────────────────────────────

export async function getFactures(centraleId: string): Promise<Facture[]> {
  const facturesRef = collection(db, 'centrales', centraleId, 'factures');
  const q = query(facturesRef, orderBy('genereLe', 'desc'));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((docSnap) =>
    factureDepuisFirestore(docSnap.id, docSnap.data() as Record<string, unknown>)
  );
}
