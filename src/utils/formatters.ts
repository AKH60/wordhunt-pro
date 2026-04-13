// ─── Numéro de course ─────────────────────────────────────────────────────────

export function genererNumeroCourse(): string {
  const date = new Date();
  const annee = date.getFullYear();
  const mois = String(date.getMonth() + 1).padStart(2, '0');
  const jour = String(date.getDate()).padStart(2, '0');
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `C-${annee}${mois}${jour}-${rand}`;
}

// ─── Dates et heures ──────────────────────────────────────────────────────────

export function formaterDate(date: Date): string {
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formaterDateCourte(date: Date): string {
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formaterHeure(date: Date): string {
  return date.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formaterDateHeure(date: Date): string {
  const maintenant = new Date();
  const diffMs = date.getTime() - maintenant.getTime();
  const diffMin = Math.round(diffMs / 60000);

  if (Math.abs(diffMin) < 1) return 'Maintenant';
  if (diffMin > 0 && diffMin < 60) return `Dans ${diffMin} min`;
  if (diffMin < 0 && diffMin > -60) return `Il y a ${Math.abs(diffMin)} min`;

  return `${formaterDateCourte(date)} à ${formaterHeure(date)}`;
}

export function formaterDateRelative(date: Date): string {
  const maintenant = new Date();
  const diffMs = maintenant.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffH = Math.floor(diffMin / 60);
  const diffJ = Math.floor(diffH / 24);

  if (diffMin < 1) return "À l'instant";
  if (diffMin < 60) return `Il y a ${diffMin} min`;
  if (diffH < 24) return `Il y a ${diffH}h`;
  if (diffJ < 7) return `Il y a ${diffJ}j`;

  return formaterDateCourte(date);
}

// ─── Téléphone ────────────────────────────────────────────────────────────────

export function formaterTelephone(tel: string): string {
  const chiffres = tel.replace(/\D/g, '');
  if (chiffres.length === 10) {
    return chiffres.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5');
  }
  if (chiffres.length === 11 && chiffres.startsWith('33')) {
    const local = '0' + chiffres.slice(2);
    return local.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5');
  }
  return tel;
}

export function nettoyerTelephone(tel: string): string {
  return tel.replace(/\D/g, '').slice(0, 10);
}

// ─── Montants ─────────────────────────────────────────────────────────────────

export function formaterMontant(montant: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(montant);
}

// ─── Adresses ─────────────────────────────────────────────────────────────────

export function raccourcirAdresse(adresse: string, maxLongueur = 35): string {
  if (adresse.length <= maxLongueur) return adresse;
  return adresse.slice(0, maxLongueur - 3) + '...';
}

// ─── Durée ────────────────────────────────────────────────────────────────────

export function formaterDuree(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const min = minutes % 60;
  if (min === 0) return `${h}h`;
  return `${h}h${String(min).padStart(2, '0')}`;
}

// ─── Initiales ────────────────────────────────────────────────────────────────

export function getInitiales(prenom: string, nom?: string): string {
  const p = prenom.trim().charAt(0).toUpperCase();
  const n = nom ? nom.trim().charAt(0).toUpperCase() : '';
  return p + n;
}
