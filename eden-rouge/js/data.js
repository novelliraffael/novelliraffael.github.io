/* =========================================================
   EDEN ROUGE COIFFURE : données du site
   Tout ce qui change est ici : coordonnées, horaires, carte et
   tarifs, équipe, photos, avis, questions fréquentes.
   Les sections, le simulateur de longueur, la prise de rendez-vous
   et l'indicateur « Ouvert / Fermé » lisent tous ce même fichier.
   Règle : un champ laissé vide ("") masque le bouton ou la ligne
   correspondante. Aucun lien mort.
   TODO (V2) : remplacer ces constantes par un appel API
   (ex. fetch('/api/salon')) quand un back-office existera.
   ========================================================= */

const SALON = {
  nom: "Eden Rouge",
  metier: "Salon de coiffure",
  adresse: "151 bis rue Houdan",
  codePostal: "92330",
  ville: "Sceaux",
  // Source : fiche Google, Planity et page L'Oréal Professionnel du salon (identiques).
  telephone: "01 55 52 28 27",
  // TODO: e-mail à demander au salon. Vide = bouton « Écrire » masqué.
  email: "",
  // TODO: aucun compte Instagram ni Facebook trouvé. Vide = boutons masqués.
  instagram: "",
  facebook: "",
  // Page de réservation en ligne du salon. Vide = la confirmation renvoie vers le téléphone.
  planity: "https://www.planity.com/eden-rouge-sceaux-92330",
  // Création de la société en juillet 2005 (registre du commerce). TODO: à confirmer. 0 = mention masquée.
  depuis: 2005,
  // TODO: repère d'accès à valider avec le salon. Vide = ligne masquée.
  acces: "Entrée de plain-pied. Stationnement payant dans la rue.",
  itineraire: "https://www.google.com/maps/dir/?api=1&destination=Eden+Rouge+coiffure+151+bis+rue+Houdan+92330+Sceaux",
  carteEmbed: "https://www.google.com/maps?q=Eden+Rouge+coiffure+151+bis+rue+Houdan+92330+Sceaux&output=embed"
};

/* Horaires : index 0 = dimanche … 6 = samedi (comme Date.getDay()).
   `plages` : liste de [ouverture, fermeture] en heures décimales (9.5 = 9h30).
   Deux plages = pause de midi. Liste vide = fermé.
   Source : fiche Google et Planity (identiques, 29 nov. 2026). Le salon ne ferme pas à midi. */
const HORAIRES = [
  { jour: "Dimanche", plages: [] },
  { jour: "Lundi", plages: [[9.5, 19]] },
  { jour: "Mardi", plages: [[9.5, 19]] },
  { jour: "Mercredi", plages: [[9.5, 19]] },
  { jour: "Jeudi", plages: [[9.5, 19]] },
  { jour: "Vendredi", plages: [[9.5, 19]] },
  { jour: "Samedi", plages: [[9, 19]] }
];

/* Avis : vraies notes relevées le 29 novembre 2026.
   TODO: mettre à jour avant la mise en ligne. Une source avec note: 0 est masquée. */
const AVIS = {
  sources: [
    { nom: "Planity", note: 4.9, nombre: 4013, detail: "avis de clients ayant réservé", lien: "https://www.planity.com/eden-rouge-sceaux-92330" },
    { nom: "Google", note: 4.4, nombre: 281, detail: "avis", lien: "https://www.google.com/maps/search/?api=1&query=Eden+Rouge+coiffure+151B+Rue+Houdan+92330+Sceaux" }
  ],
  // Notes détaillées affichées sur Planity
  detail: [
    { label: "Accueil", note: 4.9 },
    { label: "Propreté", note: 4.9 },
    { label: "Cadre et ambiance", note: 4.9 },
    { label: "Qualité de la prestation", note: 4.9 }
  ],
  // Court extrait d'un vrai avis Google (novembre 2026). Vide = bloc masqué.
  extrait: "Je fréquente ce salon depuis de nombreuses années",
  extraitSource: "Extrait d'un avis Google, novembre 2026",
  // Résumé de ce que disent les clients (ce ne sont pas des citations).
  // Les mots qui reviennent le plus dans les avis Google : brushing, massage, mèches, café.
  resume: [
    { titre: "Le moment du shampooing", texte: "Le mot « massage » revient dans 17 avis Google : le passage au bac marque les esprits." },
    { titre: "Des habitués", texte: "Plusieurs clients disent venir depuis des années, souvent pour le même coiffeur." },
    { titre: "Les petites attentions", texte: "Le café offert est cité dans 11 avis Google. On prend soin de vous autant que de vos cheveux." }
  ]
};

