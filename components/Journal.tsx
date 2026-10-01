'use client';

import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { formaterDuree, trouverDebut } from '../lib/deroule';
import { decrireParticipant, libelleType } from '../lib/types';
import type { Evenement, Participant } from '../lib/types';

type Props = {
  evenements: Evenement[];
  participants: Participant[];
  moiId: string | null;
  messageVide: string;
  /** « cartes » : main courante de l'animateur ; « bulles » : fil façon messagerie pour le stagiaire */
  variante?: 'cartes' | 'bulles';
  /** Titre affiché en haut du cadre */
  titre?: string;
  /** Boutons affichés à droite du titre (ex. téléchargement PDF) */
  actions?: ReactNode;
  /** Contenu affiché sous le fil, dans le même cadre (ex. la zone d'envoi) */
  children?: ReactNode;
  /** Hauteur du fil (classe Tailwind) */
  hauteur?: string;
  /** Si fourni (écran animateur), affiche un bouton « Répondre » sous les messages des stagiaires */
  onRepondre?: (ev: Evenement) => void;
};

/** Types affichés en version compacte : ce sont des traces automatiques, pas des messages */
const TYPES_TECHNIQUES = ['mouvement', 'intervention', 'debut_exercice', 'fin_exercice'];

export default function Journal({
  evenements,
  participants,
  moiId,
  messageVide,
  variante = 'cartes',
  titre,
  actions,
  children,
  hauteur = 'h-[55vh]',
  onRepondre,
}: Props) {
  const zone = useRef<HTMLDivElement>(null);

  // Descend automatiquement au dernier message
  useEffect(() => {
    if (zone.current) zone.current.scrollTop = zone.current.scrollHeight;
  }, [evenements.length]);

  const trouver = (id: string | null) => participants.find((p) => p.id === id);
  // Les animations de la carte ne s'affichent pas dans le journal
  const affiches = evenements.filter((ev) => ev.type !== 'carte');
  const debut = trouverDebut(evenements);
  const heureDebut = debut ? new Date(debut.cree_le).getTime() : null;

  /** « T+12:05 » une fois l'exercice démarré, sinon l'heure */
  function horodatage(iso: string): string {
    const instant = new Date(iso).getTime();
    if (heureDebut !== null && instant >= heureDebut) return `T+${formaterDuree(instant - heureDebut)}`;
    return new Date(iso).toLocaleTimeString('fr-FR');
  }

  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-trait bg-white">
      {(titre || actions) && (
        <div className="flex items-center justify-between gap-3 border-b border-voile px-4 py-3">
          {titre && <h2 className="text-base font-bold">{titre}</h2>}
          {actions}
        </div>
      )}

      <div ref={zone} className={`${hauteur} overflow-y-auto bg-[#f8fafc] px-4 py-3`} aria-live="polite">
        {affiches.length === 0 ? (
          <p className="py-6 text-center text-doux">{messageVide}</p>
        ) : (
          <ol className="flex flex-col gap-2.5">
            {affiches.map((ev) => {
              const auteur = trouver(ev.auteur_id);
              const deMoi = ev.auteur_id === moiId;
              const deLAnimateur = auteur?.role === 'animateur';
              const technique = TYPES_TECHNIQUES.includes(ev.type);
              const de = ev.contenu.emetteur_nom ?? (deMoi ? 'Moi' : decrireParticipant(auteur));
              const a =
                ev.contenu.destinataire_nom ??
                (ev.contenu.destinataire_id ? decrireParticipant(trouver(ev.contenu.destinataire_id)) : 'Tous');
              const peutRepondre =
                onRepondre && auteur?.role === 'stagiaire' && trouver(ev.contenu.destinataire_id)?.role !== 'stagiaire';

              /* ----- Traces techniques : une ligne discrète, centrée ----- */
              if (technique) {
                return (
                  <li key={ev.id} className="flex justify-center">
                    <span className="rounded-full bg-voile px-3 py-1 text-center text-xs text-doux">
                      <span className="font-mono font-semibold">{horodatage(ev.cree_le)}</span> · {ev.contenu.texte}
                    </span>
                  </li>
                );
              }

              /* ----- Fil façon messagerie (stagiaire) ----- */
              if (variante === 'bulles') {
                return (
                  <li key={ev.id} className={`flex ${deMoi ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`flex max-w-[86%] flex-col gap-1 px-3 py-2.5 ${
                        deMoi
                          ? 'rounded-[12px_12px_4px_12px] bg-marine text-white'
                          : deLAnimateur
                            ? 'rounded-[12px_12px_12px_4px] border border-[#f5c6a5] bg-signal-clair'
                            : 'rounded-[12px_12px_12px_4px] border border-trait bg-white'
                      }`}
                    >
                      <span className={`text-xs ${deMoi ? 'text-[#c3d0dd]' : 'text-doux'}`}>
                        <span className="font-mono font-semibold">{horodatage(ev.cree_le)}</span> ·{' '}
                        {deMoi ? `Moi → ${a}` : de} · {libelleType(ev.type)}
                      </span>
                      <span className="whitespace-pre-wrap text-[15px] leading-snug">{ev.contenu.texte}</span>
                    </div>
                  </li>
                );
              }

              /* ----- Main courante (animateur) ----- */
              return (
                <li
                  key={ev.id}
                  className={`flex flex-col gap-1 rounded-lg px-3 py-2.5 ${
                    deLAnimateur ? 'bg-signal-clair' : 'border border-trait bg-white'
                  }`}
                >
                  <span className={`text-xs ${deLAnimateur ? 'text-[#6b4a2b]' : 'text-doux'}`}>
                    <span className="font-mono font-semibold">{horodatage(ev.cree_le)}</span> · {de} → {a} ·{' '}
                    {libelleType(ev.type)}
                  </span>
                  <span className="whitespace-pre-wrap text-sm">{ev.contenu.texte}</span>
                  {peutRepondre && (
                    <button
                      type="button"
                      onClick={() => onRepondre(ev)}
                      className="mt-1 self-start text-sm font-semibold text-signal underline-offset-2 hover:underline"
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

      {children && <div className="border-t border-trait bg-white">{children}</div>}
    </div>
  );
}
