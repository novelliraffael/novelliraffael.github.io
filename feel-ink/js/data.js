/* =========================================================
   FEEL'INK TATTOO : données du site
   Tout ce qui change est ici : coordonnées, horaires, carte,
   photos, motifs d'exemple, avis, questions fréquentes.
   Les sections, l'atelier stencil, la prise de rendez-vous et
   l'indicateur « Ouvert / Fermé » lisent tous ce même fichier.
   Règle : un champ laissé vide ("") masque le bouton ou la ligne
   correspondante. Aucun lien mort.
   TODO (V2) : remplacer ces constantes par un appel API
   (ex. fetch('/api/salon')) quand un back-office existera.
   ========================================================= */

const SALON = {
  nom: "Feel'ink Tattoo",
  metier: "Salon de tatouage et piercing",
  adresse: "8 place François Spoerry",
  codePostal: "92350",
  ville: "Le Plessis-Robinson",
  // Numéro peint sur la devanture et affiché sur la page Wix du salon.
  // TODO: Google, la mairie et Facebook affichent le portable ci-dessous. Demander lequel mettre en avant.
  telephone: "09 81 30 72 98",
  // Second numéro, affiché dans les coordonnées. Vide = masqué.
  portable: "06 66 28 73 85",
  // Adresse affichée sur la devanture, Facebook et l'annuaire de la mairie.
  email: "feelinktattoo@outlook.fr",
  facebook: "https://www.facebook.com/feelinktattoo1",
  // TODO: aucun compte Instagram trouvé pour le salon. Vide = bouton masqué.
  instagram: "",
  // Réservation en ligne du piercing (Maï Piercing, dans le salon). Vide = tout passe par le téléphone.
  planity: "https://www.planity.com/mai-piercing-dans-le-salon-de-tatouage-feelink-tattoo-92350-le-plessis-robinson",
  // TODO: année d'ouverture non trouvée. 0 = mention masquée.
  depuis: 0,
  // TODO: repère d'accès à faire valider. Vide = ligne masquée.
  acces: "Au Cœur de Ville, à deux pas de la mairie.",
  itineraire: "https://www.google.com/maps/dir/?api=1&destination=Feel%27ink+tattoo+8+place+Fran%C3%A7ois+Spoerry+92350+Le+Plessis-Robinson",
  carteEmbed: "https://www.google.com/maps?q=Feel%27ink+tattoo+8+place+Fran%C3%A7ois+Spoerry+92350+Le+Plessis-Robinson&output=embed"
};

/* Horaires : index 0 = dimanche … 6 = samedi (comme Date.getDay()).
   `plages` : liste de [ouverture, fermeture] en heures décimales.
   Deux plages = pause de midi. Liste vide = fermé.
   Source : fiche Google (29 nov. 2026).
   TODO: PagesJaunes et l'appli des commerçants indiquent 11h–19h. À confirmer.
   TODO: le piercing a ses propres horaires sur Planity (ferme plus tôt en semaine). */
const HORAIRES = [
  { jour: "Dimanche", plages: [] },
  { jour: "Lundi", plages: [] },
  { jour: "Mardi", plages: [[11, 18]] },
  { jour: "Mercredi", plages: [[11, 18]] },
  { jour: "Jeudi", plages: [[11, 18]] },
  { jour: "Vendredi", plages: [[11, 18]] },
  { jour: "Samedi", plages: [[11, 18]] }
];

/* Les trois engagements : ce sont les trois lignes peintes sur la devanture du salon. */
const ENGAGEMENTS = [
  { titre: "Hygiène garantie", texte: "C'est écrit sur la vitrine, et c'est la base du métier." },
  { titre: "Matériel stérile à usage unique", texte: "Rien n'est réutilisé d'une personne à l'autre." },
  { titre: "Projets personnalisés", texte: "Votre idée est dessinée pour vous, pas tirée d'un catalogue." }
];