/* =========================================================
   LA CARTE
   Vrais tarifs, relevés sur la page Planity du salon le 29 nov. 2026.
   prix : nombre (63) → « 63 € » · "" → « Sur devis ».
   des: true → « dès 68 € » (tarif « à partir de » sur Planity).
   duree : en minutes (sert aussi à proposer les créneaux).
   niveau : "equipe" ou "expert". Planity distingue deux tarifs selon le
            coiffeur (voir EQUIPE). Sans niveau = même prix pour tous.
   longueur : pour le simulateur « Quelle longueur ? » (court / milong / long).
   TODO: Planity n'affiche qu'une partie de la carte (couleur, mèches,
   balayage, lissage… sont dans « voir les autres prestations »).
   À compléter avec la carte du salon. Tarifs à revérifier avant mise en ligne.
   ========================================================= */
const CARTE = [
  { id: "court", categorie: "Femme · cheveux courts", intro: "Au-dessus de la base du cou.", items: [
    { nom: "Shampooing, coupe, brushing", niveau: "equipe", duree: 45, prix: 53 },
    { nom: "Shampooing, coupe, brushing", niveau: "expert", duree: 45, prix: 63 },
    { nom: "Shampooing, brushing", duree: 30, prix: 35 },
    { nom: "Forfait couleur + flash effet soleil", duree: 105, prix: "" }
  ] },
  { id: "milong", categorie: "Femme · cheveux mi-longs", intro: "Jusqu'aux épaules.", items: [
    { nom: "Shampooing, coupe, brushing", niveau: "equipe", duree: 45, prix: 58, des: true },
    { nom: "Shampooing, coupe, brushing", niveau: "expert", duree: 45, prix: 68, des: true },
    { nom: "Shampooing, brushing", duree: 45, prix: 39, des: true },
    { nom: "Forfait couleur + flash effet soleil", duree: 120, prix: "" }
  ] },
  { id: "long", categorie: "Femme · cheveux longs", intro: "Sous les épaules.", items: [
    { nom: "Shampooing, coupe, brushing", niveau: "equipe", duree: 45, prix: 61, des: true },
    { nom: "Shampooing, coupe, brushing", niveau: "expert", duree: 45, prix: 71, des: true },
    { nom: "Shampooing, brushing", duree: 45, prix: 43, des: true },
    { nom: "Forfait couleur + flash effet soleil", duree: 120, prix: "" }
  ] },
  { id: "homme", categorie: "Homme", intro: "Coupe, coiffage, et la couleur si vous voulez.", items: [
    { nom: "Shampooing, coupe, coiffage", niveau: "equipe", duree: 30, prix: 35 },
    { nom: "Shampooing, coupe, coiffage", niveau: "expert", duree: 30, prix: 40 },
    { nom: "Shampooing, coiffage", duree: 15, prix: 20, des: true },
    { nom: "Cover 5', coupe, coiffage", duree: 45, prix: 60, des: true },
    { nom: "Coloration, coupe, coiffage", duree: 90, prix: 87, des: true }
  ] },
  { id: "enfant", categorie: "Enfants et ados", intro: "De la première coupe au lycée.", items: [
    { nom: "Shampooing, coupe · fille ou garçon jusqu'à 12 ans", duree: 30, prix: 29 },
    { nom: "Shampooing, coupe · garçon de 13 à 19 ans", duree: 30, prix: 28 },
    { nom: "Shampooing, coupe, séchage · fille de 13 à 19 ans", duree: 45, prix: 42.8 }
  ] },
  { id: "soin", categorie: "Soins", intro: "À ajouter à une coupe ou à un brushing.", items: [
    { nom: "Soin Bot Éclat", duree: 45, prix: 95, des: true },
    { nom: "Soin Bot Réparation", duree: 45, prix: 95, des: true },
    { nom: "Soin Kérastase Première, réparateur décalcifiant", duree: 30, prix: 45, des: true },
    { nom: "Kératin Alpha", duree: 15, prix: 25, des: true },
    { nom: "Metal Detox", duree: 15, prix: 20, des: true }
  ] }
];
// TODO: « Soin Bot » est l'intitulé tel qu'écrit sur Planity : vérifier le nom exact avec le salon.
// TODO: seule la définition des cheveux courts vient de Planity ; « mi-longs = jusqu'aux épaules » est une convention à valider.
const NOTE_CARTE = "Option brushing cheveux épais ou longs : 10 €. Les tarifs « dès » varient selon la longueur et l'épaisseur.";

/* L'équipe : prénoms affichés sur la page Planity du salon.
   niveau "expert" = tarif coupe le plus élevé sur Planity, "equipe" = tarif de base.
   TODO: Ly apparaît dans les deux tarifs selon la longueur ; Nathalie, Sabrina et
   Laetitia n'ont pas de tarif coupe affiché. Rôles et niveaux à confirmer avec le salon.
   Liste vide = section masquée. */
const EQUIPE = [
  { prenom: "Cindy", role: "Manager", niveau: "expert" },
  { prenom: "Evelyne", niveau: "expert" },
  { prenom: "Jonathan", niveau: "expert" },
  { prenom: "Clémence", niveau: "equipe" },
  { prenom: "Magali", niveau: "equipe" },
  { prenom: "Ly", niveau: "equipe" },
  { prenom: "Nathalie" },
  { prenom: "Sabrina" },
  { prenom: "Laetitia" }
];
const NIVEAUX = { equipe: "Coiffeur", expert: "Coiffeur expert" };

