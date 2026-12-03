/* =========================================================
   FEEL'INK TATTOO : interactions
   Lit les données de js/data.js (SALON, HORAIRES, CARTE, MOTIFS…).
   Sommaire :
   1. Outils                       7. Carte, galerie
   2. Dessins de secours           8. Avis, FAQ, contact, plan
   3. En-tête, menu, bande         9. Indicateur Ouvert / Fermé
   4. Photos, engagements         10. Rendez-vous (modale 3 étapes)
   5. Le titre qui s'encre        11. Modales, apparition au défilement
   6. L'atelier stencil, le tracé
   ========================================================= */

(function () {
  "use strict";

  /* ---------- 1. Outils ---------- */
  const $ = (sel, racine = document) => racine.querySelector(sel);
  const $$ = (sel, racine = document) => Array.from(racine.querySelectorAll(sel));
  const mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 9.5 → "9h30"
  function heure(dec) {
    const h = Math.floor(dec), m = Math.round((dec - h) * 60);
    return h + "h" + (m ? String(m).padStart(2, "0") : "");
  }
  // 45 → "45 min", 105 → "1 h 45"
  function duree(min) {
    if (min < 60) return min + " min";
    const h = Math.floor(min / 60), m = min % 60;
    return h + " h" + (m ? " " + String(m).padStart(2, "0") : "");
  }
  // Heure actuelle à Paris, quel que soit le fuseau du visiteur
  function maintenantParis() {
    return new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  }
  const dateLongue = (d) => d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }).replace(/ 1 /, " 1er ");
  const dateIso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  // Prix : vide → « Sur devis », 63 → « 63 € », 42.8 → « 42,80 € », des: true → « dès 68 € »
  function prix(p) {
    if (p.prix === "" || p.prix == null) return "Sur devis";
    const n = Number.isInteger(p.prix) ? String(p.prix) : p.prix.toFixed(2).replace(".", ",");
    return (p.des ? "dès " : "") + n + "\u00A0€";
  }
  const telLien = () => "tel:+33" + SALON.telephone.replace(/\D/g, "").replace(/^0/, "");
  const virgule = (n) => String(n).replace(".", ",");

  // Liste à plat de toutes les prestations, avec un identifiant et un libellé complet
  const TOUTES = [];
  CARTE.forEach((cat, c) => cat.items.forEach((p, i) => {
    p.id = c + "-" + i;
    p.categorie = cat.categorie;
    p.categorieId = cat.id;
    p.libelle = p.nom;
    TOUTES.push(p);
  }));

  /* ---------- 2. Dessins de secours ----------
     Si une photo ne se charge pas : la devanture dessinée ("facade"),
     ou l'un des motifs d'exemple (numéro) posé sur un fond acier. */
  function dessin(type) {
    if (type === "facade") {
      return `<svg class="dessin" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Dessin de la devanture du salon Feel'ink Tattoo">
        <rect width="400" height="300" fill="#C9CCD0"/><rect y="250" width="400" height="50" fill="#9A9FA6"/>
        <rect x="18" y="52" width="364" height="198" fill="#3A3E47"/><rect x="18" y="40" width="364" height="14" fill="#2C2F36"/>
        <text x="200" y="84" text-anchor="middle" font-family="'Big Shoulders Display', Impact, sans-serif" font-weight="700" font-size="20" letter-spacing="3" fill="#E7E2D2">SALON DE TATOUAGE</text>
        <rect x="34" y="104" width="70" height="146" fill="#16181C"/><rect x="230" y="104" width="52" height="96" fill="#16181C"/>
        <rect x="120" y="100" width="96" height="124" fill="none" stroke="#565B66" stroke-width="2"/><rect x="296" y="100" width="72" height="124" fill="none" stroke="#565B66" stroke-width="2"/>
        <text x="168" y="158" text-anchor="middle" font-family="'Big Shoulders Display', Impact, sans-serif" font-weight="900" font-size="26" fill="#E7E2D2">FEEL'INK</text>
        <text x="168" y="178" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="9" letter-spacing="4" fill="#E7E2D2">TATTOO</text>
        <g fill="#E7E2D2">${[132, 152, 172].map((y) => `<rect x="308" y="${y}" width="48" height="3"/>`).join("")}</g></svg>`;
    }
    const m = MOTIFS[Number(type) % MOTIFS.length] || MOTIFS[0];
    return `<svg class="dessin dessin-motif" viewBox="-70 -70 140 140" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Motif d'exemple : ${m.nom}">
      <rect x="-70" y="-70" width="140" height="140" fill="#B9BDC3"/><path d="M-70 0H70M0-70V70" stroke="#0D0E10" stroke-opacity=".18"/>
      <path d="${m.d}" fill="none" stroke="#0D0E10" stroke-width="3.500" stroke-linejoin="round" fill-rule="evenodd"/>
      <text x="-50" y="52" font-family="'JetBrains Mono', monospace" font-size="6" letter-spacing="1" fill="#0D0E10">EXEMPLE / ${m.nom.toUpperCase()}</text></svg>`;
  }

  /* ---------- 3. En-tête, menu, bande défilante ---------- */
  const entete = $("#entete"), burger = $("#burger");
  function majEntete() { entete.classList.toggle("defilee", window.scrollY > 12); }
  window.addEventListener("scroll", majEntete, { passive: true });
  majEntete();

  function fermerMenu() {
    entete.classList.remove("ouverte");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Ouvrir le menu");
  }
  burger.addEventListener("click", () => {
    const ouvert = entete.classList.toggle("ouverte");
    burger.setAttribute("aria-expanded", String(ouvert));
    burger.setAttribute("aria-label", ouvert ? "Fermer le menu" : "Ouvrir le menu");
  });
  $$("#menu a").forEach((a) => a.addEventListener("click", fermerMenu));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") fermerMenu(); });

  // Bande défilante : ralentit au survol
  const piste = $("#defile-piste");
  if (piste && piste.getAnimations) {
    const vitesse = (v) => piste.getAnimations().forEach((a) => { a.playbackRate = v; });
    piste.parentElement.addEventListener("pointerenter", () => vitesse(0.25));
    piste.parentElement.addEventListener("pointerleave", () => vitesse(1));
  }

  // Textes tirés de data.js (adresse, ville…) partout où la page les répète
  const TEXTES = {
    adresse: SALON.adresse, ville: SALON.ville, cpVille: SALON.codePostal + " " + SALON.ville,
    adresseComplete: SALON.adresse + ", " + SALON.codePostal + " " + SALON.ville
  };
  $$("[data-txt]").forEach((el) => { if (TEXTES[el.dataset.txt]) el.textContent = TEXTES[el.dataset.txt]; });
  if (SALON.depuis) { const d = $("#depuis"); d.textContent = "Depuis " + SALON.depuis; d.hidden = false; }

  /* ---------- 4. Photos, engagements ----------
     Chaque photo a un plan B : un dessin (attribut data-secours), ou bien
     le bloc porteur de [data-facultatif] est retiré. Jamais de cadre vide. */
  const balisePhoto = (p, extra = "") =>
    `<img class="photo" src="${p.src}" alt="${p.alt || ""}" referrerpolicy="no-referrer" decoding="async" ${p.secours != null ? `data-secours="${p.secours}"` : ""} ${extra}>`;

  function photoEnEchec(img) {
    const bloc = img.closest("[data-facultatif]");
    if (bloc) {
      const grille = bloc.parentElement;
      bloc.remove();
      if (grille) grille.classList.add("sans-photo");
      return;
    }
    img.outerHTML = dessin(img.dataset.secours);
  }
  document.addEventListener("error", (e) => {
    if (e.target instanceof HTMLImageElement && e.target.classList.contains("photo")) photoEnEchec(e.target);
  }, true);
  // La photo du haut de page : si elle ne répond toujours pas après 10 secondes, le dessin la remplace.
  // (Les autres photos sont chargées à la demande, au défilement : on ne les touche pas.)
  window.addEventListener("load", () => setTimeout(() => {
    $$('img.photo:not([loading="lazy"])').forEach((img) => { if (!img.complete || !img.naturalWidth) img.dispatchEvent(new Event("error")); });
  }, 10000));

  $("#photo-devanture").innerHTML = balisePhoto(PHOTOS.devanture, 'fetchpriority="high"');
  $("#photo-interieur").innerHTML = balisePhoto(PHOTOS.interieur, 'loading="lazy"') + "<figcaption><span>FIG. 02</span><span>L'accueil et la verrière</span></figcaption>";
  $("#engagements").innerHTML = ENGAGEMENTS.map((e, i) =>
    `<li class="revele"><span class="indice">0${i + 1}</span><h3>${e.titre}</h3><p>${e.texte}</p></li>`).join("");

  /* ---------- 5. Le titre qui s'encre ----------
     Deux textes superposés : un contour, et le même texte plein, caché par
     un masque. Chaque passage du curseur (ou du doigt) ajoute une tache dans
     le masque : le titre se remplit d'encre là où l'on passe.
     Sans souris, ou si personne n'y touche, une passe l'encre toute seule. */
  (function initTitre() {
    const svg = $("#titre-svg"), taches = $("#encre-taches"), astuce = $("#titre-astuce");
    const NS = "http://www.w3.org/2000/svg", MAX = 420;
    let nombre = 0, touche = false, fini = false;

    function toutEncrer() {
      if (fini) return;
      fini = true;
      taches.innerHTML = '<rect width="1000" height="232"/>';
      astuce.textContent = "Encré. Ça ne part plus.";
    }
    function tache(x, y, r) {
      if (fini) return;
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", x.toFixed(0)); c.setAttribute("cy", y.toFixed(0)); c.setAttribute("r", r.toFixed(0));
      taches.appendChild(c);
      if (++nombre > MAX) toutEncrer();
    }
    function versSvg(e) {
      const r = svg.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * 1000, ((e.clientY - r.top) / r.height) * 232];
    }
    if (mouvementReduit) { toutEncrer(); return; }

    svg.addEventListener("pointermove", (e) => {
      touche = true;
      const [x, y] = versSvg(e);
      tache(x, y, 46 + Math.random() * 22);
      // Quelques éclaboussures autour du trait
      if (nombre % 5 === 0) tache(x + (Math.random() - .5) * 150, y + (Math.random() - .5) * 110, 8 + Math.random() * 12);
    });
    // La passe automatique : de gauche à droite, en deux lignes
    function passe() {
      const debut = performance.now(), duree = 1500;
      (function pas(t) {
        const p = Math.min(1, (t - debut) / duree);
        for (let k = 0; k < 3; k++) tache(p * 1040 - 20, 40 + k * 76 + Math.sin(p * 18 + k) * 22, 52);
        if (p < 1) requestAnimationFrame(pas); else toutEncrer();
      })(debut);
    }
    const tactile = !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    setTimeout(() => { if (tactile || !touche) passe(); }, tactile ? 700 : 4500);
  })();

  /* ---------- 6. L'atelier stencil ----------
     Un avant-bras, un motif décalqué en violet. On le déplace (glisser, ou
     flèches du clavier), on règle taille et rotation, puis on « encre » :
     le trait se redessine en noir. Les motifs viennent de MOTIFS (data.js)
     et sont présentés comme des exemples. */
  (function initStencil() {
    const svg = $("#labo-svg"), groupe = $("#labo-motif"), trace = $("#labo-trace"), etat = $("#labo-etat"), encrer = $("#labo-encrer");
    const taille = $("#labo-taille"), angle = $("#labo-angle");
    const s = { x: 205, y: 138, motif: 0, encre: false, glisse: false };
    const borne = (v, a, b) => Math.max(a, Math.min(b, v));

    $("#labo-motifs").innerHTML = MOTIFS.map((m, i) => `
      <button type="button" class="motif" role="radio" aria-checked="${i === 0}" data-i="${i}" aria-label="${m.nom}">
        <svg viewBox="-48 -48 96 96" aria-hidden="true"><path d="${m.d}" fill-rule="evenodd"/></svg><span>${m.nom}</span></button>`).join("");

    function maj() {
      groupe.setAttribute("transform", `translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) rotate(${angle.value}) scale(${(taille.value / 100).toFixed(2)})`);
    }
    function poser(message) {
      s.encre = false;
      svg.classList.remove("encre");
      encrer.textContent = "Encrer";
      etat.textContent = message || "Stencil posé. Déplacez-le jusqu'à ce qu'il tombe juste.";
    }
    function choisir(i) {
      s.motif = i;
      trace.setAttribute("d", MOTIFS[i].d);
      $$("#labo-motifs .motif").forEach((b, j) => b.setAttribute("aria-checked", String(j === i)));
      poser();
      maj();
    }
    function point(e) {
      const r = svg.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * 400, ((e.clientY - r.top) / r.height) * 260];
    }
    function deplacer(x, y) { s.x = borne(x, 40, 350); s.y = borne(y, 104, 172); if (s.encre) poser(); maj(); }

    svg.addEventListener("pointerdown", (e) => { s.glisse = true; svg.setPointerCapture(e.pointerId); deplacer(...point(e)); });
    svg.addEventListener("pointermove", (e) => { if (s.glisse) deplacer(...point(e)); });
    ["pointerup", "pointercancel"].forEach((n) => svg.addEventListener(n, () => { s.glisse = false; }));
    svg.addEventListener("keydown", (e) => {
      const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key];
      if (d) { e.preventDefault(); deplacer(s.x + d[0], s.y + d[1]); }
    });
    [taille, angle].forEach((c) => c.addEventListener("input", () => { if (s.encre) poser(); maj(); }));
    $("#labo-motifs").addEventListener("click", (e) => { const b = e.target.closest(".motif"); if (b) choisir(Number(b.dataset.i)); });
    encrer.addEventListener("click", () => {
      if (s.encre) { poser("Peau nettoyée. On replace le stencil."); return; }
      s.encre = true;
      svg.classList.remove("encre"); void svg.getBoundingClientRect(); svg.classList.add("encre");
      encrer.textContent = "Effacer";
      etat.textContent = "Encré. Sur une vraie peau, c'est pour de bon : d'où le temps passé sur le stencil.";
    });
    $("#labo-rdv").addEventListener("click", () => ouvrirRdv({ categorie: "tatouage" }));
    choisir(0);
  })();

  /* ---------- Le fil ----------
     Sur grand écran, un rail vertical à gauche liste les sections (01 à 07).
     Le numéro de la section en cours est mis en avant : on sait toujours où l'on est. */
  (function initFil() {
    const rail = $("#fil");
    const sections = $$("main section[id]").filter((sec) => $(".entete-section h2", sec));
    rail.innerHTML = `<a href="#accueil" data-fil="accueil" aria-label="Haut de page"><b>00</b></a>` + sections.map((sec) =>
      `<a href="#${sec.id}" data-fil="${sec.id}"><b>${$(".indice", sec).textContent}</b><span>${$("h2", sec).textContent}</span></a>`).join("");
    if (!("IntersectionObserver" in window)) return;
    const obs = new IntersectionObserver((entrees) => entrees.forEach((en) => {
      if (!en.isIntersecting) return;
      $$("a", rail).forEach((a) => a.classList.toggle("ici", a.dataset.fil === en.target.id));
    }), { rootMargin: "-45% 0px -50% 0px" });
    [$("#accueil"), ...sections].forEach((sec) => obs.observe(sec));
  })();

  /* ---------- La loupe couleur ----------
     Les photos sont affichées en noir et blanc. Sous le curseur (ou le doigt),
     un disque leur rend leurs couleurs : on ne colore que ce qu'on regarde. */
  function loupe(zone) {
    const viser = (e) => {
      const r = zone.getBoundingClientRect();
      zone.style.setProperty("--x", (e.clientX - r.left) + "px");
      zone.style.setProperty("--y", (e.clientY - r.top) + "px");
    };
    zone.addEventListener("pointermove", viser);
    zone.addEventListener("pointerdown", viser);
    zone.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { zone.style.removeProperty("--x"); zone.style.removeProperty("--y"); } });
  }
  $$("#photo-interieur").forEach(loupe);

  /* ---------- Le tracé ----------
     Le trait rouge en haut de page avance avec le défilement. */
  (function initTrace() {
    const trait = $("#trace");
    function maj() {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      trait.style.transform = "scaleX(" + (total > 0 ? Math.min(1, window.scrollY / total) : 0) + ")";
    }
    window.addEventListener("scroll", maj, { passive: true });
    window.addEventListener("resize", maj);
    maj();
  })();

  /* ---------- 7. Carte, galerie ---------- */
  (function initCarte() {
    const onglets = $("#onglets"), liste = $("#carte-liste");
    onglets.innerHTML = CARTE.map((c, i) =>
      `<button type="button" class="onglet" role="tab" aria-selected="${i === 0}" data-i="${i}">${c.categorie}</button>`).join("");
    function afficher(i) {
      const cat = CARTE[i];
      liste.innerHTML = `<p class="carte-intro">${cat.intro}</p><ul>` + cat.items.map((p) => `
        <li class="ligne-presta">
          <span class="presta-num">${String(cat.items.indexOf(p) + 1).padStart(2, "0")}</span>
          <span class="presta-nom">${p.nom}${p.detail ? `<small>${p.detail}</small>` : ""}</span>
          <span class="presta-duree">${duree(p.duree)}</span>
          <span class="presta-prix">${prix(p)}</span>
          <button type="button" class="presta-rdv" data-presta="${p.id}" aria-label="Rendez-vous : ${p.libelle}">Rendez-vous</button>
        </li>`).join("") + "</ul>";
      $$("[role=tab]", onglets).forEach((b, j) => b.setAttribute("aria-selected", String(j === i)));
      liste.classList.remove("change"); void liste.offsetWidth; liste.classList.add("change");
    }
    onglets.addEventListener("click", (e) => { const b = e.target.closest("[role=tab]"); if (b) afficher(Number(b.dataset.i)); });
    liste.addEventListener("click", (e) => { const b = e.target.closest("[data-presta]"); if (b) ouvrirRdv({ prestation: b.dataset.presta }); });
    afficher(0);
    $("#note-carte").textContent = NOTE_CARTE;
  })();

  (function initGalerie() {
    const g = $("#galerie-piste");
    g.innerHTML = PHOTOS.galerie.map((p, i) => `
      <figure class="vue"><div class="vue-image">${balisePhoto(p, 'loading="lazy"')}</div>
        <figcaption><span>FIG. ${String(i + 3).padStart(2, "0")}</span><span>${p.legende}</span></figcaption></figure>`).join("");
    $$(".vue-image", g).forEach(loupe);
    const pas = () => { const c = $(".vue", g); return c ? c.getBoundingClientRect().width + 14 : 300; };
    const aller = (sens) => g.scrollBy({ left: sens * pas(), behavior: mouvementReduit ? "auto" : "smooth" });
    $("#gal-prec").addEventListener("click", () => aller(-1));
    $("#gal-suiv").addEventListener("click", () => aller(1));
    g.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); aller(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); aller(-1); }
    });
  })();

  /* ---------- 8. Avis, FAQ, contact, plan ---------- */
  (function initAvis() {
    const sources = AVIS.sources.filter((s) => (s.note || s.texte) && s.nombre);
    $("#avis-sources").innerHTML = sources.map((s, i) => `
      <a class="source" href="${s.lien}" target="_blank" rel="noopener">
        <span class="indice">${s.nom}</span>
        <strong>${s.texte || virgule(s.note) + "<small>/5</small>"}</strong>
        <span>${s.texte ? s.detail + " " + s.nombre + " personnes" : s.nombre + " " + s.detail} ↗</span></a>`).join("");
    if (!sources.length) $("#avis-sources").remove();
    const p = sources.find((s) => s.note);
    if (p) {
      const note = $("#hero-note");
      note.textContent = virgule(p.note) + "/5 · " + p.nombre + " avis " + p.nom;
      note.hidden = false;
    }
    if (AVIS.extrait) {
      const b = $("#avis-extrait");
      b.innerHTML = `<p>«&nbsp;…${AVIS.extrait}&nbsp;!&nbsp;»</p><footer>${AVIS.extraitSource}</footer>`;
      b.hidden = false;
    }
    $("#avis-resume").innerHTML = AVIS.resume.map((r) => `<div class="point-fort revele"><h3>${r.titre}</h3><p>${r.texte}</p></div>`).join("");
  })();

  $("#faq-liste").innerHTML = FAQ.map((f) => `<details><summary>${f.q}</summary><p>${f.r}</p></details>`).join("");
  // Une seule question ouverte à la fois
  $$("#faq-liste details").forEach((d) => d.addEventListener("toggle", () => {
    if (d.open) $$("#faq-liste details").forEach((x) => { if (x !== d) x.open = false; });
  }));

  // Horaires : du lundi au dimanche, jour courant mis en avant, pause de midi visible
  const textePlages = (h) => h.plages.length ? h.plages.map(([a, b]) => "<span>" + heure(a) + " – " + heure(b) + "</span>").join(" ") : "Fermé";
  $("#horaires").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((j) => {
    const h = HORAIRES[j], auj = j === maintenantParis().getDay();
    return `<tr class="${auj ? "aujourdhui" : ""}${h.plages.length ? "" : " ferme"}"><th scope="row">${h.jour}${auj ? ' <span class="badge">Aujourd\'hui</span>' : ""}</th><td>${textePlages(h)}</td></tr>`;
  }).join("");
  if (SALON.acces) { $("#acces").textContent = SALON.acces; $("#acces").hidden = false; }

  // Liens de contact : tout champ vide dans data.js laisse son bouton masqué
  $("#lien-itineraire").href = SALON.itineraire;
  const barreSecondaire = $("#barre-secondaire");
  barreSecondaire.href = SALON.itineraire; barreSecondaire.target = "_blank"; barreSecondaire.rel = "noopener";
  const lignes = [SALON.adresse + ", " + SALON.codePostal + " " + SALON.ville];
  if (SALON.telephone) {
    $$("[data-tel]").forEach((a) => { a.href = telLien(); a.hidden = false; });
    $$("[data-tel-numero]").forEach((s) => { s.textContent = SALON.telephone; });
    barreSecondaire.href = telLien(); barreSecondaire.removeAttribute("target"); barreSecondaire.textContent = "Appeler";
    lignes.push("Tél. " + SALON.telephone + (SALON.portable ? " · " + SALON.portable : ""));
  }
  if (SALON.email) { $$("[data-email]").forEach((a) => { a.href = "mailto:" + SALON.email; a.hidden = false; }); lignes.push(SALON.email); }
  if (SALON.planity) $$("[data-planity]").forEach((a) => { a.href = SALON.planity; a.hidden = false; });
  if (SALON.instagram) $$("[data-instagram]").forEach((a) => { a.href = SALON.instagram; a.hidden = false; });
  if (SALON.facebook) $$("[data-facebook]").forEach((a) => { a.href = SALON.facebook; a.hidden = false; });
  $("#coordonnees").innerHTML = lignes.join("<br>");

  // Carte Google Maps : chargée seulement si la page n'est pas dans un cadre.
  // Dans un aperçu intégré, le plan stylisé reste affiché à la place.
  if (window.self === window.top && SALON.carteEmbed) {
    const cadre = document.createElement("iframe");
    cadre.src = SALON.carteEmbed;
    cadre.loading = "lazy";
    cadre.title = "Plan d'accès au salon " + SALON.nom;
    cadre.referrerPolicy = "no-referrer-when-downgrade";
    $("#plan").appendChild(cadre);
  }

  /* ---------- 9. Indicateur Ouvert / Fermé (heure de Paris, pause de midi comprise) ---------- */
  function majStatut() {
    const el = $("#statut"), texte = $(".statut-texte", el);
    const n = maintenantParis(), h = n.getHours() + n.getMinutes() / 60;
    const plages = HORAIRES[n.getDay()].plages;
    const enCours = plages.find(([a, b]) => h >= a && h < b);
    const suivante = plages.find(([a]) => h < a);
    el.classList.toggle("ouvert", !!enCours);
    el.classList.toggle("ferme", !enCours);
    if (enCours) {
      // Si une autre plage suit, la fermeture est une pause, pas la fin de journée
      const pause = plages.some(([a]) => a > enCours[1] - 1e-9);
      texte.textContent = "Ouvert · " + (pause ? "pause à " : "jusqu'à ") + heure(enCours[1]);
      return;
    }
    if (suivante) {
      texte.textContent = (plages.indexOf(suivante) > 0 ? "Pause de midi · rouvre à " : "Fermé · ouvre à ") + heure(suivante[0]);
      return;
    }
    for (let i = 1; i <= 7; i++) {
      const j = HORAIRES[(n.getDay() + i) % 7];
      if (j.plages.length) {
        texte.textContent = "Fermé · ouvre " + (i === 1 ? "demain" : j.jour.toLowerCase()) + " à " + heure(j.plages[0][0]);
        return;
      }
    }
    texte.textContent = SALON.adresse + ", " + SALON.ville;
  }
  majStatut();
  setInterval(majStatut, 60000);

  /* ---------- 10. Prise de rendez-vous ---------- */
  const reservables = CARTE;
  const rdv = { modale: $("#modale-rdv"), etape: 1, categorie: 0, prestation: null, jour: null, heure: null };

  /* Envoi de la demande de rendez-vous.
     Pour l'instant : RIEN n'est envoyé. Le client appelle le salon (tatouage)
     ou finalise sur Planity (piercing). Il peut aussi envoyer lui-même le récap par e-mail.
     TODO (V2) : brancher ici la vraie réservation, par exemple
       return fetch("/api/rendez-vous", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then((r) => r.json());
     `data` contient : prestation, categorie, duree (min), prix (nombre ou ""),
     date ("AAAA-MM-JJ"), heure ("14h30"), prenom, telephone, idee (texte libre, peut être vide).
     TODO (V2) : pour un tatouage, ajouter l'envoi de photos de référence et la gestion d'un acompte. */
  function submitBooking(data) {
    return Promise.resolve({ ok: true, data });
  }

  function ouvrirRdv(options = {}) {
    fermerMenu();
    rdv.etape = 1; rdv.jour = null; rdv.heure = null; rdv.prestation = null;
    if (options.prestation) {
      const p = TOUTES.find((x) => x.id === options.prestation);
      if (p) { rdv.prestation = p; rdv.categorie = Math.max(0, reservables.findIndex((c) => c.id === p.categorieId)); rdv.etape = 2; }
    } else if (options.categorie) {
      const c = reservables.findIndex((x) => x.id === options.categorie);
      if (c >= 0) rdv.categorie = c;
    }
    $("#rdv-form").reset();
    ["prenom", "tel"].forEach((c) => { $("#err-" + c).hidden = true; $("#rdv-" + c).removeAttribute("aria-invalid"); });
    rendreRdv();
    if (!rdv.modale.open) rdv.modale.showModal();
  }

  // Les 14 prochains jours (les jours fermés sont gardés pour être affichés grisés)
  function quatorzeJours() {
    const base = maintenantParis(); base.setHours(0, 0, 0, 0);
    return Array.from({ length: 14 }, (_, i) => { const d = new Date(base); d.setDate(base.getDate() + i); return d; });
  }
  // Créneaux de dépôt toutes les 30 min : la prestation doit tenir dans la plage (donc finir avant la pause)
  function creneaux(date, dureeMin) {
    const n = maintenantParis();
    const min = date.toDateString() === n.toDateString() ? n.getHours() + n.getMinutes() / 60 + 0.5 : 0;
    const liste = [];
    HORAIRES[date.getDay()].plages.forEach(([a, b]) => {
      for (let t = a; t + dureeMin / 60 <= b + 1e-9; t += 0.5) if (t >= min) liste.push(t);
    });
    return liste;
  }

  function rendreRdv() {
    const e = rdv.etape;
    $$(".etape", rdv.modale).forEach((s) => { s.hidden = Number(s.dataset.etape) !== e; });
    $("#rdv-titre").textContent = { 1: "Votre projet", 2: "Quel jour passer ?", 3: "Vos coordonnées", 4: "C'est noté" }[e];
    $("#rdv-etape-label").textContent = e <= 3 ? "Étape " + e + " sur 3" : "Dernière étape";
    const prog = $("#rdv-progression");
    prog.setAttribute("aria-valuenow", String(Math.min(e, 3)));
    $("span", prog).style.width = (Math.min(e, 3) / 3) * 100 + "%";
    $("#rdv-pied").hidden = e === 4;
    $("#rdv-retour").hidden = e === 1;
    const suite = $("#rdv-suite");
    suite.textContent = e === 3 ? "Valider" : "Continuer";

    if (e === 1) {
      $("#rdv-categories").innerHTML = reservables.map((c, i) =>
        `<button type="button" class="puce ${i === rdv.categorie ? "actif" : ""}" aria-pressed="${i === rdv.categorie}" data-cat="${i}">${c.categorie}</button>`).join("");
      $("#rdv-prestations").innerHTML = reservables[rdv.categorie].items.map((p) => `
        <button type="button" class="option" role="radio" aria-checked="${rdv.prestation === p}" data-id="${p.id}">
          <b>${p.nom}</b><span class="presta-prix">${prix(p)}</span><small>${p.detail ? p.detail + " · " : ""}${duree(p.duree)}</small>
        </button>`).join("");
      suite.disabled = !rdv.prestation;
      const choisie = $("#rdv-categories .actif");
      if (choisie) choisie.scrollIntoView({ block: "nearest", inline: "center" });
    }
    if (e === 2) {
      const jours = quatorzeJours();
      const libre = (d) => creneaux(d, rdv.prestation.duree).length > 0;
      if (!rdv.jour) rdv.jour = jours.find(libre) || null;
      $("#rdv-jours").innerHTML = jours.map((d, i) => {
        const actif = rdv.jour && d.getTime() === rdv.jour.getTime(), ferme = !libre(d);
        return `<button type="button" class="jour" role="radio" aria-checked="${!!actif}" data-jour="${i}" ${ferme ? "disabled" : ""}
          aria-label="${dateLongue(d)}${ferme ? ", fermé ou complet" : ""}">
          <small>${d.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "")}</small><b>${d.getDate()}</b>
          <small>${ferme ? "fermé" : d.toLocaleDateString("fr-FR", { month: "short" }).replace(".", "")}</small></button>`;
      }).join("");
      const liste = rdv.jour ? creneaux(rdv.jour, rdv.prestation.duree) : [];
      $("#rdv-creneaux").innerHTML = liste.length
        ? liste.map((t) => `<button type="button" class="puce" role="radio" aria-checked="${t === rdv.heure}" data-heure="${t}">${heure(t)}</button>`).join("")
        : `<p class="creneaux-vide">Aucun créneau sur ces deux semaines. Appelez le salon.</p>`;
      suite.disabled = rdv.heure == null;
      const actif = $('#rdv-jours [aria-checked="true"]');
      if (actif) actif.scrollIntoView({ block: "nearest", inline: "center" });
    }
    if (e === 3) {
      const p = rdv.prestation;
      $("#rdv-recap").innerHTML = `
        <div><dt>Prestation</dt><dd>${p.libelle}</dd></div>
        <div><dt>Rubrique</dt><dd>${p.categorie}</dd></div>
        <div><dt>Tarif</dt><dd>${prix(p)}</dd></div>
        <div><dt>Date</dt><dd>${dateLongue(rdv.jour)} à ${heure(rdv.heure)}</dd></div>`;
      suite.disabled = false;
    }
    $("#rdv-choix").textContent = rdv.prestation && e < 3 ? rdv.prestation.nom + (rdv.heure != null && e === 2 ? " · " + heure(rdv.heure) : "") : "";
  }

  // Clics dans la modale (délégation)
  rdv.modale.addEventListener("click", (ev) => {
    const cat = ev.target.closest("[data-cat]");
    if (cat) { rdv.categorie = Number(cat.dataset.cat); rdv.prestation = null; rendreRdv(); return; }
    const opt = ev.target.closest(".option");
    if (opt) { rdv.prestation = TOUTES.find((p) => p.id === opt.dataset.id); rendreRdv(); return; }
    const jour = ev.target.closest("[data-jour]");
    if (jour && !jour.disabled) { rdv.jour = quatorzeJours()[Number(jour.dataset.jour)]; rdv.heure = null; rendreRdv(); return; }
    const cr = ev.target.closest("[data-heure]");
    if (cr) { rdv.heure = Number(cr.dataset.heure); rendreRdv(); }
  });
  $("#rdv-retour").addEventListener("click", () => { rdv.etape = Math.max(1, rdv.etape - 1); rendreRdv(); });

  // Numéro français : 06 12 34 56 78, 0612345678, +33 6 12 34 56 78…
  const TEL_FR = /^(?:\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}$/;
  function validerChamp(id, ok) {
    $("#err-" + id).hidden = ok;
    const champ = $("#rdv-" + id);
    if (ok) champ.removeAttribute("aria-invalid"); else champ.setAttribute("aria-invalid", "true");
    return ok;
  }
  $("#rdv-form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    if (rdv.etape < 3) { if (!$("#rdv-suite").disabled) { rdv.etape++; rendreRdv(); } return; }
    if (rdv.etape !== 3) return;
    const prenom = $("#rdv-prenom").value.trim(), tel = $("#rdv-tel").value.trim();
    const okPrenom = validerChamp("prenom", prenom.length >= 2);
    const okTel = validerChamp("tel", TEL_FR.test(tel));
    if (!okPrenom) { $("#rdv-prenom").focus(); return; }
    if (!okTel) { $("#rdv-tel").focus(); return; }
    const p = rdv.prestation;
    const idee = $("#rdv-idee").value.trim();
    submitBooking({
      prestation: p.nom, categorie: p.categorie, duree: p.duree, prix: p.prix,
      date: dateIso(rdv.jour), heure: heure(rdv.heure), prenom, telephone: tel, idee
    }).then(() => {
      $("#rdv-ok-titre").textContent = "C'est noté, " + prenom + ".";
      const appeler = $("#rdv-appeler"), numero = $("#rdv-numero"), mail = $("#rdv-mail");
      const quand = p.libelle + ", " + dateLongue(rdv.jour) + " à " + heure(rdv.heure) + ". ";
      const piercing = p.categorieId !== "tatouage";
      if (piercing && SALON.planity) {
        // Le vrai canal du piercing : la page Planity
        $("#rdv-ok-texte").textContent = quand + "Bloquez ce créneau sur Planity, la réservation en ligne du piercing.";
        appeler.href = SALON.planity; appeler.target = "_blank"; appeler.rel = "noopener";
        appeler.textContent = "Finaliser sur Planity";
        numero.textContent = SALON.telephone ? "ou au " + SALON.telephone : "";
      } else if (SALON.telephone) {
        $("#rdv-ok-texte").textContent = quand + "Un appel au salon suffit pour confirmer et parler du projet.";
        appeler.href = telLien(); appeler.removeAttribute("target");
        appeler.textContent = "Appeler le salon";
        numero.textContent = SALON.telephone;
      } else {
        $("#rdv-ok-texte").textContent = quand + "Passez au salon pour confirmer.";
        appeler.href = SALON.itineraire; appeler.target = "_blank"; appeler.rel = "noopener";
        appeler.textContent = "Itinéraire vers le salon";
        numero.textContent = "";
      }
      // Le récap prêt à partir par e-mail : c'est le visiteur qui l'envoie, depuis sa propre messagerie
      if (SALON.email) {
        const corps = ["Bonjour,", "", "Je souhaite un rendez-vous : " + p.libelle + " (" + p.categorie + ").",
          "Créneau souhaité : " + dateLongue(rdv.jour) + " à " + heure(rdv.heure) + ".", idee ? "Mon idée : " + idee : "",
          "", prenom, tel].filter((l, k) => l !== "" || k === 1 || k === 5).join("\n");
        mail.href = "mailto:" + SALON.email + "?subject=" + encodeURIComponent("Demande de rendez-vous") + "&body=" + encodeURIComponent(corps);
        mail.hidden = false;
      } else { mail.hidden = true; }
      rdv.etape = 4;
      rendreRdv();
    });
  });

  // Tous les boutons « Rendez-vous » du site
  $$("[data-rdv]").forEach((b) => b.addEventListener("click", () => ouvrirRdv()));

  /* ---------- 11. Modales simples et apparition au défilement ---------- */
  $("#btn-mentions").addEventListener("click", () => $("#modale-mentions").showModal());
  $$("dialog").forEach((d) => {
    $$("[data-fermer]", d).forEach((b) => b.addEventListener("click", () => d.close()));
    // Clic sur le fond : ferme la modale
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  });

  // Les blocs .revele sont visibles par défaut : l'animation n'est qu'un plus
  if ("IntersectionObserver" in window && !mouvementReduit) {
    const obs = new IntersectionObserver((entrees) => entrees.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("vu");
      obs.unobserve(en.target);
    }), { threshold: 0.12 });
    $$(".revele").forEach((el) => obs.observe(el));
  } else {
    // Sans animation : tout est affiché dans son état final (titres encrés compris)
    $$(".revele").forEach((el) => el.classList.add("vu"));
  }
})();
