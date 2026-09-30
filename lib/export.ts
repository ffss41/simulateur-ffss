import { formaterDuree, trouverDebut } from './deroule';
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
    ...evenements.map((ev) => {
      const instant = new Date(ev.cree_le).getTime();
      const heure = new Date(ev.cree_le).toLocaleTimeString('fr-FR');
      // T+ par rapport au démarrage de l'exercice (« avant » pour les messages envoyés avant)
      const tPlus =
        heureDebut === null ? '' : instant < heureDebut ? 'avant   | ' : `T+${formaterDuree(instant - heureDebut)} | `;
      const auteur = ev.contenu.emetteur_nom
        ? `${ev.contenu.emetteur_nom} (joué par l’animateur)`
        : decrireParticipant(trouver(ev.auteur_id));
      const destinataire =
        ev.contenu.destinataire_nom ??
        (ev.contenu.destinataire_id ? decrireParticipant(trouver(ev.contenu.destinataire_id)) : 'Tous');
      return `${heure} | ${tPlus}${auteur} > ${destinataire} | ${libelleType(ev.type)} | ${ev.contenu.texte}`;
    }),
  ];

  const blob = new Blob([lignes.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = `journal-exercice-${code}.txt`;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  URL.revokeObjectURL(url);
}