/* =========================================================
   LA CARTE
   prix : nombre → « 50 € » · "" → « Sur devis ».
   duree : en minutes (sert à proposer les créneaux). 0 = non affichée.
   TATOUAGE : aucun tarif publié → « Sur devis ».
   TODO: intitulés et durées du tatouage à valider avec le salon.
   PIERCING : vrais tarifs relevés sur la page Planity de Maï Piercing
   (29 nov. 2026). TODO: à revérifier avant la mise en ligne.
   ========================================================= */
const CARTE = [
  { id: "tatouage", categorie: "Tatouage", intro: "Chaque pièce est dessinée pour vous. Le prix se donne sur projet.", items: [
    { nom: "Tatouage sur mesure", detail: "Votre idée, votre emplacement, un dessin unique.", duree: 30, prix: "" },
    { nom: "Conseil et devis", detail: "On regarde le projet ensemble : taille, placement, budget.", duree: 30, prix: "" }
  ] },
  { id: "oreilles", categorie: "Piercing oreilles", intro: "Par Laetitia, perceuse du salon et infirmière de formation.", items: [
    { nom: "Lobe ×1", duree: 15, prix: 30 },
    { nom: "Lobes ×2", detail: "À partir de 10 ans", duree: 30, prix: 50 },
    { nom: "Lobes enfant ×2", detail: "À partir de 5 ans", duree: 30, prix: 60 },
    { nom: "Cartilage ×1", detail: "Helix, flat, tragus, conch, daith, rook…", duree: 30, prix: 50 },
    { nom: "Industriel", duree: 30, prix: 70 }
  ] },
  { id: "visage", categorie: "Visage et bouche", intro: "Nez, arcade, lèvres, langue.", items: [
    { nom: "Nostril", duree: 30, prix: 50 },
    { nom: "Septum", duree: 30, prix: 70 },
    { nom: "Arcade", duree: 30, prix: 50 },
    { nom: "Labret ×1", duree: 30, prix: 50 },
    { nom: "Médusa", duree: 30, prix: 60 },
    { nom: "Smiley", duree: 30, prix: 60 },
    { nom: "Langue", duree: 30, prix: 70 },
    { nom: "Snake bite", duree: 30, prix: 100 }
  ] },
  { id: "corps", categorie: "Corps", intro: "Nombril, tétons, petites surfaces.", items: [
    { nom: "Nombril", duree: 30, prix: 60 },
    { nom: "Téton ×1", duree: 30, prix: 60 },
    { nom: "Tétons ×2", duree: 30, prix: 110 },
    { nom: "Petite surface", detail: "Prothèse banane", duree: 30, prix: 60 }
  ] },
  { id: "entretien", categorie: "Suivi piercing", intro: "Un doute, un bijou à changer : on s'en occupe.", items: [
    { nom: "SOS piercing", detail: "Avis et conseil", duree: 10, prix: 10 },
    { nom: "Retrait de bijou ×1", duree: 15, prix: 10 },
    { nom: "Débouchage ×1", duree: 15, prix: 15 },
    { nom: "Changement de bijou ×1", detail: "Bijou en supplément", duree: 15, prix: 20 },
    { nom: "Réduction de barre ×1", duree: 15, prix: 20 }
  ] }
];
const NOTE_CARTE = "Tatouage : prix sur projet, après échange avec le salon. Piercing : tarifs relevés sur Planity, à confirmer au moment de réserver.";

/* Atelier stencil : MOTIFS D'EXEMPLE, dessinés pour cette maquette.
   Ce ne sont PAS des réalisations du salon (l'écran le précise).
   TODO: les remplacer par de vrais flashs du salon, au format tracé SVG
   (coordonnées entre -40 et 40). */
const MOTIFS = [
  { nom: "Éclair", d: "M8-40L-16 4H2L-8 40L18-8H0Z" },
  { nom: "Lune", d: "M12-34A36 36 0 1 0 12 34A28 28 0 1 1 12-34Z" },
  { nom: "Flamme", d: "M0-40C16-20 26-6 21 13C17 29 7 38 0 38C-11 38-22 29-22 12C-22 0-15-6-10-17C-7-9-3-7 0-40Z" },
  { nom: "Œil", d: "M-40 0Q0-30 40 0Q0 30-40 0ZM0-13A13 13 0 1 0 0 13A13 13 0 1 0 0-13ZM0-5A5 5 0 1 0 0 5A5 5 0 1 0 0-5Z" }
];

