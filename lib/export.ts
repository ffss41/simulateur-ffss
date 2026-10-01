import type { jsPDF } from 'jspdf';
import { formaterDuree, tempsEcoule, trouverDebut, trouverFin } from './deroule';
import type { Scenario } from './scenario';
import { LIBELLES_NIVEAU_CRITERE, lireEvaluations, SYNTHESE_AXES, SYNTHESE_POINTS_FORTS } from './debriefing';
import { decrireParticipant, libelleFonction, libelleType } from './types';
import type { Evenement, NiveauCritere, Participant } from './types';

/* =====================================================================
   Réglages de mise en page
   ===================================================================== */

type RVB = [number, number, number];

const COULEURS = {
  bleu: [29, 58, 95] as RVB, // bleu nuit du simulateur
  orange: [217, 72, 15] as RVB,
  texte: [27, 39, 51] as RVB,
  gris: [91, 107, 124] as RVB,
  grisClair: [238, 241, 244] as RVB,
  trait: [201, 210, 220] as RVB,
  orangeClair: [255, 244, 236] as RVB,
  vert: [47, 158, 68] as RVB,
  jaune: [242, 201, 76] as RVB,
  rouge: [201, 42, 42] as RVB,
};

const COULEUR_NIVEAU: Record<NiveauCritere, RVB> = {
  acquis: COULEURS.vert,
  partiel: COULEURS.jaune,
  non_acquis: COULEURS.rouge,
};

const MARGE = 14; // millimètres

/* =====================================================================
   Outils communs
   ===================================================================== */

/** Charge les bibliothèques PDF seulement au moment du téléchargement (site plus léger). */
async function chargerPdf() {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  return { jsPDF, autoTable };
}

/**
 * Les polices intégrées aux PDF ne connaissent pas certains caractères (flèches, coches, emojis…).
 * On les remplace pour éviter des symboles bizarres dans le document.
 */
function nettoyer(texte: string): string {
  return texte
    .replace(/[\u202F\u2009\u2007]/g, ' ') // espaces fines (ex. « 8 000 » en français)
    .replace(/→/g, '->')
    .replace(/[✓✔]/g, 'OK')
    .replace(/[▶►]/g, '>')
    .replace(/■/g, '')
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=')
    .replace(/[^\u0009\u000A\u000D\u0020-\u00FF€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]/g, '');
}

function dateLongue(date: Date): string {
  return nettoyer(
    date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  );
}

function heureCourte(iso: string): string {
  return new Date(iso).toLocaleTimeString('fr-FR');
}

