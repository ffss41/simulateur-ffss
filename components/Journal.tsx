'use client';

import { useEffect, useRef } from 'react';
import { decrireParticipant, libelleType } from '../lib/types';
import type { Evenement, Participant } from '../lib/types';

type Props = {
  evenements: Evenement[];
  participants: Participant[];
  moiId: string | null;
  messageVide: string;
  /** Si fourni (écran animateur), affiche un bouton « Répondre » sous les messages des stagiaires */
  onRepondre?: (ev: Evenement) => void;
};

export default function Journal({ evenements, participants, moiId, messageVide, onRepondre }: Props) {
  const zone = useRef<HTMLDivElement>(null);

  // Descend automatiquement au dernier message
  useEffect(() => {
    if (zone.current) zone.current.scrollTop = zone.current.scrollHeight;
  }, [evenements.length]);

  const trouver = (id: string | null) => participants.find((p) => p.id === id);
  // Les animations de la carte ne s'affichent pas dans le journal
  const affiches = evenements.filter((ev) => ev.type !== 'carte');

  return (
    <div ref={zone} className="h-[55vh] overflow-y-auto rounded-lg border border-[#c9d2dc] bg-white" aria-live="polite">
      {affiches.length === 0 ? (
        <p className="p-6 text-[#5b6b7c]">{messageVide}</p>
      ) : (
        <ol className="divide-y divide-[#e3e8ee]">
          {affiches.map((ev) => {
            const auteur = trouver(ev.auteur_id);
            const deMoi = ev.auteur_id === moiId;
            const deLAnimateur = auteur?.role === 'animateur';
            const destinataire =
              ev.contenu.destinataire_nom ??
              (ev.contenu.destinataire_id ? decrireParticipant(trouver(ev.contenu.destinataire_id)) : 'Tous');

            return (
              <li
                key={ev.id}
                className={`border-l-4 px-4 py-3 ${
                  deLAnimateur ? 'border-[#d9480f] bg-[#fff4ec]' : 'border-[#1d3a5f]'
                } ${deMoi ? 'bg-[#f1f5f9]' : ''}`}
              >
                <div className="flex flex-wrap items-baseline gap-x-3 text-sm text-[#5b6b7c]">
                  <time className="font-semibold tabular-nums text-[#1b2733]">
                    {new Date(ev.cree_le).toLocaleTimeString('fr-FR')}
                  </time>
                  <span>
                    {ev.contenu.emetteur_nom ?? (deMoi ? 'Moi' : decrireParticipant(auteur))} à {destinataire}
                  </span>
                  <span className="rounded bg-[#e3e8ee] px-2 py-0.5 text-xs text-[#1b2733]">
                    {libelleType(ev.type)}
                  </span>
                </div>
                <p className="mt-1 whitespace-pre-wrap text-[#1b2733]">{ev.contenu.texte}</p>
                {/* Pas de bouton « Répondre » si le message s'adresse à un autre stagiaire : c'est lui qui répond */}
                {onRepondre &&
                  auteur?.role === 'stagiaire' &&
                  trouver(ev.contenu.destinataire_id)?.role !== 'stagiaire' && (
                    <button
                      type="button"
                      onClick={() => onRepondre(ev)}
                      className="mt-2 rounded-md border border-[#d9480f] px-3 py-1 text-sm font-semibold text-[#d9480f]"
                    >
                      Répondre{ev.contenu.destinataire_nom ? ` en tant que ${ev.contenu.destinataire_nom}` : ''}
                    </button>
                  )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