/* =========================================================
   PHOTOS
   Vraies photos du salon, publiées sur sa fiche Google. Elles sont
   chargées depuis leur adresse d'origine. Si une photo ne se charge
   pas, un dessin la remplace (champ `secours`) ou le bloc disparaît.
   POUR AJOUTER VOS PHOTOS : déposez le fichier dans le dossier img/
   puis remplacez `src` par "img/nom-du-fichier.jpg".
   TODO: avant la mise en ligne, obtenir l'accord du salon (et des
   personnes tatouées), puis enregistrer les fichiers dans img/ :
   les adresses Google peuvent changer sans prévenir.
   secours : "facade", ou un numéro de motif (0 à 3) dessiné à la place.
   ========================================================= */
const G = "https://lh3.googleusercontent.com/gps-cs-s/";
const T = "=w1200-h1200";

const PHOTOS = {
  // Haut de page : la devanture
  devanture: { src: G + "ANWiy9QO36q2-4Z5y6hKX4iKG2xkMApbwpCiNb6_RF0Ry4FcIGw6ra8f4BHNklnmUK6Ldn-IRGGfc8Jj59r0iZx6Pj7FZZYsdko0UqZf85afCcGA5rR1R3gMq8wcYsda1lHSKLah2LfI" + T, secours: "facade",
    alt: "La devanture gris ardoise du salon, avec « Salon de tatouage » et le logo Feel'ink Tattoo en lettres dorées" },
  // Présentation : l'intérieur
  interieur: { src: G + "ANWiy9QRrLGLvkXxhtCYJdljc6Bai7-6JMDlEBTdJSLWA6UDGvkl-ZDmkAAwMVlhTfD31VaKui-LlRrA2r3806G8FskYON9KZxIhUBhYqjthtIsC87GYM3BHIcIOCGFTHVF65hfcFp4PZjj123s" + T,
    alt: "L'intérieur du salon : le comptoir d'accueil, deux tabourets hauts, une verrière d'atelier et des cadres au mur" },
  // Galerie
  galerie: [
    { src: G + "ANWiy9Sur9fhYkk2OzoVscCsYstqua4UBC3SO5UuL-Vlr-d6AZXFV5U04nLZ6T-cthYIhYK_2i4l3Opu3zw9_WOBrHu8OoZsIiT8k64vA5j7XU_3Hc0OH7FyVXiIYHlPNIHWBvEp5I7h" + T, secours: 3,
      legende: "Pièce ornementale, épaule et bras", alt: "Un grand tatouage noir ornemental qui couvre l'épaule et le haut du bras" },
    { src: G + "ANWiy9SeCZZSXIH-DgjC2WQT4SCoxTB2v4VZlLRBA-ItDEidRRZVEhVzSTftccTKl6PaEbRrIXJOiMYfWYzZouJ0kvd2Z-AbNDnRLQWFoKsfr3jnL6J4nUex6Jn2-_XMwimBzwMn-tD3gg" + T, secours: 0,
      legende: "Sourire cousu, trait noir", alt: "Un tatouage au trait noir sur le bras : un visage au sourire en dents de scie, un œil rond et un œil en croix" },
    { src: G + "ANWiy9RRw4SNv5J1zVD_4A1X1keV3E1Kxo54wrKL9Arn2IKcsmsjOcbctTVA5FbD8rFeXtI1ScoHOmvtwEHAlellaJDmjwOAwX6-cQsfzhjQt1TWgbo9zhpmPD8hMyQzSOm04VbuCRUE" + T, secours: 1,
      legende: "Le stencil, juste avant l'encre", alt: "Une séance en cours : une main gantée de noir tatoue un bras où le stencil violet est encore visible" },
    { src: G + "ANWiy9QEhyR414PRGu7X_q2nfbnVAr97DRJMHcncdrsVqVC-xbyQSsTIUIibQuvs20dMxbSRhzj7o7jJzKet3XjO7ZW-Hk3w0a35GzHaawJeeTTTNDKI_zIzZgXwMDVKxzlG449eBgQdMg" + T, secours: "facade",
      legende: "Place François Spoerry", alt: "Le côté de la devanture : le logo Feel'ink et le mot Tattoo en lettres dorées verticales" },
    { src: G + "ANWiy9QRrLGLvkXxhtCYJdljc6Bai7-6JMDlEBTdJSLWA6UDGvkl-ZDmkAAwMVlhTfD31VaKui-LlRrA2r3806G8FskYON9KZxIhUBhYqjthtIsC87GYM3BHIcIOCGFTHVF65hfcFp4PZjj123s" + T, secours: 2,
      legende: "L'accueil du salon", alt: "Le comptoir d'accueil du salon et sa verrière" }
  ]
};

