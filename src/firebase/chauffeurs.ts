import {
  collection,
  doc,
  updateDoc,
  onSnapshot,
  query,
  where,
  Timestamp,
  GeoPoint,
} from 'firebase/firestore';
import { db } from './config';
import { Chauffeur, StatutChauffeur, Coordonnees } from '../types';

// ─── Helper ───────────────────────────────────────────────────────────────────

function chauffeurDepuisFirestore(id: string, data: Record<string, unknown>): Chauffeur {
  const geoPoint = data.localisation as GeoPoint | null;
  return {
    id,
    nom: data.nom as string,
    prenom: data.prenom as string,
    telephone: data.telephone as string,
    numeroVehicule: data.numeroVehicule as string,
    modeleVehicule: data.modeleVehicule as string,
    couleurVehicule: data.couleurVehicule as string | undefined,
    statut: data.statut as StatutChauffeur,
    localisation: geoPoint
      ? { latitude: geoPoint.latitude, longitude: geoPoint.longitude }
      : undefined,
    photoUrl: data.photoUrl as string | undefined,
    centraleId: data.centraleId as string,
    coursesTerminees: data.coursesTerminees as number | undefined,
  };
}

// ─── Écouter tous les chauffeurs en ligne d'une centrale ─────────────────────

export function ecouterChauffeursActifs(
  centraleId: string,
  callback: (chauffeurs: Chauffeur[]) => void
): () => void {
  const chauffeursRef = collection(db, 'centrales', centraleId, 'chauffeurs');
  const q = query(
    chauffeursRef,
    where('statut', 'in', ['disponible', 'en_course', 'en_station'])
  );

  return onSnapshot(q, (snapshot) => {
    const chauffeurs = snapshot.docs.map((docSnap) =>
      chauffeurDepuisFirestore(docSnap.id, docSnap.data() as Record<string, unknown>)
    );
    callback(chauffeurs);
  });
}

// ─── Écouter tous les chauffeurs d'une centrale ───────────────────────────────

export function ecouterChauffeurs(
  centraleId: string,
  callback: (chauffeurs: Chauffeur[]) => void
): () => void {
  const chauffeursRef = collection(db, 'centrales', centraleId, 'chauffeurs');

  return onSnapshot(chauffeursRef, (snapshot) => {
    const chauffeurs = snapshot.docs.map((docSnap) =>
      chauffeurDepuisFirestore(docSnap.id, docSnap.data() as Record<string, unknown>)
    );
    callback(chauffeurs);
  });
}

// ─── Mettre à jour le statut d'un chauffeur ───────────────────────────────────

export async function mettreAJourStatutChauffeur(
  chauffeurId: string,
  centraleId: string,
  statut: StatutChauffeur
): Promise<void> {
  const chauffeurRef = doc(db, 'centrales', centraleId, 'chauffeurs', chauffeurId);
  await updateDoc(chauffeurRef, {
    statut,
    derniereMiseAJour: Timestamp.now(),
  });
}

// ─── Mettre à jour la position GPS d'un chauffeur ────────────────────────────

export async function mettreAJourPosition(
  chauffeurId: string,
  centraleId: string,
  coordonnees: Coordonnees
): Promise<void> {
  const chauffeurRef = doc(db, 'centrales', centraleId, 'chauffeurs', chauffeurId);
  await updateDoc(chauffeurRef, {
    localisation: new GeoPoint(coordonnees.latitude, coordonnees.longitude),
    derniereMiseAJour: Timestamp.now(),
  });
}
