'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import '../planning.css';
import './admin.css';

// Espace responsables du planning.
// Le menu et la connexion sont maintenant communs à tout le logiciel :
// ici, on vérifie seulement que la personne connectée a accès au planning.
export default function AdminLayout({ children }) {
  // chargement | refuse | ok
  const [etat, setEtat] = useState('chargement');

  async function verifier(session) {
    if (!session) {
      // Pas connecté : direction la page de connexion commune
      window.location.href = '/login';
      return;
    }
    const { data: acces, error } = await supabase.rpc('planning_est_responsable');
    setEtat(error || acces !== true ? 'refuse' : 'ok');
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => verifier(data.session));

    const { data: ecoute } = supabase.auth.onAuthStateChange((_evenement, session) => {
      // petit délai conseillé par Supabase pour éviter un blocage
      setTimeout(() => verifier(session), 0);
    });

    return () => ecoute.subscription.unsubscribe();
  }, []);

  let contenu;

  if (etat === 'chargement') {
    contenu = <div className="admin-centre">Chargement…</div>;
  } else if (etat === 'refuse') {
    contenu = (
      <div className="admin-centre">
        <div className="carte-connexion">
          <h1>Accès refusé</h1>
          <p>
            Ce compte n'a pas accès au planning. Un administrateur peut cocher « Accès au planning »
            dans l'écran Utilisateurs.
          </p>
          <a className="bouton" href="/" style={{ textAlign: 'center' }}>
            Retour au portail
          </a>
        </div>
      </div>
    );
  } else {
    contenu = <main className="admin-contenu">{children}</main>;
  }

  return <div className="planning-zone">{contenu}</div>;
}
