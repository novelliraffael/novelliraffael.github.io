/* =========================================================
   EDEN ROUGE COIFFURE : interactions
   Lit les données de js/data.js (SALON, HORAIRES, CARTE, EQUIPE…).
   Sommaire :
   1. Outils                       7. Carte, équipe, galerie
   2. Dessins de secours           8. Avis, FAQ, contact, plan
   3. En-tête, menu, bande         9. Indicateur Ouvert / Fermé
   4. Photos                      10. Rendez-vous (modale 3 étapes)
   5. Le rituel du bac            11. Modales, apparition au défilement
   6. Simulateur de longueur, coup de brushing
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
    p.libelle = p.nom + (p.niveau ? " · " + NIVEAUX[p.niveau].toLowerCase() : "");
    TOUTES.push(p);
  }));

  /* ---------- 2. Dessins de secours ----------
     Si une photo ne se charge pas, un dessin du même sujet la remplace :
     "facade", "miroir", "bacs" ou "produits". */
  function dessin(type) {
    const debut = `<svg class="dessin" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="`;
    if (type === "facade") {
      let raies = "";
      for (let y = 22; y < 62; y += 5) raies += `<rect y="${y}" width="300" height="1.4" fill="#B9B4BC"/>`;
      return debut + `Dessin de la devanture d'Eden Rouge"><rect width="300" height="200" fill="#ECEAE7"/>
        <rect y="18" width="300" height="48" fill="#D9D6DA"/>${raies}
        <text x="150" y="52" text-anchor="middle" font-family="'Cormorant Garamond', Georgia, serif" font-weight="600" font-size="27" fill="#2A2730">Eden R<tspan fill="#C1121F">o</tspan>uge</text>
        <rect x="14" y="72" width="104" height="106" fill="#2F2B33"/><rect x="186" y="72" width="100" height="106" fill="#2F2B33"/>
        <rect x="124" y="72" width="56" height="106" fill="#FFFFFF"/><rect x="142" y="80" width="30" height="98" fill="#3A3640"/>
        <text x="133" y="130" text-anchor="middle" font-family="'Cormorant Garamond', Georgia, serif" font-weight="600" font-size="11" fill="#2A2730">ER</text>
        <g>${[0, 1, 2].map((r) => [0, 1, 2, 3, 4, 5].map((c) => `<rect x="${22 + c * 15}" y="${84 + r * 30}" width="9" height="20" rx="2" fill="${["#C1121F", "#E7B7A5", "#3E7C7B", "#D9C27A", "#8E6BBF", "#F2F0EE"][(c + r) % 6]}"/>`).join("")).join("")}</g>
        <rect y="178" width="300" height="22" fill="#B8B3AE"/></svg>`;
    }
    if (type === "bacs") {
      return debut + `Dessin des bacs à shampooing sous leurs arcs de lumière"><defs><radialGradient id="db"><stop offset="0" stop-color="#CDBBFF" stop-opacity=".9"/><stop offset="1" stop-color="#CDBBFF" stop-opacity="0"/></radialGradient></defs>
        <rect width="300" height="200" fill="#E9E6EC"/><rect y="150" width="300" height="50" fill="#F7F6F4"/>
        ${[50, 150, 250].map((x) => `<circle cx="${x}" cy="92" r="62" fill="url(#db)"/><path d="M${x - 34} 150V96a34 34 0 0 1 68 0v54" fill="none" stroke="#B9A2FF" stroke-width="11" stroke-linecap="round"/><path d="M${x - 24} 150v-34q24-16 48 0v34Z" fill="#1E1D21"/>`).join("")}</svg>`;
    }
    if (type === "produits") {
      const tons = ["#C1121F", "#E7B7A5", "#3E7C7B", "#D9C27A", "#8E6BBF", "#F2F0EE", "#E58A6B", "#5E8FB5"];
      let flacons = "";
      for (let r = 0; r < 3; r++) for (let c = 0; c < 15; c++) flacons += `<rect x="${18 + c * 18}" y="${34 + r * 54 - (c * 7 + r * 3) % 9}" width="10" height="${28 + (c * 7 + r * 3) % 9}" rx="2.500" fill="${tons[(c * 3 + r * 5) % 8]}"/>`;
      return debut + `Dessin des étagères de produits de soin"><rect width="300" height="200" fill="#EFEDEA"/>${flacons}
        ${[62, 116, 170].map((y) => `<rect x="10" y="${y}" width="280" height="4" fill="#A39686"/>`).join("")}</svg>`;
    }
    // "miroir" : un poste de coiffage
    return debut + `Dessin d'un poste de coiffage devant son miroir"><rect width="300" height="200" fill="#EFEDEA"/><rect y="158" width="300" height="42" fill="#FAF9F7"/>
      <rect x="92" y="18" width="116" height="140" fill="#DDE3E6" stroke="#A39686" stroke-width="5"/><path d="M104 150 150 26h22L126 150Z" fill="#FFFFFF" opacity=".55"/>
      <rect x="60" y="150" width="180" height="8" fill="#A39686"/>
      <path d="M124 176c0-30 8-44 26-44s26 14 26 44Z" fill="#1E1D21"/><rect x="146" y="176" width="8" height="18" fill="#8D8A90"/><rect x="128" y="192" width="44" height="4" rx="2" fill="#8D8A90"/></svg>`;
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

  /* ---------- 4. Photos ----------
     Chaque photo a un plan B : un dessin (attribut data-secours), ou bien
     le bloc porteur de [data-facultatif] est retiré. Jamais de cadre vide. */
  const balisePhoto = (p, extra = "") =>
    `<img class="photo" src="${p.src}" alt="${p.alt || ""}" referrerpolicy="no-referrer" decoding="async" ${p.secours ? `data-secours="${p.secours}"` : ""} ${extra}>`;

  function photoEnEchec(img) {
    const bloc = img.closest("[data-facultatif]");
    if (bloc) { bloc.remove(); return; }
    const parent = img.parentElement;
    if (!parent) return;
    const legende = parent.querySelector("figcaption");
    img.outerHTML = dessin(img.dataset.secours);
    if (legende) parent.appendChild(legende);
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
  $("#photo-salon").innerHTML = balisePhoto(PHOTOS.salon, 'loading="lazy"') + "<figcaption>L'espace coiffage, face aux miroirs.</figcaption>";
  $("#photo-bacs").innerHTML = balisePhoto({ src: PHOTOS.bacs.src, alt: PHOTOS.bacs.alt }, 'loading="lazy"') + "<figcaption>Les vrais bacs du salon, sous leurs arcs.</figcaption>";

  /* ---------- 5. Le rituel du bac ----------
     Trente secondes de respiration guidée sous un arc de lumière :
     4 secondes d'inspiration, 6 d'expiration. L'arc et le halo suivent
     le souffle (animation CSS), le texte et le décompte sont pilotés ici.
     Avec « mouvement réduit », seuls le texte et le décompte changent. */
  (function initRituel() {
    const section = $("#rituel"), bouton = $("#rituel-go"), consigne = $("#rituel-consigne"), decompte = $("#arc-decompte");
    const DUREE = 30, CYCLE = 10, INSPIRE = 4;
    let minuteur = null, debut = 0;

    function arreter(message) {
      clearInterval(minuteur); minuteur = null;
      section.classList.remove("allume");
      bouton.setAttribute("aria-pressed", "false");
      bouton.textContent = message ? "Recommencer" : "Allumer la lumière";
      decompte.textContent = "";
      consigne.textContent = message || "Prêt quand vous l'êtes.";
    }
    function tic() {
      const t = (performance.now() - debut) / 1000;
      if (t >= DUREE) { arreter("Voilà. Au salon, ça dure tout le shampooing."); return; }
      const phase = t % CYCLE < INSPIRE ? "Inspirez…" : "Soufflez doucement…";
      if (consigne.textContent !== phase) consigne.textContent = phase;
      decompte.textContent = String(Math.ceil(DUREE - t));
    }
    bouton.addEventListener("click", () => {
      if (minuteur) { arreter(); return; }
      debut = performance.now();
      section.classList.add("allume");
      bouton.setAttribute("aria-pressed", "true");
      bouton.textContent = "Éteindre";
      tic();
      minuteur = setInterval(tic, 200);
    });
  })();

  /* ---------- 6. Simulateur de longueur ----------
     Le curseur allonge les cheveux d'une silhouette vue de dos. Selon la
     longueur (courts, mi-longs, longs), on affiche les vrais tarifs de la
     catégorie correspondante dans CARTE. */
  (function initSimulateur() {
    const curseur = $("#simu-curseur"), cheveux = $("#simu-cheveux");
    const ZONES = [
      { id: "court", nom: "courts", definition: "Au-dessus de la base du cou.", de: 0, a: 33, y0: 130, y1: 164 },
      { id: "milong", nom: "mi-longs", definition: "Entre la base du cou et les épaules.", de: 34, a: 66, y0: 172, y1: 222 },
      { id: "long", nom: "longs", definition: "Sous les épaules.", de: 67, a: 100, y0: 232, y1: 290 }
    ];
    let zone = null;
    function maj() {
      const v = Number(curseur.value);
      const z = ZONES.find((x) => v <= x.a);
      const y = z.y0 + ((v - z.de) / (z.a - z.de)) * (z.y1 - z.y0);
      const e = (y - 108) * 0.09; // les cheveux s'évasent un peu en s'allongeant
      cheveux.setAttribute("d", `M62 110C56 30 184 30 178 110L${(180 + e).toFixed(1)} ${y.toFixed(1)}Q120 ${(y + 16).toFixed(1)} ${(60 - e).toFixed(1)} ${y.toFixed(1)}Z`);
      if (z === zone) return;
      zone = z;
      $("#simu-nom").textContent = z.nom;
      $("#simu-definition").textContent = z.definition;
      curseur.setAttribute("aria-valuetext", "Cheveux " + z.nom);
      const cat = CARTE.find((c) => c.id === z.id);
      const liste = $("#simu-prix");
      liste.innerHTML = cat ? cat.items.map((p) =>
        `<li><span>${p.nom}${p.niveau ? `<small>${NIVEAUX[p.niveau]}</small>` : ""}</span><b>${prix(p)}</b></li>`).join("") : "";
      liste.classList.remove("change"); void liste.offsetWidth; liste.classList.add("change");
    }
    curseur.addEventListener("input", maj);
    $("#simu-rdv").addEventListener("click", () => ouvrirRdv({ categorie: zone.id }));
    maj();
  })();

  /* ---------- Le coup de brushing ----------
     Une chevelure ondulée dessinée dans un canvas. Les mèches proches du
     curseur (ou du doigt) se lissent. Quand tout est lisse, la phrase change,
     puis les ondulations reviennent. */
  (function initMeches() {
    const toile = $("#meches-toile"), phrase = $("#meches-phrase");
    if (!toile.getContext) return;
    const ctx = toile.getContext("2d");
    const TONS = ["#2B211D", "#4A342A", "#6B4A36", "#3A2A23", "#8A6446", "#2B211D", "#B48A5E"];
    let meches = [], L = 0, H = 0, visible = false, boucle = null, lisses = false, t = 0;

    function taille() {
      const r = window.devicePixelRatio || 1;
      L = toile.clientWidth; H = toile.clientHeight;
      toile.width = L * r; toile.height = H * r;
      ctx.setTransform(r, 0, 0, r, 0, 0);
      meches = [];
      for (let x = -10, i = 0; x < L + 10; x += 6, i++) meches.push({ x, phase: i * 0.55, amp: 1, cible: 1, ton: TONS[i % TONS.length], larg: 2 + (i % 3) });
      dessiner();
    }
    function dessiner() {
      ctx.clearRect(0, 0, L, H);
      meches.forEach((m) => {
        m.amp += (m.cible - m.amp) * 0.12;
        ctx.beginPath();
        for (let y = -4; y <= H + 4; y += 8) {
          const x = m.x + Math.sin(y * 0.05 + m.phase + t) * 13 * m.amp * (0.35 + y / H);
          if (y < 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = m.ton; ctx.lineWidth = m.larg; ctx.lineCap = "round"; ctx.stroke();
      });
    }
    function tour() {
      t += 0.012;
      dessiner();
      boucle = visible ? requestAnimationFrame(tour) : null;
    }
    function lisser(e) {
      const x = e.clientX - toile.getBoundingClientRect().left;
      meches.forEach((m) => { if (Math.abs(m.x - x) < 44) m.cible = 0; });
      if (mouvementReduit) { meches.forEach((m) => { m.amp = m.cible; }); dessiner(); }
      if (!lisses && meches.every((m) => m.cible === 0)) {
        lisses = true;
        phrase.textContent = "Brushing terminé. Pas un cheveu qui dépasse.";
        setTimeout(() => {
          meches.forEach((m) => { m.cible = 1; });
          if (mouvementReduit) { meches.forEach((m) => { m.amp = 1; }); dessiner(); }
          lisses = false;
          phrase.textContent = "Passez la main dans les cheveux : ils se lissent.";
        }, 3500);
      }
    }
    toile.addEventListener("pointermove", lisser);
    toile.addEventListener("pointerdown", lisser);
    window.addEventListener("resize", taille);
    taille();
    if (!mouvementReduit && "IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => {
        visible = en.isIntersecting;
        if (visible && !boucle) boucle = requestAnimationFrame(tour);
      }).observe(toile);
    }
  })();

  /* ---------- 7. Carte, équipe, galerie ---------- */
  (function initCarte() {
    const onglets = $("#onglets"), liste = $("#carte-liste");
    onglets.innerHTML = CARTE.map((c, i) =>
      `<button type="button" class="onglet" role="tab" aria-selected="${i === 0}" data-i="${i}">${c.categorie}</button>`).join("");
    function afficher(i) {
      const cat = CARTE[i], reservable = cat.id !== "soin";
      liste.innerHTML = `<p class="carte-intro">${cat.intro}</p><ul>` + cat.items.map((p) => `
        <li class="ligne-presta">
          <span class="presta-nom">${p.nom}${p.niveau ? `<small>${NIVEAUX[p.niveau]}</small>` : ""}</span>
          <span class="presta-duree">${duree(p.duree)}</span>
          <span class="presta-prix">${prix(p)}</span>
          ${reservable ? `<button type="button" class="presta-rdv" data-presta="${p.id}" aria-label="Réserver : ${p.libelle}">Réserver</button>` : ""}
        </li>`).join("") + "</ul>";
      $$("[role=tab]", onglets).forEach((b, j) => b.setAttribute("aria-selected", String(j === i)));
      liste.classList.remove("change"); void liste.offsetWidth; liste.classList.add("change");
    }
    onglets.addEventListener("click", (e) => { const b = e.target.closest("[role=tab]"); if (b) afficher(Number(b.dataset.i)); });
    liste.addEventListener("click", (e) => { const b = e.target.closest("[data-presta]"); if (b) ouvrirRdv({ prestation: b.dataset.presta }); });
    afficher(0);
    $("#note-carte").textContent = NOTE_CARTE;
  })();

  if (EQUIPE.length) {
    $("#equipe").hidden = false;
    $("#equipe-liste").innerHTML = EQUIPE.map((m) => {
      const sous = m.role || (m.niveau ? NIVEAUX[m.niveau] : "");
      return `<li><b>${m.prenom}</b>${sous ? `<span>${sous}</span>` : ""}</li>`;
    }).join("");
  }

  (function initGalerie() {
    const g = $("#galerie-piste");
    g.innerHTML = PHOTOS.galerie.map((p, i) => `
      <figure class="vue"><div class="vue-image">${balisePhoto(p, 'loading="lazy"')}</div>
        <figcaption><span>${String(i + 1).padStart(2, "0")}</span>${p.legende}</figcaption></figure>`).join("");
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
    const milliers = (n) => n.toLocaleString("fr-FR");
    const sources = AVIS.sources.filter((s) => s.note && s.nombre);
    if (!sources.length) { $("#avis-notes").remove(); }
    else {
      const p = sources[0];
      $("#avis-titre").textContent = virgule(p.note) + " sur 5, après " + milliers(p.nombre) + " avis";
      $("#avis-notes").innerHTML = sources.map((s) => `
        <a class="source" href="${s.lien}" target="_blank" rel="noopener">
          <strong>${virgule(s.note)}<small>/5</small></strong>
          <span>${milliers(s.nombre)} ${s.detail}<br>sur ${s.nom} →</span></a>`).join("") +
        `<div class="barres">${AVIS.detail.map((n) => `
          <div class="barre"><span>${n.label}</span><b>${virgule(n.note)}</b><i><u style="width:${(n.note / 5) * 100}%"></u></i></div>`).join("")}
          <p class="petit">Notes détaillées : ${p.nom}.</p></div>` +
        (AVIS.extrait ? `<blockquote><p>«&nbsp;${AVIS.extrait}…&nbsp;»</p><footer>${AVIS.extraitSource}</footer></blockquote>` : "");
      const note = $("#hero-note");
      note.innerHTML = `<b>${virgule(p.note)}/5</b> · ${milliers(p.nombre)} avis ${p.nom}`;
      note.hidden = false;
    }
    $("#avis-resume").innerHTML = AVIS.resume.map((r, i) =>
      `<div class="point-fort revele"><span class="num">${String(i + 1).padStart(2, "0")}</span><h3>${r.titre}</h3><p>${r.texte}</p></div>`).join("");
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
    lignes.push("Téléphone : " + SALON.telephone);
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
  const reservables = CARTE.filter((c) => c.id !== "soin"); // les soins s'ajoutent à un forfait, sur place
  const rdv = { modale: $("#modale-rdv"), etape: 1, categorie: 0, prestation: null, jour: null, heure: null };

  /* Envoi de la demande de rendez-vous.
     Pour l'instant : RIEN n'est envoyé. La cliente finalise sur Planity (ou par téléphone).
     TODO (V2) : brancher ici la vraie réservation, par exemple
       return fetch("/api/rendez-vous", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then((r) => r.json());
     ou l'API partenaire de Planity si le salon y a accès.
     `data` contient : prestation, categorie, niveau ("equipe", "expert" ou null), duree (min),
     prix (nombre ou ""), date ("AAAA-MM-JJ"), heure ("14h30"), prenom, telephone. */
  function submitBooking(data) {
    return Promise.resolve({ ok: true, data });
  }

  function ouvrirRdv(options = {}) {
    fermerMenu();
    rdv.etape = 1; rdv.jour = null; rdv.heure = null; rdv.prestation = null;
    if (options.prestation) {
      const p = TOUTES.find((x) => x.id === options.prestation);
      if (p) { rdv.prestation = p; rdv.categorie = Math.max(0, reservables.findIndex((c) => c.categorie === p.categorie)); rdv.etape = 2; }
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
    $("#rdv-titre").textContent = { 1: "Que souhaitez-vous ?", 2: "Quel jour vous arrange ?", 3: "Vos coordonnées", 4: "Presque fini" }[e];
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
        `<button type="button" class="puce ${i === rdv.categorie ? "actif" : ""}" aria-pressed="${i === rdv.categorie}" data-cat="${i}">${c.categorie.replace("Femme · cheveux ", "Femme, ")}</button>`).join("");
      $("#rdv-prestations").innerHTML = reservables[rdv.categorie].items.map((p) => `
        <button type="button" class="option" role="radio" aria-checked="${rdv.prestation === p}" data-id="${p.id}">
          <b>${p.nom}</b><span class="presta-prix">${prix(p)}</span><small>${p.niveau ? NIVEAUX[p.niveau] + " · " : ""}${duree(p.duree)}</small>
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
        <div><dt>Pour</dt><dd>${p.categorie}</dd></div>
        <div><dt>Durée</dt><dd>${duree(p.duree)}</dd></div>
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
    submitBooking({
      prestation: p.nom, categorie: p.categorie, niveau: p.niveau || null, duree: p.duree, prix: p.prix,
      date: dateIso(rdv.jour), heure: heure(rdv.heure), prenom, telephone: tel
    }).then(() => {
      $("#rdv-ok-titre").textContent = "C'est presque fait, " + prenom + ".";
      const appeler = $("#rdv-appeler"), numero = $("#rdv-numero");
      const quand = p.libelle + ", " + dateLongue(rdv.jour) + " à " + heure(rdv.heure) + ". ";
      if (SALON.planity) {
        // Le vrai canal du salon : sa page Planity
        $("#rdv-ok-texte").textContent = quand + "Choisissez ce créneau et votre coiffeur sur Planity pour le bloquer.";
        appeler.href = SALON.planity; appeler.target = "_blank"; appeler.rel = "noopener";
        appeler.textContent = "Finaliser sur Planity";
        numero.textContent = SALON.telephone ? "ou au " + SALON.telephone : "";
      } else if (SALON.telephone) {
        $("#rdv-ok-texte").textContent = quand + "Un appel au salon suffit pour bloquer ce créneau.";
        appeler.href = telLien(); appeler.removeAttribute("target");
        appeler.textContent = "Appeler le salon pour confirmer";
        numero.textContent = SALON.telephone;
      } else {
        $("#rdv-ok-texte").textContent = quand + "Passez au salon pour confirmer.";
        appeler.href = SALON.itineraire; appeler.target = "_blank"; appeler.rel = "noopener";
        appeler.textContent = "Itinéraire vers le salon";
        numero.textContent = "";
      }
      rdv.etape = 4;
      rendreRdv();
    });
  });

  // Tous les boutons « Réserver » du site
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
  }
})();
