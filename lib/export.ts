import { formaterDuree, tempsEcoule, trouverDebut } from './deroule';
import type { Scenario } from './scenario';
import { LIBELLES_NIVEAU_CRITERE, lireEvaluations, SYNTHESE_AXES, SYNTHESE_POINTS_FORTS } from './debriefing';
import { decrireParticipant, libelleType } from './types';
import type { Evenement, Participant } from './types';

/** Télécharge le journal de l'exercice en fichier texte, pour le débriefing. */
export function exporterJournal(code: string, evenements: Evenement[], participants: Participant[]) {
  const trouver = (id: string | null) => participants.find((p) => p.id === id);
  const debut = trouverDebut(evenements);
  const heureDebut = debut ? new Date(debut.cree_le).getTime() : null;

  const lignes = [
    `Journal d'exercice — session ${code}`,
    `Exporté le ${new Date().toLocaleString('fr-FR')}`,
    '',
    'Participants :',
    ...participants.map((p) => `  - ${decrireParticipant(p)}`),
    '',
    'Déroulé :',
    // Les évaluations du débriefing ne font pas partie de la main courante
    ...evenements
      .filter((ev) => ev.type !== 'evaluation')
      .map((ev) => {
        const instant = new Date(ev.cree_le).getTime();
        const heure = new Date(ev.cree_le).toLocaleTimeString('fr-FR');
        // T+ par rapport au démarrage de l'exercice (« avant » pour les messages envoyés avant)
        const tPlus =
          heureDebut === null
            ? ''
            : instant < heureDebut
              ? 'avant   | '
              : `T+${formaterDuree(instant - heureDebut)} | `;
        const auteur = ev.contenu.emetteur_nom
          ? `${ev.contenu.emetteur_nom} (joué par l’animateur)`
          : decrireParticipant(trouver(ev.auteur_id));
        const destinataire =
          ev.contenu.destinataire_nom ??
          (ev.contenu.destinataire_id ? decrireParticipant(trouver(ev.contenu.destinataire_id)) : 'Tous');
        return `${heure} | ${tPlus}${auteur} > ${destinataire} | ${libelleType(ev.type)} | ${ev.contenu.texte}`;
      }),
  ];

  telecharger(lignes, `journal-exercice-${code}.txt`);
}

/** Télécharge le bilan du débriefing : critères évalués, synthèse et durée de l'exercice. */
export function exporterDebriefing(
  code: string,
  scenario: Scenario,
  evenements: Evenement[],
  participants: Participant[],
  brouillons: Record<string, string> = {},
) {
  const evaluations = lireEvaluations(evenements);
  // Un texte en cours de saisie est plus récent que ce qui est enregistré
  const commentaire = (id: string) => (brouillons[id] ?? evaluations.get(id)?.commentaire ?? '').trim();
  const stagiaires = participants.filter((p) => p.role === 'stagiaire');
  const duree = tempsEcoule(evenements, Date.now());

  const compter = (niveau: string) => scenario.criteres.filter((c) => evaluations.get(c.id)?.niveau === niveau).length;

  const lignes = [
    `Débriefing — ${scenario.titre}`,
    `Exercice ${code}, exporté le ${new Date().toLocaleString('fr-FR')}`,
    `Stagiaire(s) : ${stagiaires.map((s) => decrireParticipant(s)).join(', ') || 'aucun'}`,
    `Durée de l’exercice : ${duree === null ? 'non démarré' : formaterDuree(duree)}`,
    '',
    `Bilan : ${compter('acquis')} acquis, ${compter('partiel')} partiels, ${compter('non_acquis')} non acquis, ` +
      `${scenario.criteres.length - compter('acquis') - compter('partiel') - compter('non_acquis')} non évalués.`,
    '',
    'Critères :',
    ...scenario.criteres.flatMap((c) => {
      const e = evaluations.get(c.id);
      const niveau = e?.niveau ? LIBELLES_NIVEAU_CRITERE[e.niveau] : 'Non évalué';
      const ligne = `  [${niveau}] ${c.libelle}${c.delaiMinutes ? ` (délai attendu : ${c.delaiMinutes} min)` : ''}`;
      return commentaire(c.id) ? [ligne, `      → ${commentaire(c.id)}`] : [ligne];
    }),
    '',
    'Points forts :',
    `  ${commentaire(SYNTHESE_POINTS_FORTS) || '—'}`,
    '',
    'Axes de progression :',
    `  ${commentaire(SYNTHESE_AXES) || '—'}`,
  ];

  telecharger(lignes, `debriefing-${code}.txt`);
}

function telecharger(lignes: string[], nomFichier: string) {
  const blob = new Blob([lignes.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = nomFichier;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  URL.revokeObjectURL(url);
}