/* =========================================================
   PHOTOS
   Ce sont les photos du salon lui-même, publiées sur sa page Planity.
   Elles sont chargées depuis leur adresse d'origine. Si une photo ne se
   charge pas, un dessin la remplace (champ `secours`) ou le bloc disparaît.
   POUR AJOUTER VOS PHOTOS : déposez le fichier dans le dossier img/
   puis remplacez `src` par "img/nom-du-fichier.jpg".
   TODO: avant la mise en ligne, avec l'accord du salon, enregistrer les
   photos dans img/ (les adresses Planity peuvent changer).
   secours : "facade", "miroir", "bacs" ou "produits" (voir main.js → dessin).
   ========================================================= */
const P = "https://mms.cdn.global.prodsharedsvc.planityapp.com/planity/image/upload/q_auto,f_auto,w_1400/";

const PHOTOS = {
  // Haut de page : la devanture
  devanture: { src: P + "584371ba-2075-4295-8a29-229ac3acb13d", secours: "facade",
    alt: "La devanture d'Eden Rouge : l'enseigne grise aux lettres sombres, le monogramme ER sur la porte et la vitrine de produits" },
  // Présentation : l'espace coiffage
  salon: { src: P + "894bca8f-99e6-4f44-9334-1d2bfebea43d", secours: "miroir",
    alt: "L'intérieur du salon : les postes de coiffage devant de grands miroirs et l'accueil au monogramme ER" },
  // Section « Le rituel du bac » : les bacs sous leurs arcs de lumière
  bacs: { src: P + "9f73b555-51e1-4d05-81f1-3673807384e8", secours: "bacs",
    alt: "Les quatre bacs à shampooing du salon, chacun sous son arc de luminothérapie violet" },
  // Galerie : la visite du salon
  galerie: [
    { src: P + "3586a652-c71c-4a08-81f3-1a6117fd5a10", secours: "bacs", legende: "Les bacs massants",
      alt: "Les fauteuils de shampooing vus de côté, sous les arcs lumineux, devant le mur Kérastase" },
    { src: P + "894bca8f-99e6-4f44-9334-1d2bfebea43d", secours: "miroir", legende: "L'espace coiffage",
      alt: "Les fauteuils de coiffage face aux miroirs, dans un salon clair et lumineux" },
    { src: P + "e6716f83-798a-46c1-b264-2f32bfed9d49", secours: "produits", legende: "Le mur de soins",
      alt: "Les étagères de produits Kérastase et L'Oréal Professionnel, côté vitrine" },
    { src: P + "9d2049b5-e986-4de5-9d69-3c3c997cafbf", secours: "miroir", legende: "Vue d'ensemble",
      alt: "Vue large du salon : carrelage blanc, boiseries grises et rangée de postes de coiffage" },
    { src: P + "9f73b555-51e1-4d05-81f1-3673807384e8", secours: "bacs", legende: "La luminothérapie",
      alt: "Les quatre arcs de luminothérapie allumés au-dessus des bacs" },
    { src: P + "584371ba-2075-4295-8a29-229ac3acb13d", secours: "facade", legende: "151 bis rue Houdan",
      alt: "La devanture du salon, rue Houdan" }
  ]
};

const FAQ = [
  { q: "La luminothérapie au bac, c'est quoi ?",
    r: "Chaque bac à shampooing est surmonté d'un arc de lumière douce. Vous vous allongez dans un fauteuil massant, la lumière s'allume, et le shampooing devient un moment de détente." },
  { q: "Pourquoi deux tarifs pour une même coupe ?",
    r: "Le prix dépend du coiffeur qui vous reçoit. Les deux niveaux sont indiqués dans la carte, et vous choisissez votre coiffeur au moment de réserver." },
  { q: "Comment savoir si mes cheveux sont courts, mi-longs ou longs ?",
    r: "Courts : au-dessus de la base du cou. Mi-longs : jusqu'aux épaules. Longs : en dessous. Le simulateur « Quelle longueur ? » vous situe en un geste." },
  // TODO: PagesJaunes indique « sans rendez-vous ». À confirmer avec le salon.
  { q: "Faut-il prendre rendez-vous ?",
    r: "C'est préférable pour choisir votre coiffeur et votre horaire. La réservation se fait en ligne sur Planity, à toute heure, ou par téléphone." },
  { q: "Quelles marques utilisez-vous ?",
    r: "Le salon travaille avec L'Oréal Professionnel et Kérastase, pour les soins au bac comme pour les produits en vente." },
  // TODO: source Acceslibre (entrée de plain-pied, largeur d'au moins 80 cm). À confirmer.
  { q: "Le salon est-il accessible en fauteuil roulant ?",
    r: "L'entrée est de plain-pied. Si vous avez un besoin particulier, appelez avant de venir." }
];
