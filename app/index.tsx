import { Redirect } from 'expo-router';
import { useAppStore } from '../src/store';

// Point d'entrée — redirige selon l'état de connexion
export default function Index() {
  const estConnecte = useAppStore((s) => s.estConnecte);

  if (estConnecte) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/(auth)/login" />;
}
