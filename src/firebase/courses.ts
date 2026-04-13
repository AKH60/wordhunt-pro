import {
  collection,
  doc,
  addDoc,
  updateDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
  getDoc,
} from 'firebase/firestore';
import { db } from './config';
import { Course, FormulaireCourse, StatutCourse } from '../types';
import { genererNumeroCourse } from '../utils/formatters';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function courseDepuisFirestore(id: string, data: Record<string, unknown>): Course {
  return {
    id,
    numeroCourse: data.numeroCourse as string,
    statut: data.statut as StatutCourse,
    type: data.type as Course['type'],
    depart: data.depart as Course['depart'],
    arrivee: data.arrivee as Course['arrivee'],
    dateHeure: (data.dateHeure as Timestamp).toDate(),
    estImmediat: data.estImmediat as boolean,
    prenomClient: data.prenomClient as string,
    telephoneClient: data.telephoneClient as string,
    infosMedicales: data.infosMedicales as Course['infosMedicales'],
    chauffeurId: data.chauffeurId as string | undefined,
    chauffeurNom: data.chauffeurNom as string | undefined,
    noteInterne: data.noteInterne as string | undefined,
    centraleId: data.centraleId as string,
    creePar: data.creePar as string,
    creeLe: (data.creeLe as Timestamp).toDate(),
    modifieLe: (data.modifieLe as Timestamp).toDate(),
  };
}

// ─── Créer une course ──────────────────────────────────────────────────────────

export async function creerCourse(
  formulaire: FormulaireCourse,
  centraleId: string,
  userId: string
): Promise<string> {
  const coursesRef = collection(db, 'centrales', centraleId, 'courses');

  const data = {
    numeroCourse: genererNumeroCourse(),
    statut: 'en_attente' as StatutCourse,
    type: formulaire.type,
    depart: {
      adresse: formulaire.departAdresse,
      lieuFrequentId: formulaire.departLieuFrequentId ?? null,
    },
    arrivee: {
      adresse: formulaire.arriveeAdresse,
      lieuFrequentId: formulaire.arriveeLieuFrequentId ?? null,
    },
    dateHeure: Timestamp.fromDate(formulaire.dateHeure),
    estImmediat: formulaire.estImmediat,
    prenomClient: formulaire.prenomClient,
    telephoneClient: formulaire.telephoneClient,
    infosMedicales: formulaire.infosMedicales ?? null,
    noteInterne: formulaire.noteInterne ?? null,
    chauffeurId: null,
    chauffeurNom: null,
    centraleId,
    creePar: userId,
    creeLe: serverTimestamp(),
    modifieLe: serverTimestamp(),
  };

  const docRef = await addDoc(coursesRef, data);
  return docRef.id;
}

// ─── Mettre à jour le statut d'une course ─────────────────────────────────────

export async function mettreAJourStatutCourse(
  courseId: string,
  centraleId: string,
  statut: StatutCourse,
  extras?: { chauffeurId?: string; chauffeurNom?: string }
): Promise<void> {
  const courseRef = doc(db, 'centrales', centraleId, 'courses', courseId);
  await updateDoc(courseRef, {
    statut,
    ...(extras ?? {}),
    modifieLe: serverTimestamp(),
  });
}

// ─── Modifier une course ───────────────────────────────────────────────────────

export async function modifierCourse(
  courseId: string,
  centraleId: string,
  modifications: Partial<Omit<Course, 'id' | 'creeLe' | 'centraleId' | 'creePar'>>
): Promise<void> {
  const courseRef = doc(db, 'centrales', centraleId, 'courses', courseId);
  const payload: Record<string, unknown> = { ...modifications, modifieLe: serverTimestamp() };

  // Convertir les dates en Timestamp
  if (modifications.dateHeure instanceof Date) {
    payload.dateHeure = Timestamp.fromDate(modifications.dateHeure);
  }

  await updateDoc(courseRef, payload);
}

// ─── Écoute temps réel des courses actives ────────────────────────────────────

export function ecouterCourses(
  centraleId: string,
  callback: (courses: Course[]) => void
): () => void {
  const coursesRef = collection(db, 'centrales', centraleId, 'courses');
  const q = query(
    coursesRef,
    where('statut', 'in', ['en_attente', 'attribuee', 'en_cours']),
    orderBy('creeLe', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const courses = snapshot.docs.map((docSnap) =>
      courseDepuisFirestore(docSnap.id, docSnap.data() as Record<string, unknown>)
    );
    callback(courses);
  });
}

// ─── Écoute temps réel — courses pour un chauffeur ────────────────────────────

export function ecouterCoursesChauffeur(
  centraleId: string,
  chauffeurId: string,
  callback: (courses: Course[]) => void
): () => void {
  const coursesRef = collection(db, 'centrales', centraleId, 'courses');

  // Courses en attente (non encore attribuées) + courses de ce chauffeur
  const q = query(
    coursesRef,
    where('statut', 'in', ['en_attente', 'attribuee', 'en_cours']),
    orderBy('creeLe', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const courses = snapshot.docs
      .map((docSnap) =>
        courseDepuisFirestore(docSnap.id, docSnap.data() as Record<string, unknown>)
      )
      .filter(
        (c) =>
          c.statut === 'en_attente' ||
          c.chauffeurId === chauffeurId
      );
    callback(courses);
  });
}

// ─── Récupérer une course par ID ──────────────────────────────────────────────

export async function getCourse(courseId: string, centraleId: string): Promise<Course | null> {
  const courseRef = doc(db, 'centrales', centraleId, 'courses', courseId);
  const snap = await getDoc(courseRef);
  if (!snap.exists()) return null;
  return courseDepuisFirestore(snap.id, snap.data() as Record<string, unknown>);
}

// ─── Accepter une course (chauffeur) ──────────────────────────────────────────

export async function accepterCourse(
  courseId: string,
  centraleId: string,
  chauffeurId: string,
  chauffeurNom: string
): Promise<boolean> {
  const courseRef = doc(db, 'centrales', centraleId, 'courses', courseId);
  const snap = await getDoc(courseRef);

  if (!snap.exists()) return false;
  const data = snap.data();

  // Vérification atomique : la course est encore en_attente
  if (data.statut !== 'en_attente') return false;

  await updateDoc(courseRef, {
    statut: 'attribuee',
    chauffeurId,
    chauffeurNom,
    modifieLe: serverTimestamp(),
  });

  return true;
}