/** Position verticale de la fin du dernier tableau dessiné. */
function finTableau(doc: jsPDF): number {
  return (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
}

/** Bandeau de titre en haut de la première page. Renvoie la position verticale sous le bandeau. */
function dessinerEnTete(doc: jsPDF, titre: string, sousTitre: string): number {
  const largeur = doc.internal.pageSize.getWidth();

  doc.setFillColor(...COULEURS.bleu);
  doc.rect(0, 0, largeur, 26, 'F');
  doc.setFillColor(...COULEURS.orange);
  doc.rect(0, 26, largeur, 1.4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('FFSS 41 · SIMULATEUR DE COMMANDEMENT', MARGE, 8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(nettoyer(titre), MARGE, 16.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(nettoyer(sousTitre), MARGE, 22.5, { maxWidth: largeur - 2 * MARGE });

  return 35;
}

/** Titre de section (capitales bleues soulignées d'orange). Renvoie la position sous le titre. */
function dessinerTitreSection(doc: jsPDF, texte: string, y: number): number {
  const hauteurPage = doc.internal.pageSize.getHeight();
  if (y > hauteurPage - 40) {
    doc.addPage();
    y = MARGE + 4;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...COULEURS.bleu);
  doc.text(nettoyer(texte.toUpperCase()), MARGE, y);
  doc.setDrawColor(...COULEURS.orange);
  doc.setLineWidth(0.6);
  doc.line(MARGE, y + 1.8, MARGE + 18, y + 1.8);
  return y + 6;
}

/** Pied de page sur toutes les pages : référence de l'exercice et numéro de page. */
function dessinerPiedsDePage(doc: jsPDF, reference: string) {
  const nombre = doc.getNumberOfPages();
  const largeur = doc.internal.pageSize.getWidth();
  const hauteur = doc.internal.pageSize.getHeight();
  const genereLe = nettoyer(new Date().toLocaleString('fr-FR'));

  for (let page = 1; page <= nombre; page++) {
    doc.setPage(page);
    doc.setDrawColor(...COULEURS.trait);
    doc.setLineWidth(0.2);
    doc.line(MARGE, hauteur - 11, largeur - MARGE, hauteur - 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...COULEURS.gris);
    doc.text(nettoyer(`${reference} · Document généré le ${genereLe}`), MARGE, hauteur - 6.5);
    doc.text(`Page ${page} / ${nombre}`, largeur - MARGE, hauteur - 6.5, { align: 'right' });
  }
}

/* =====================================================================
   Main courante (journal) — A4 paysage
   ===================================================================== */

/** Télécharge la main courante de l'exercice en PDF. */
export async function exporterJournal(code: string, evenements: Evenement[], participants: Participant[]) {
  const { jsPDF, autoTable } = await chargerPdf();
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  const trouver = (id: string | null) => participants.find((p) => p.id === id);
  const debut = trouverDebut(evenements);
  const fin = trouverFin(evenements);
  const heureDebut = debut ? new Date(debut.cree_le).getTime() : null;
  const duree = tempsEcoule(evenements, Date.now());
  // Les évaluations du débriefing et les animations de la carte ne font pas partie de la main courante
  const messages = evenements.filter((ev) => ev.type !== 'evaluation' && ev.type !== 'carte');
  const dateReference = debut ? new Date(debut.cree_le) : messages[0] ? new Date(messages[0].cree_le) : new Date();

  let y = dessinerEnTete(doc, 'Main courante d’exercice', `Exercice ${code} · ${dateLongue(dateReference)}`);

  // --- Informations générales ---
  const animateurs = participants.filter((p) => p.role === 'animateur');
  const stagiaires = participants.filter((p) => p.role === 'stagiaire');

  autoTable(doc, {
    startY: y,
    margin: { left: MARGE, right: MARGE },
    theme: 'plain',
    styles: { fontSize: 9.5, cellPadding: { top: 1, bottom: 1, left: 0, right: 4 }, textColor: COULEURS.texte },
    columnStyles: {
      0: { fontStyle: 'bold', textColor: COULEURS.gris, cellWidth: 32 },
      2: { fontStyle: 'bold', textColor: COULEURS.gris, cellWidth: 32 },
    },
    body: [
      [
        'Début',
        debut ? heureCourte(debut.cree_le) : 'Non démarré',
        'Animateur',
        nettoyer(animateurs.map((a) => a.pseudo).join(', ') || '—'),
      ],
      [
        'Fin',
        fin ? heureCourte(fin.cree_le) : debut ? 'En cours' : '—',
        'Stagiaire(s)',
        nettoyer(stagiaires.map((s) => decrireParticipant(s)).join(', ') || '—'),
      ],
      ['Durée', duree === null ? '—' : formaterDuree(duree), 'Messages', String(messages.length)],
    ],
  });
  y = finTableau(doc) + 6;

  // --- Déroulé ---
  y = dessinerTitreSection(doc, 'Déroulé', y);

  const lignes = messages.map((ev) => {
    const instant = new Date(ev.cree_le).getTime();
    const tPlus =
      heureDebut === null ? '' : instant < heureDebut ? 'avant' : `T+${formaterDuree(instant - heureDebut)}`;
    const auteur = trouver(ev.auteur_id);
    const de = ev.contenu.emetteur_nom ?? decrireParticipant(auteur);
    const a =
      ev.contenu.destinataire_nom ??
      (ev.contenu.destinataire_id ? decrireParticipant(trouver(ev.contenu.destinataire_id)) : 'Tous');
    return [
      heureCourte(ev.cree_le),
      tPlus,
      nettoyer(de),
      nettoyer(a),
      nettoyer(libelleType(ev.type)),
      nettoyer(ev.contenu.texte),
    ];
  });

  autoTable(doc, {
    startY: y,
    margin: { left: MARGE, right: MARGE, bottom: 16 },
    head: [['Heure', 'T+', 'De', 'À', 'Type', 'Message']],
    body: lignes.length > 0 ? lignes : [['', '', '', '', '', 'Aucun message.']],
    theme: 'grid',
    headStyles: { fillColor: COULEURS.bleu, textColor: 255, fontStyle: 'bold', fontSize: 9 },
    styles: {
      fontSize: 8.5,
      cellPadding: 1.8,
      lineColor: COULEURS.trait,
      lineWidth: 0.15,
      textColor: COULEURS.texte,
      valign: 'top',
    },
    columnStyles: {
      0: { cellWidth: 17 },
      1: { cellWidth: 17, textColor: COULEURS.gris },
      2: { cellWidth: 44 },
      3: { cellWidth: 44 },
      4: { cellWidth: 28 },
    },
    didParseCell: (donnees) => {
      if (donnees.section !== 'body') return;
      const ev = messages[donnees.row.index];
      if (!ev) return;
      // Début et fin d'exercice : ligne grisée en gras
      if (ev.type === 'debut_exercice' || ev.type === 'fin_exercice') {
        donnees.cell.styles.fillColor = COULEURS.grisClair;
        donnees.cell.styles.fontStyle = 'bold';
        donnees.cell.styles.textColor = COULEURS.bleu;
        return;
      }
      // Messages de l'animateur (rôles joués) : fond orangé, comme à l'écran
      if (trouver(ev.auteur_id)?.role === 'animateur') {
        donnees.cell.styles.fillColor = COULEURS.orangeClair;
      }
    },
  });

  dessinerPiedsDePage(doc, `Main courante · Exercice ${code}`);
  doc.save(`main-courante-${code}.pdf`);
}

/* =====================================================================
   Fiche de débriefing — A4 portrait
   ===================================================================== */

/** Télécharge la fiche de débriefing en PDF. */
export async function exporterDebriefing(
  code: string,
  scenario: Scenario,
  evenements: Evenement[],
  participants: Participant[],
  brouillons: Record<string, string> = {},
) {
  const { jsPDF, autoTable } = await chargerPdf();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const largeur = doc.internal.pageSize.getWidth();
  const largeurUtile = largeur - 2 * MARGE;

  const evaluations = lireEvaluations(evenements);
  // Un texte en cours de saisie est plus récent que ce qui est enregistré
  const commentaire = (id: string) => (brouillons[id] ?? evaluations.get(id)?.commentaire ?? '').trim();
  const debut = trouverDebut(evenements);
  const duree = tempsEcoule(evenements, Date.now());
  const animateurs = participants.filter((p) => p.role === 'animateur');
  const stagiaires = participants.filter((p) => p.role === 'stagiaire');
  const dateReference = debut ? new Date(debut.cree_le) : new Date();

  let y = dessinerEnTete(doc, 'Fiche de débriefing', scenario.titre);

  // --- Informations générales ---
  autoTable(doc, {
    startY: y,
    margin: { left: MARGE, right: MARGE },
    theme: 'plain',
    styles: { fontSize: 9.5, cellPadding: { top: 1, bottom: 1, left: 0, right: 3 }, textColor: COULEURS.texte },
    columnStyles: {
      0: { fontStyle: 'bold', textColor: COULEURS.gris, cellWidth: 34 },
      2: { fontStyle: 'bold', textColor: COULEURS.gris, cellWidth: 20 },
    },
    body: [
      ['Fonction entraînée', nettoyer(libelleFonction(scenario.fonction)), 'Date', dateLongue(dateReference)],
      [
        'Stagiaire(s)',
        nettoyer(stagiaires.map((s) => decrireParticipant(s)).join(', ') || '—'),
        'Durée',
        duree === null ? 'Non démarré' : formaterDuree(duree),
      ],
      ['Animateur', nettoyer(animateurs.map((a) => a.pseudo).join(', ') || '—'), 'Exercice', code],
    ],
  });
  y = finTableau(doc) + 6;

  // --- Bilan chiffré : quatre pavés de couleur ---
  y = dessinerTitreSection(doc, 'Bilan', y);
  const compter = (niveau: NiveauCritere) =>
    scenario.criteres.filter((c) => evaluations.get(c.id)?.niveau === niveau).length;
  const nonEvalues = scenario.criteres.length - compter('acquis') - compter('partiel') - compter('non_acquis');
  const paves: { libelle: string; nombre: number; fond: RVB; texte: RVB }[] = [
    { libelle: 'Acquis', nombre: compter('acquis'), fond: COULEURS.vert, texte: [255, 255, 255] },
    { libelle: 'Partiels', nombre: compter('partiel'), fond: COULEURS.jaune, texte: COULEURS.texte },
    { libelle: 'Non acquis', nombre: compter('non_acquis'), fond: COULEURS.rouge, texte: [255, 255, 255] },
    { libelle: 'Non évalués', nombre: nonEvalues, fond: COULEURS.grisClair, texte: COULEURS.gris },
  ];
  const espace = 4;
  const largeurPave = (largeurUtile - espace * 3) / 4;
  paves.forEach((p, i) => {
    const x = MARGE + i * (largeurPave + espace);
    doc.setFillColor(...p.fond);
    doc.roundedRect(x, y, largeurPave, 17, 2, 2, 'F');
    doc.setTextColor(...p.texte);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text(String(p.nombre), x + largeurPave / 2, y + 9, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(nettoyer(p.libelle.toUpperCase()), x + largeurPave / 2, y + 14, { align: 'center' });
  });
  y += 17 + 8;

  // --- Objectifs pédagogiques ---
  y = dessinerTitreSection(doc, 'Objectifs pédagogiques', y);
  autoTable(doc, {
    startY: y,
    margin: { left: MARGE, right: MARGE },
    theme: 'plain',
    styles: { fontSize: 9.5, cellPadding: { top: 0.8, bottom: 0.8, left: 0, right: 0 }, textColor: COULEURS.texte },
    columnStyles: { 0: { cellWidth: 5, textColor: COULEURS.orange, fontStyle: 'bold' } },
    body: scenario.objectifs.map((o) => ['•', nettoyer(o)]),
  });
  y = finTableau(doc) + 6;

  // --- Critères d'évaluation ---
  y = dessinerTitreSection(doc, 'Critères d’évaluation', y);
  autoTable(doc, {
    startY: y,
    margin: { left: MARGE, right: MARGE, bottom: 16 },
    head: [['#', 'Critère', 'Niveau', 'Observation']],
    body: scenario.criteres.map((c, index) => {
      const e = evaluations.get(c.id);
      const libelle = c.delaiMinutes !== undefined ? `${c.libelle}\nDélai attendu : ${c.delaiMinutes} min` : c.libelle;
      return [
        String(index + 1),
        nettoyer(libelle),
        e?.niveau ? LIBELLES_NIVEAU_CRITERE[e.niveau] : 'Non évalué',
        nettoyer(commentaire(c.id)),
      ];
    }),
    theme: 'grid',
    headStyles: { fillColor: COULEURS.bleu, textColor: 255, fontStyle: 'bold', fontSize: 9 },
    styles: {
      fontSize: 8.8,
      cellPadding: 2,
      lineColor: COULEURS.trait,
      lineWidth: 0.15,
      textColor: COULEURS.texte,
      valign: 'middle',
    },
    columnStyles: {
      0: { cellWidth: 8, halign: 'center', textColor: COULEURS.gris },
      1: { cellWidth: 72 },
      2: { cellWidth: 24, halign: 'center', fontStyle: 'bold' },
    },
    didParseCell: (donnees) => {
      if (donnees.section !== 'body' || donnees.column.index !== 2) return;
      const critere = scenario.criteres[donnees.row.index];
      const niveau = critere ? evaluations.get(critere.id)?.niveau : null;
      if (niveau) {
        donnees.cell.styles.fillColor = COULEUR_NIVEAU[niveau];
        donnees.cell.styles.textColor = niveau === 'partiel' ? COULEURS.texte : [255, 255, 255];
      } else {
        donnees.cell.styles.textColor = COULEURS.gris;
        donnees.cell.styles.fontStyle = 'normal';
      }
    },
  });
  y = finTableau(doc) + 8;

  // --- Synthèse ---
  y = dessinerTitreSection(doc, 'Synthèse', y);
  autoTable(doc, {
    startY: y,
    margin: { left: MARGE, right: MARGE, bottom: 16 },
    theme: 'grid',
    head: [['Points forts', 'Axes de progression']],
    body: [[nettoyer(commentaire(SYNTHESE_POINTS_FORTS) || '—'), nettoyer(commentaire(SYNTHESE_AXES) || '—')]],
    headStyles: { fillColor: COULEURS.grisClair, textColor: COULEURS.bleu, fontStyle: 'bold', fontSize: 9.5 },
    styles: {
      fontSize: 9.5,
      cellPadding: 3,
      lineColor: COULEURS.trait,
      lineWidth: 0.15,
      textColor: COULEURS.texte,
      valign: 'top',
    },
    bodyStyles: { minCellHeight: 22 },
    columnStyles: { 0: { cellWidth: largeurUtile / 2 }, 1: { cellWidth: largeurUtile / 2 } },
  });
  y = finTableau(doc) + 10;

  // --- Visas ---
  const hauteurPage = doc.internal.pageSize.getHeight();
  if (y > hauteurPage - 45) {
    doc.addPage();
    y = MARGE + 4;
  }
  const largeurVisa = (largeurUtile - 8) / 2;
  ['Visa de l’animateur', 'Visa du stagiaire'].forEach((titre, i) => {
    const x = MARGE + i * (largeurVisa + 8);
    doc.setDrawColor(...COULEURS.trait);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, y, largeurVisa, 26, 1.5, 1.5, 'S');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...COULEURS.gris);
    doc.text(nettoyer(titre), x + 3, y + 5.5);
  });

  dessinerPiedsDePage(doc, `Débriefing · Exercice ${code}`);
  doc.save(`debriefing-${code}.pdf`);
}