/* Avis : vraies notes relevées le 29 novembre 2026. TODO: mettre à jour avant la mise en ligne.
   note sur 5, ou `texte` pour une autre forme (ex. recommandations Facebook). Source vide = masquée. */
const AVIS = {
  sources: [
    { nom: "Google", note: 4.9, nombre: 93, detail: "avis", lien: "https://www.google.com/maps/search/?api=1&query=Feel%27ink+tattoo+8+Pl.+Fran%C3%A7ois+Spoerry+92350+Le+Plessis-Robinson" },
    { nom: "Planity", note: 5, nombre: 32, detail: "avis piercing", lien: "https://www.planity.com/mai-piercing-dans-le-salon-de-tatouage-feelink-tattoo-92350-le-plessis-robinson" },
    // TODO: chiffre lu dans un résultat de recherche, à revérifier sur la page Facebook.
    { nom: "Facebook", texte: "98 %", nombre: 118, detail: "avis, recommandé par", lien: "https://www.facebook.com/feelinktattoo1" }
  ],
  // Court extrait d'un vrai avis Google (septembre 2026). Vide = bloc masqué.
  extrait: "allez-y les yeux fermés",
  extraitSource: "Extrait d'un avis Google, 2026",
  // Résumé de ce que disent les clients (pas des citations). Mots les plus fréquents
  // dans les avis Google : équipe, confiance, professionnalisme, projet.
  resume: [
    { titre: "Confiance", texte: "Le mot revient dans six avis Google. On vient avec une idée floue, on repart rassuré." },
    { titre: "Écoute", texte: "Des clients disent être passés plusieurs fois sans rendez-vous, juste pour un conseil, et avoir été bien aiguillés." },
    { titre: "Douceur", texte: "Côté piercing, les avis parlent de patience, de bons conseils et d'un vrai suivi après la pose." }
  ]
};

const FAQ = [
  { q: "Combien coûte un tatouage ?",
    r: "Le prix dépend de la taille, de l'emplacement et du niveau de détail. Il est donné sur projet : passez au salon ou appelez, on en parle." },
  { q: "Je n'ai qu'une idée vague. Je peux venir quand même ?",
    r: "Oui. Venez avec vos références, même floues : le dessin se construit avec vous." },
  // Règle légale française pour le tatouage ; conditions piercing relevées sur Planity. TODO: à faire valider.
  { q: "À partir de quel âge ?",
    r: "Pour un tatouage, il faut être majeur ou avoir l'accord écrit d'un parent. Pour un piercing, un mineur vient accompagné d'un parent ou tuteur, avec une pièce d'identité." },
  { q: "Comment se passe le piercing ?",
    r: "Il est réalisé par Laetitia, perceuse du salon et infirmière de formation. La réservation se fait en ligne sur Planity, et un contrôle à un mois est proposé." },
  { q: "Et l'hygiène ?",
    r: "Hygiène garantie et matériel stérile à usage unique : c'est écrit sur la vitrine du salon." },
  // TODO: conseils généraux, à remplacer par la fiche de soins du salon.
  { q: "Comment prendre soin d'un tatouage frais ?",
    r: "Le salon vous donne ses consignes à la fin de la séance. En règle générale : mains propres, lavage doux, crème en fine couche, pas de soleil ni de baignade pendant la cicatrisation." }
];
