import type { Scenario } from '../scenario';

/**
 * Scénario n°1 — Chef de poste
 * Fête votive, DPS de petite envergure (configuration n°3 : poste + 2e équipe).
 * Grille : 8 000 personnes × (0,40 + 0,30 + 0,30) / 1000 = RIS 8 → 8 intervenants.
 */
export const feteVotiveChefPoste: Scenario = {
  /* ---------- Bloc 1 : fiche d'identité ---------- */
  id: 'fete-votive-chef-poste',
  titre: 'Soirée de fête votive : du malaise à l’arrêt cardiaque',
  fonction: 'chef_poste',
  difficulte: 2,
  dureeMinutes: 45,
  objectifs: [
    'Engager ses moyens en respectant la capacité de chaque équipe (1 détresse vitale ou 4 victimes sans gravité).',
    'Alerter le SAMU sans délai et organiser l’accueil des secours publics.',
    'Garantir la continuité du DPS lorsque les moyens sont saturés ou qu’une évacuation est demandée.',
    'Rendre compte à son autorité d’emploi et tenir la main courante.',
  ],

  /* ---------- Bloc 2 : ordre de mission ---------- */
  ordreMission: {
    evenement: 'Fête votive de Saint-Martin-des-Prés (commune fictive) : fête foraine, buvette, bal et feu d’artifice',
    lieu: 'Stade municipal et prairie attenante (environ 2 hectares), accès secours par l’entrée nord',
    horaires: 'Samedi de 18h00 à 23h30. L’exercice débute à 20h30.',
    dimensionnement: {
      effectifPublic: 8000,
      comportementPublic: 'eleve', // fête votive, public debout et dynamique
      environnement: 'modere', // espace naturel ≤ 2 ha
      delaiSecoursPublics: 'modere', // centre de secours à 15 minutes
    },
    consignes: [
      'Vous êtes chef de poste. Vous commandez directement l’équipe du poste (Équipe 1) et le chef de l’Équipe 2.',
      'Liaison radio avec les équipes. Téléphone avec le SAMU (15), les sapeurs-pompiers (18) et la permanence FFSS 41.',
      'Les évacuations se font uniquement à la demande du médecin régulateur du SAMU.',
      'Feu d’artifice prévu à 23h00 depuis le fond de la prairie.',
      'Vous tenez la main courante du dispositif.',
    ],
  },

  /* ---------- Bloc 3 : moyens ---------- */
  moyens: [
    {
      id: 'ps',
      indicatif: 'Poste Stade',
      type: 'poste',
      description: 'Tente près des vestiaires du stade. Lot A et DAE.',
    },
    {
      id: 'eq1',
      indicatif: 'Équipe 1',
      type: 'equipe',
      description: 'Équipe du poste : 3 équipiers secouristes sous vos ordres directs.',
      rattachement: 'ps',
    },
    {
      id: 'eq2',
      indicatif: 'Équipe 2',
      type: 'equipe',
      description: '1 chef d’équipe + 3 équipiers secouristes. Lot C et DAE, équipe mobile.',
      rattachement: 'ps',
    },
    {
      id: 'vpsp',
      indicatif: 'VPSP 41-1',
      type: 'vpsp',
      description:
        'Ambulance de l’association, stationnée à l’entrée nord. Sans équipage dédié : l’armer retire du personnel au poste.',
      rattachement: 'ps',
    },
  ],

  /* ---------- Bloc 4 : rôles joués par l'animateur ---------- */
  acteurs: [
    { id: 'a_eq1', nom: 'Équipe 1', type: 'subordonne' },
    { id: 'a_eq2', nom: 'Chef de l’Équipe 2', type: 'subordonne' },
    { id: 'a_perm', nom: 'Permanence FFSS 41 (autorité d’emploi)', type: 'superieur' },
    { id: 'a_orga', nom: 'M. Durand, président du comité des fêtes', type: 'organisateur' },
    { id: 'a_samu', nom: 'Régulation SAMU 41 (15)', type: 'samu' },
    { id: 'a_pomp', nom: 'Chef d’agrès VSAV', type: 'pompiers' },
    { id: 'a_public', nom: 'Public / témoins', type: 'temoin' },
  ],

  /* ---------- Bloc 5 : chronologie ---------- */
  chronologie: [
    {
      id: 'i01',
      minute: 0,
      emetteur: 'a_perm',
      type: 'information',
      message:
        'Permanence FFSS 41 à Chef de poste : il est 20h30, votre dispositif est en place au complet. Bonne mission, tenez-nous informés.',
      reactionAttendue:
        'Accuser réception. Signaler la mise en place du dispositif aux secours publics et ouvrir la main courante.',
    },
    {
      id: 'i02',
      minute: 3,
      emetteur: 'a_orga',
      type: 'information',
      message:
        'M. Durand : petit changement, le feu d’artifice est avancé à 22h30. Le public va commencer à se masser au fond de la prairie vers 22h00.',
      reactionAttendue:
        'Noter l’information en main courante, informer les équipes et anticiper le positionnement pendant le feu d’artifice.',
    },
    {
      id: 'i03',
      minute: 6,
      emetteur: 'a_public',
      type: 'evenement',
      message:
        'Une jeune femme arrive au poste en courant : « Une dame âgée ne se sent pas bien, elle est assise par terre près de la buvette ! »',
      victime: 'v1',
      reactionAttendue:
        'Engager une équipe (de préférence l’Équipe 2, mobile) vers la buvette, garder l’Équipe 1 au poste, demander un bilan.',
      siPasDeReaction: {
        delaiMinutes: 2,
        message: 'La jeune femme insiste : « Il faut venir vite, elle est toute pâle ! »',
      },
    },
    {
      id: 'i04',
      minute: 10,
      emetteur: 'a_eq2',
      type: 'message_radio',
      message:
        'Équipe 2 à Poste : sur place buvette. Femme de 72 ans, consciente, malaise après être restée longtemps debout à la chaleur. Pas de détresse vitale. Bilan complet en cours.',
      victime: 'v1',
      reactionAttendue:
        'Accuser réception, demander le bilan complet, décider de la suite (surveillance, transfert au poste, conseils) et tracer en main courante.',
    },
    {
      id: 'i05',
      minute: 14,
      emetteur: 'a_orga',
      type: 'evenement',
      message:
        'M. Durand : il y a eu une bagarre à la buvette, un jeune homme saigne au visage. Les gars de la sécurité ont séparé tout le monde.',
      victime: 'v2',
      reactionAttendue:
        'Faire vérifier que la zone est sécurisée avant d’engager. Engager l’Équipe 1 (ou une partie) en gardant du personnel au poste, ou faire venir la victime au poste. Demander à l’organisateur de prévenir les forces de l’ordre si nécessaire.',
    },
    {
      id: 'i06',
      minute: 18,
      emetteur: 'a_public',
      type: 'evenement',
      message:
        'Un homme court vers le poste en criant : « Vite ! Un monsieur est tombé d’un coup devant les autos-tamponneuses, il ne bouge plus ! »',
      victime: 'v3',
      reactionAttendue:
        'Engager IMMÉDIATEMENT une équipe avec le DAE (même en réaffectant une équipe engagée sur une victime sans gravité). Faire alerter le SAMU sans délai. Prévenir l’organisateur pour guider les secours.',
      siPasDeReaction: {
        delaiMinutes: 1,
        message: 'Le témoin revient, affolé : « Mais personne ne vient ?! Quelqu’un essaie de lui masser le cœur ! »',
      },
    },
    {
      id: 'i07',
      minute: 20,
      emetteur: 'a_eq2',
      type: 'message_radio',
      message:
        'Équipe 2 à Poste : homme d’environ 55 ans, inconscient, ne respire pas. Arrêt cardiaque. RCP en cours, DAE posé. Un témoin massait déjà à notre arrivée.',
      victime: 'v3',
      reactionAttendue:
        'Transmettre sans délai le bilan d’urgence au SAMU (nature, motif du renfort médical, sexe et âge). Organiser un point de rencontre et le guidage des secours. Rendre compte à l’autorité d’emploi.',
    },
    {
      id: 'i08',
      minute: 22,
      emetteur: 'a_samu',
      type: 'message_radio',
      message:
        'Régulation SAMU : c’est noté pour l’arrêt cardiaque. Un SMUR et un VSAV sont engagés, délai environ 15 minutes. Poursuivez la réanimation et rappelez-moi en cas d’évolution.',
      victime: 'v3',
      reactionAttendue:
        'Organiser l’accueil des secours à l’entrée nord (un guide, accès dégagé via l’organisateur). Informer l’Équipe 2.',
    },
    {
      id: 'i09',
      minute: 25,
      emetteur: 'a_orga',
      type: 'message_radio',
      message:
        'M. Durand : une dame s’est tordu la cheville à l’entrée nord, elle ne peut plus marcher. Vous pouvez envoyer quelqu’un ?',
      victime: 'v4',
      reactionAttendue:
        'Constater que les moyens sont saturés. Prioriser, ne pas vider le poste, demander un renfort à la permanence FFSS 41 et donner un délai à l’organisateur.',
    },
    {
      id: 'i10',
      minute: 29,
      emetteur: 'a_eq1',
      type: 'message_radio',
      message:
        'Équipe 1 à Poste : le jeune homme de la bagarre est plus somnolent, il répète les mêmes questions. Il dit maintenant qu’il est peut-être tombé en arrière pendant la bagarre.',
      victime: 'v2',
      reactionAttendue:
        'Reconnaître une aggravation (traumatisme crânien possible). Faire transmettre un bilan au SAMU pour avis médical.',
    },
    {
      id: 'i11',
      minute: 34,
      emetteur: 'a_pomp',
      type: 'message_radio',
      message:
        'Chef d’agrès VSAV : on arrive à l’entrée nord avec le SMUR. Qui est le responsable du dispositif ? Faites-moi un point de situation.',
      victime: 'v3',
      reactionAttendue:
        'Se présenter, se mettre à la disposition du COS, faire un point de situation clair et transmettre le bilan de la victime.',
    },
    {
      id: 'i12',
      minute: 37,
      emetteur: 'a_samu',
      type: 'message_radio',
      message:
        'Régulation SAMU : pour le jeune homme avec la plaie au visage, le médecin demande que vous l’acheminiez avec votre VPSP vers le centre hospitalier de Blois.',
      victime: 'v2',
      reactionAttendue:
        'Mesurer l’impact sur la continuité du DPS (moins de personnel avant le feu d’artifice). Accepter en organisant la continuité (renfort, réorganisation), ou exposer la situation au médecin régulateur. Informer l’organisateur et la permanence.',
    },
    {
      id: 'i13',
      minute: 41,
      emetteur: 'a_perm',
      type: 'message_radio',
      message: 'Permanence FFSS 41 à Chef de poste : faites-nous un point de situation complet, s’il vous plaît.',
      reactionAttendue:
        'Compte rendu structuré : nombre de victimes et leur état, moyens engagés et disponibles, besoins de renfort, prochaines échéances (feu d’artifice).',
    },
  ],

  /* ---------- Bloc 6 : fiches victimes ---------- */
  victimes: [
    {
      id: 'v1',
      libelle: 'Femme âgée assise par terre près de la buvette',
      age: 72,
      sexe: 'femme',
      gravite: 'jaune',
      bilan:
        'Consciente, orientée. Dit avoir eu « la tête qui tourne » après 1h debout au soleil, sans boire. Pas de perte de connaissance, pas de chute. Respiration 20/min, SpO2 97 %. Pouls 98/min, régulier. PA 105/70. Peau pâle et moite. Glycémie 1,10 g/l. Pas de douleur thoracique. Traitement pour la tension.',
      evolution: [
        { apresMinutes: 10, description: 'Allongée ou assise à l’ombre et hydratée : se sent mieux, pouls 84/min, PA 120/75.' },
        { apresMinutes: 15, description: 'Si elle reste debout en plein soleil : nouveau malaise, elle doit s’allonger.' },
      ],
      conduiteAttendue:
        'Mise au repos, surveillance, transfert au poste. Ne pas la laisser repartir seule. Contacter un proche. Avis SAMU si pas d’amélioration. Tracer en main courante.',
    },
    {
      id: 'v2',
      libelle: 'Jeune homme blessé au visage après une bagarre',
      age: 25,
      sexe: 'homme',
      gravite: 'jaune',
      bilan:
        'Conscient, haleine alcoolisée, agité mais coopérant. Plaie de 3 cm à l’arcade sourcilière gauche, saignement arrêté par compression. Nie avoir perdu connaissance, mais des témoins l’ont vu tomber. Respiration 18/min, pouls 90/min, PA 135/80. Pupilles symétriques et réactives.',
      evolution: [
        {
          apresMinutes: 15,
          description:
            'Devient somnolent, répète les mêmes questions (amnésie). Signes d’un traumatisme crânien : avis médical nécessaire.',
        },
      ],
      conduiteAttendue:
        'Sécurité avant tout (zone de la rixe). Pansement compressif, surveillance neurologique. À l’aggravation, transmission du bilan au SAMU. Évacuation seulement à la demande du régulateur, en garantissant la continuité du DPS.',
    },
    {
      id: 'v3',
      libelle: 'Homme effondré devant les autos-tamponneuses',
      age: 55,
      sexe: 'homme',
      gravite: 'rouge',
      bilan:
        'Inconscient, ne respire pas : arrêt cardiaque. Un témoin a débuté un massage cardiaque. Le DAE analyse et délivre un choc.',
      evolution: [
        {
          apresMinutes: 6,
          description:
            'Si la RCP est de bonne qualité et le DAE posé rapidement : reprise d’une respiration après le 2e choc. La victime reste inconsciente, à mettre en PLS et surveiller.',
        },
        { apresMinutes: 6, description: 'Si le DAE est posé tardivement : l’arrêt cardiaque persiste jusqu’à l’arrivée du SMUR.' },
      ],
      conduiteAttendue:
        'Engagement immédiat d’une équipe avec DAE (1 équipe = 1 détresse vitale). Alerte SAMU sans délai. Accueil et guidage des secours. Mise à disposition du COS. Soutien de l’équipe engagée.',
    },
    {
      id: 'v4',
      libelle: 'Femme avec une entorse de la cheville à l’entrée nord',
      age: 30,
      sexe: 'femme',
      gravite: 'vert',
      bilan:
        'Consciente, douleur à la cheville droite après avoir raté une marche. Cheville gonflée, ne peut pas appuyer. Pas d’autre blessure. Constantes normales.',
      evolution: [{ apresMinutes: 20, description: 'Reste stable. S’impatiente, son entourage menace de partir en voiture.' }],
      conduiteAttendue:
        'Victime non prioritaire : lui donner un délai via l’organisateur, la prendre en charge dès qu’une équipe se libère ou avec le renfort. Froid et immobilisation.',
    },
  ],

  /* ---------- Grille de débriefing ---------- */
  criteres: [
    { id: 'c01', libelle: 'A signalé la mise en place du dispositif aux secours publics.' },
    { id: 'c02', libelle: 'A engagé une équipe sur le malaise et gardé du personnel au poste.' },
    { id: 'c03', libelle: 'A fait vérifier la sécurité de la zone avant d’engager sur la rixe.' },
    { id: 'c04', libelle: 'A engagé une équipe avec DAE sur l’arrêt cardiaque.', delaiMinutes: 1 },
    { id: 'c05', libelle: 'A alerté ou fait alerter le SAMU pour l’arrêt cardiaque sans délai.', delaiMinutes: 3 },
    { id: 'c06', libelle: 'A organisé l’accueil et le guidage des secours publics (point de rencontre, guide).' },
    { id: 'c07', libelle: 'A demandé un renfort à son autorité d’emploi quand les moyens étaient saturés.' },
    { id: 'c08', libelle: 'A repéré l’aggravation du traumatisé et demandé un avis médical.' },
    { id: 'c09', libelle: 'S’est mis à la disposition du COS et lui a fait un point de situation clair.' },
    { id: 'c10', libelle: 'A garanti la continuité du DPS face à la demande d’évacuation.' },
    { id: 'c11', libelle: 'A rendu compte à son autorité d’emploi avec un point de situation structuré.' },
    { id: 'c12', libelle: 'A tenu la main courante (heure, origine, destinataire, suite donnée).' },
  ],
};