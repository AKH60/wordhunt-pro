import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Facture } from '../types';
import { formaterDate, formaterHeure, formaterMontant } from './formatters';

// ─── Générer le HTML de la facture ────────────────────────────────────────────

function genererHTMLFacture(facture: Facture): string {
  const dateFormatee = formaterDate(facture.dateHeure);
  const heureFormatee = formaterHeure(facture.dateHeure);
  const dateGeneration = formaterDate(facture.genereLe);

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif;
      font-size: 12px;
      color: #1C1C1E;
      background: #fff;
      padding: 40px;
    }
    .en-tete {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 40px;
      padding-bottom: 24px;
      border-bottom: 2px solid #FFB800;
    }
    .logo-zone h1 {
      font-size: 24px;
      font-weight: 800;
      color: #0A0A0A;
      letter-spacing: -0.5px;
    }
    .logo-zone h1 span { color: #FFB800; }
    .logo-zone p { color: #6E6E73; font-size: 11px; margin-top: 4px; }
    .facture-info { text-align: right; }
    .facture-info .numero {
      font-size: 18px;
      font-weight: 700;
      color: #0A0A0A;
    }
    .facture-info .date {
      color: #6E6E73;
      font-size: 11px;
      margin-top: 4px;
    }
    .badge-duplicata {
      display: inline-block;
      background: #FF9500;
      color: white;
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 10px;
      font-weight: 600;
      margin-top: 6px;
      text-transform: uppercase;
    }
    .section {
      margin-bottom: 28px;
    }
    .section-titre {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #6E6E73;
      margin-bottom: 10px;
    }
    .grille-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }
    .info-bloc {
      background: #F5F5F7;
      border-radius: 10px;
      padding: 16px;
    }
    .info-ligne { margin-bottom: 6px; }
    .info-ligne .label { color: #6E6E73; font-size: 11px; }
    .info-ligne .valeur { font-weight: 600; color: #1C1C1E; }
    .trajet {
      background: #0A0A0A;
      border-radius: 12px;
      padding: 20px;
      color: white;
    }
    .trajet-ligne {
      display: flex;
      align-items: flex-start;
      margin-bottom: 14px;
    }
    .trajet-ligne:last-child { margin-bottom: 0; }
    .trajet-point {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      margin-right: 12px;
      margin-top: 2px;
      flex-shrink: 0;
    }
    .trajet-point.depart { background: #FFB800; }
    .trajet-point.arrivee { background: #34C759; }
    .trajet-label { font-size: 10px; color: rgba(255,255,255,0.6); margin-bottom: 2px; }
    .trajet-adresse { font-weight: 600; }
    .trajet-datetime {
      color: rgba(255,255,255,0.7);
      font-size: 11px;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid rgba(255,255,255,0.15);
    }
    .montants {
      border-top: 1px solid #E5E5EA;
      padding-top: 20px;
    }
    .ligne-montant {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
    }
    .ligne-montant .label { color: #6E6E73; }
    .ligne-montant .valeur { font-weight: 500; }
    .ligne-montant.total {
      border-top: 2px solid #0A0A0A;
      padding-top: 12px;
      margin-top: 8px;
    }
    .ligne-montant.total .label { font-weight: 700; font-size: 14px; }
    .ligne-montant.total .valeur { font-weight: 800; font-size: 16px; color: #FFB800; }
    .pied-page {
      margin-top: 40px;
      padding-top: 16px;
      border-top: 1px solid #E5E5EA;
      text-align: center;
      color: #AEAEB2;
      font-size: 10px;
    }
  </style>
</head>
<body>
  <div class="en-tete">
    <div class="logo-zone">
      <h1>Taxi<span>Centrale</span></h1>
      <p>${facture.prenomChauffeur} ${facture.nomChauffeur}</p>
      <p>${facture.adresseChauffeur}</p>
      <p>SIRET : ${facture.siretChauffeur}</p>
      <p>Tél : ${facture.telephoneChauffeur}</p>
    </div>
    <div class="facture-info">
      <div class="numero">${facture.numeroFacture}</div>
      <div class="date">Émise le ${dateGeneration}</div>
      ${facture.estDupliquee ? '<div class="badge-duplicata">Duplicata</div>' : ''}
    </div>
  </div>

  <div class="section grille-2">
    <div>
      <div class="section-titre">Prestataire</div>
      <div class="info-bloc">
        <div class="info-ligne">
          <div class="valeur">${facture.prenomChauffeur} ${facture.nomChauffeur}</div>
        </div>
        <div class="info-ligne">
          <div class="label">SIRET</div>
          <div class="valeur">${facture.siretChauffeur}</div>
        </div>
        <div class="info-ligne">
          <div class="label">Adresse</div>
          <div class="valeur">${facture.adresseChauffeur}</div>
        </div>
        <div class="info-ligne">
          <div class="label">Téléphone</div>
          <div class="valeur">${facture.telephoneChauffeur}</div>
        </div>
      </div>
    </div>
    <div>
      <div class="section-titre">Client</div>
      <div class="info-bloc">
        <div class="info-ligne">
          <div class="valeur">${facture.prenomClient}</div>
        </div>
        <div class="info-ligne">
          <div class="label">Téléphone</div>
          <div class="valeur">${facture.telephoneClient}</div>
        </div>
        ${facture.nomEntreprise ? `<div class="info-ligne">
          <div class="label">Entreprise</div>
          <div class="valeur">${facture.nomEntreprise}</div>
        </div>` : ''}
        <div class="info-ligne">
          <div class="label">N° course</div>
          <div class="valeur">${facture.numeroCourse}</div>
        </div>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-titre">Détail de la course</div>
    <div class="trajet">
      <div class="trajet-ligne">
        <div class="trajet-point depart"></div>
        <div>
          <div class="trajet-label">Départ</div>
          <div class="trajet-adresse">${facture.adresseDepart}</div>
        </div>
      </div>
      <div class="trajet-ligne">
        <div class="trajet-point arrivee"></div>
        <div>
          <div class="trajet-label">Destination</div>
          <div class="trajet-adresse">${facture.adresseArrivee}</div>
        </div>
      </div>
      <div class="trajet-datetime">
        ${dateFormatee} à ${heureFormatee}
      </div>
    </div>
  </div>

  <div class="section montants">
    <div class="ligne-montant">
      <span class="label">Montant HT</span>
      <span class="valeur">${formaterMontant(facture.montantHT)}</span>
    </div>
    <div class="ligne-montant">
      <span class="label">TVA (${facture.tauxTVA}%)</span>
      <span class="valeur">${formaterMontant(facture.montantTVA)}</span>
    </div>
    <div class="ligne-montant total">
      <span class="label">Total TTC</span>
      <span class="valeur">${formaterMontant(facture.montantTTC)}</span>
    </div>
  </div>

  <div class="pied-page">
    <p>TaxiCentrale — Plateforme de dispatch professionnel</p>
    <p>Document généré automatiquement le ${dateGeneration}</p>
  </div>
</body>
</html>`;
}

// ─── Imprimer la facture ───────────────────────────────────────────────────────

export async function imprimerFacture(facture: Facture): Promise<void> {
  const html = genererHTMLFacture(facture);
  await Print.printAsync({ html });
}

// ─── Générer et partager la facture en PDF ────────────────────────────────────

export async function partagerFacturePDF(facture: Facture): Promise<void> {
  const html = genererHTMLFacture(facture);
  const { uri } = await Print.printToFileAsync({ html });

  const disponible = await Sharing.isAvailableAsync();
  if (disponible) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `Facture ${facture.numeroFacture}`,
      UTI: 'com.adobe.pdf',
    });
  }
}
