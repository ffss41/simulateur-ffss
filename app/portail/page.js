import { redirect } from 'next/navigation';

// Le portail est maintenant la page d'accueil du logiciel
export default function AncienPortail() {
  redirect('/');
}
