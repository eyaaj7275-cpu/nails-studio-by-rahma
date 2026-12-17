const NUM_WHATSAPP = "21655601072";
const ADRESSE_STUDIO = "La Soukra, près de Jump Park, Tunisie";
const LIEN_LOCALISATION = "https://www.google.com/maps/search/?api=1&query=Jump+Park+La+Soukra+Tunisia";
const CLE_HISTORIQUE = "nail_studio_rahma_soukra_historique_v6";
const CLE_MODE = "nail_studio_rahma_soukra_mode_v6";

const PRESTATIONS = [
  {
    id: "gel_capsule",
    nom: "Gel capsule + vernis permanent",
    duree: "1h30",
    normal: 30,
    promo: 25
  },
  {
    id: "cil_a_cil",
    nom: "Cil à cil",
    duree: "1h15",
    normal: 25,
    promo: 15
  },
  {
    id: "vernis_pieds",
    nom: "Vernis permanent pieds",
    duree: "45 min",
    normal: 20,
    promo: 10
  },
  {
    id: "soin_pieds",
    nom: "Soin des pieds",
    duree: "1h00",
    normal: 30,
    promo: null
  },
  {
    id: "soin_mains",
    nom: "Soin des mains",
    duree: "45 min",
    normal: 20,
    promo: null
  }
];

let estPromo = localStorage.getItem(CLE_MODE) === "promo";
let selections = new Set();
let heureChoisie = "";
let historique = chargerHistorique();
let texteReservation = "";

function chargerHistorique() {
  try {
    const donnees = JSON.parse(localStorage.getItem(CLE_HISTORIQUE));
    return Array.isArray(donnees) ? donnees : [];
  } catch {
    return [];
  }
}

function echapperHtml(texte) {
  const div = document.createElement("div");
  div.textContent = texte;
  return div.innerHTML;
}

// Initialisation des liens Localisation & WhatsApp direct
function initialiserLiens() {
  const msgAccueil = encodeURIComponent(
    `Bonjour Nail Studio by Rahma (@nailstudiobyrahma) à ${ADRESSE_STUDIO}, je souhaite prendre rendez-vous.`
  );
  const urlWhatsappDirect = `https://wa.me/${NUM_WHATSAPP}?text=${msgAccueil}`;

  document.querySelectorAll("#lienHeroMaps, #lienCarteMaps, #lienFooterMaps").forEach((lien) => {
    lien.href = LIEN_LOCALISATION;
  });

  const lienDirectWa = document.getElementById("lienDirectWa");
  if (lienDirectWa) {
    lienDirectWa.href = urlWhatsappDirect;
  }

  const texteAdresse = document.getElementById("texteAdresse");
  if (texteAdresse) {
    texteAdresse.textContent = `${ADRESSE_STUDIO} — Rendez-vous confirmés par message direct.`;
  }

  const lienFooterMaps = document.getElementById("lienFooterMaps");
  if (lienFooterMaps) {
    lienFooterMaps.textContent = ADRESSE_STUDIO;
  }
}

// Carrousel Multi-Slides
const pisteCarrousel = document.getElementById("pisteCarrousel");
const totalDiapos = pisteCarrousel ? pisteCarrousel.children.length : 0;
const indicateursPoints = document.getElementById("indicateursPoints");
const btnPrecedent = document.getElementById("btnPrecedent");
const btnSuivant = document.getElementById("btnSuivant");
const btnAutoSlide = document.getElementById("btnAutoSlide");

let diapoActuelle = 0;
let autoDefilement = true;
let intervalleSlide = null;

function construirePoints() {
  if (!indicateursPoints || totalDiapos === 0) return;
  indicateursPoints.innerHTML = "";

  for (let i = 0; i < totalDiapos; i++) {
    const point = document.createElement("button");
    point.type = "button";
    point.className = "point-diapo";
    point.setAttribute("aria-label", `Aller à la diapositive ${i + 1}`);
    point.addEventListener("click", () => {
      afficherDiapo(i);
      reinitialiserAutoSlide();
    });
    indicateursPoints.appendChild(point);
  }
}

function afficherDiapo(index) {
  if (!pisteCarrousel || totalDiapos === 0) return;
  diapoActuelle = ((index % totalDiapos) + totalDiapos) % totalDiapos;
  pisteCarrousel.style.transform = `translateX(-${diapoActuelle * 100}%)`;

  if (indicateursPoints) {
    const points = indicateursPoints.querySelectorAll(".point-diapo");
    points.forEach((pt, idx) => pt.classList.toggle("actif", idx === diapoActuelle));
  }
}

function stopperAutoSlide() {
  if (intervalleSlide !== null) {
    clearInterval(intervalleSlide);
    intervalleSlide = null;
  }
}

function lancerAutoSlide() {
  stopperAutoSlide();
  if (!autoDefilement || totalDiapos <= 1) return;
  intervalleSlide = setInterval(() => {
    afficherDiapo(diapoActuelle + 1);
  }, 4500);
}

function reinitialiserAutoSlide() {
  if (autoDefilement) lancerAutoSlide();
}

if (btnPrecedent) {
  btnPrecedent.addEventListener("click", () => {
    afficherDiapo(diapoActuelle - 1);
    reinitialiserAutoSlide();
  });
}

if (btnSuivant) {
  btnSuivant.addEventListener("click", () => {
    afficherDiapo(diapoActuelle + 1);
    reinitialiserAutoSlide();
  });
}

if (btnAutoSlide) {
  btnAutoSlide.addEventListener("click", () => {
    autoDefilement = !autoDefilement;
    btnAutoSlide.textContent = autoDefilement ? "⏸ Auto : Activé" : "▶ Auto : Pause";
    if (autoDefilement) lancerAutoSlide();
    else stopperAutoSlide();
  });
}

if (pisteCarrousel) {
  pisteCarrousel.addEventListener("mouseenter", stopperAutoSlide);
  pisteCarrousel.addEventListener("mouseleave", () => {
    if (autoDefilement) lancerAutoSlide();
  });
}

document.querySelectorAll(".bouton-choisir-diapo").forEach((btn) => {
  btn.addEventListener("click", () => {
    const serviceId = btn.dataset.service;
    if (serviceId) {
      selections.add(serviceId);
      masquerErreur();
      rendreServices();
      rendreRecap();
      const sectionTarifs = document.getElementById("tarifs");
      if (sectionTarifs) {
        sectionTarifs.scrollIntoView({ behavior: "smooth" });
      }
    }
  });
});

// Tarifs & Mode Promo
const btnNormal = document.getElementById("btnNormal");
const btnPromo = document.getElementById("btnPromo");
const bandeauOffre = document.getElementById("bandeauOffre");
const badgeHero = document.getElementById("badgeHero");
const sousTitreHero = document.getElementById("sousTitreHero");
const modeRecap = document.getElementById("modeRecap");
const grilleServices = document.getElementById("grilleServices");
const pastilleTotal = document.getElementById("pastilleTotal");
const detailsSelection = document.getElementById("detailsSelection");
const montantTotal = document.getElementById("montantTotal");

function obtenirTarif(prestation) {
  return estPromo && prestation.promo !== null ? prestation.promo : prestation.normal;
}

function appliquerModeTarif(promoActif) {
  estPromo = Boolean(promoActif);
  localStorage.setItem(CLE_MODE, estPromo ? "promo" : "normal");

  document.body.classList.toggle("theme-promo", estPromo);
  if (btnNormal) btnNormal.classList.toggle("actif", !estPromo);
  if (btnPromo) btnPromo.classList.toggle("actif", estPromo);
  if (bandeauOffre) bandeauOffre.classList.toggle("cache", !estPromo);

  if (badgeHero) {
    badgeHero.textContent = estPromo ? "Offre Fin d'Année" : "Tarifs Normaux";
  }
  if (sousTitreHero) {
    sousTitreHero.textContent = estPromo
      ? "Remises actives : Gel capsule (25 DT), Cil à cil (15 DT), Vernis pieds (10 DT)."
      : "Gel capsule, cil à cil, vernis permanent et soins mains & pieds.";
  }
  if (modeRecap) {
    modeRecap.textContent = estPromo ? "Formule : Offre Fin d'Année" : "Formule : Tarifs Normaux";
  }

  rendreServices();
  rendreRecap();
}

if (btnNormal) btnNormal.addEventListener("click", () => appliquerModeTarif(false));
if (btnPromo) btnPromo.addEventListener("click", () => appliquerModeTarif(true));

function rendreServices() {
  if (!grilleServices) return;
  grilleServices.innerHTML = "";

  PRESTATIONS.forEach((prestation) => {
    const tarifActif = obtenirTarif(prestation);
    const aRemise = estPromo && prestation.promo !== null;
    const estSelectionne = selections.has(prestation.id);

    const carte = document.createElement("button");
    carte.type = "button";
    carte.className = `carte-service${estSelectionne ? " selectionne" : ""}`;
    carte.setAttribute("aria-pressed", String(estSelectionne));

    carte.innerHTML = `
      <div class="haut-carte">
        <div>
          <span class="titre-service">${echapperHtml(prestation.nom)}</span>
          <div class="texte-discret">${echapperHtml(prestation.duree)}</div>
        </div>
        <span class="badge-choix">${estSelectionne ? "Ajouté ✓" : "Choisir"}</span>
      </div>
      <div class="ligne-tarif">
        ${aRemise ? `<span class="ancien-tarif">${prestation.normal} DT</span>` : ""}
        <span class="tarif-actif">${tarifActif} DT</span>
      </div>
    `;

    carte.addEventListener("click", () => {
      if (selections.has(prestation.id)) {
        selections.delete(prestation.id);
      } else {
        selections.add(prestation.id);
      }
      masquerErreur();
      rendreServices();
      rendreRecap();
    });

    grilleServices.appendChild(carte);
  });
}

function rendreRecap() {
  const choisies = PRESTATIONS.filter((p) => selections.has(p.id));
  const nb = choisies.length;

  if (detailsSelection) {
    detailsSelection.innerHTML = "";
    if (!nb) {
      detailsSelection.innerHTML = `<p class="texte-discret">Sélectionnez une ou plusieurs prestations.</p>`;
    } else {
      choisies.forEach((p) => {
        const prix = obtenirTarif(p);
        const ligne = document.createElement("div");
        ligne.className = "item-recap";
        ligne.innerHTML = `<span>${echapperHtml(p.nom)}</span><strong>${prix} DT</strong>`;
        detailsSelection.appendChild(ligne);
      });
    }
  }

  const total = choisies.reduce((somme, p) => somme + obtenirTarif(p), 0);
  if (montantTotal) montantTotal.textContent = `${total} DT`;
  if (pastilleTotal) {
    pastilleTotal.textContent = nb > 0 ? `${nb} service(s) • Total : ${total} DT` : "Total : 0 DT";
  }
}

// Formulaire de Réservation & WhatsApp
const formulaireResa = document.getElementById("formulaireResa");
const dateChoisie = document.getElementById("dateChoisie");
const heuresBtns = document.querySelectorAll(".heure-btn");
const messageErreur = document.getElementById("messageErreur");
const zoneValidation = document.getElementById("zoneValidation");
const apercuReservation = document.getElementById("apercuReservation");
const boutonWhatsapp = document.getElementById("boutonWhatsapp");
const boutonCopier = document.getElementById("boutonCopier");
const confirmationCopie = document.getElementById("confirmationCopie");

const aujourdHui = new Date().toISOString().split("T")[0];
if (dateChoisie) {
  dateChoisie.min = aujourdHui;
  dateChoisie.value = aujourdHui;
}

heuresBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    heuresBtns.forEach((b) => b.classList.remove("actif"));
    btn.classList.add("actif");
    heureChoisie = btn.dataset.time || "";
    masquerErreur();
  });
});

function afficherErreur(message) {
  if (!messageErreur) return;
  messageErreur.textContent = message;
  messageErreur.classList.remove("cache");
}

function masquerErreur() {
  if (!messageErreur) return;
  messageErreur.textContent = "";
  messageErreur.classList.add("cache");
}

if (formulaireResa) {
  formulaireResa.addEventListener("submit", (e) => {
    e.preventDefault();

    const champNom = document.getElementById("nomComplet");
    const champTel = document.getElementById("telephone");
    const champRemarques = document.getElementById("remarques");

    const nom = champNom ? champNom.value.trim() : "";
    const tel = champTel ? champTel.value.trim() : "";
    const date = dateChoisie ? dateChoisie.value : "";
    const remarques = champRemarques ? champRemarques.value.trim() : "";

    if (selections.size === 0) {
      afficherErreur("Veuillez choisir au moins une prestation.");
      return;
    }
    if (!nom || !tel) {
      afficherErreur("Veuillez saisir votre nom complet et votre numéro de téléphone.");
      return;
    }
    if (!date || !heureChoisie) {
      afficherErreur("Veuillez sélectionner une date et une heure.");
      return;
    }
    if (date < aujourdHui) {
      afficherErreur("Veuillez choisir une date à partir d'aujourd'hui.");
      return;
    }

    masquerErreur();

    const choisies = PRESTATIONS.filter((p) => selections.has(p.id));
    const total = choisies.reduce((somme, p) => somme + obtenirTarif(p), 0);
    const listeDetail = choisies.map((p) => `${p.nom} (${obtenirTarif(p)} DT)`).join(", ");
    const formule = estPromo ? "Offre Fin d'Année" : "Tarifs Normaux";
    const servicesResume = choisies.map((p) => p.nom).join(" + ");

    const enregistrement = {
      id: Date.now(),
      nom,
      tel,
      date,
      heure: heureChoisie,
      prestations: servicesResume,
      total: `${total} DT`,
      formule
    };

    historique.unshift(enregistrement);
    historique = historique.slice(0, 12);
    localStorage.setItem(CLE_HISTORIQUE, JSON.stringify(historique));
    rendreHistorique();

    texteReservation = [
      "Bonjour Nail Studio by Rahma (@nailstudiobyrahma) !",
      `Demande de réservation (${formule}) :`,
      `• Nom : ${nom}`,
      `• Téléphone : ${tel}`,
      `• Lieu : ${ADRESSE_STUDIO}`,
      `• Prestations : ${listeDetail}`,
      `• Date & Heure : ${date} à ${heureChoisie}`,
      `• Total : ${total} DT`,
      remarques ? `• Remarques : ${remarques}` : null
    ]
      .filter(Boolean)
      .join("\n");

    if (apercuReservation) {
      apercuReservation.textContent = `${nom} • ${servicesResume} • ${date} à ${heureChoisie} • ${total} DT`;
    }
    if (boutonWhatsapp) {
      boutonWhatsapp.href = `https://wa.me/${NUM_WHATSAPP}?text=${encodeURIComponent(texteReservation)}`;
    }
    if (confirmationCopie) {
      confirmationCopie.classList.add("cache");
    }
    if (zoneValidation) {
      zoneValidation.classList.remove("cache");
    }
  });
}

if (boutonCopier) {
  boutonCopier.addEventListener("click", async () => {
    if (!texteReservation) return;
    try {
      await navigator.clipboard.writeText(texteReservation);
      if (confirmationCopie) confirmationCopie.classList.remove("cache");
    } catch {
      alert(texteReservation);
    }
  });
}

// Historique Local
const compteurHistorique = document.getElementById("compteurHistorique");
const grilleHistorique = document.getElementById("grilleHistorique");
const boutonEffacer = document.getElementById("boutonEffacer");

if (boutonEffacer) {
  boutonEffacer.addEventListener("click", () => {
    historique = [];
    localStorage.removeItem(CLE_HISTORIQUE);
    rendreHistorique();
  });
}

function rendreHistorique() {
  if (compteurHistorique) {
    compteurHistorique.textContent = String(historique.length);
  }
  if (!grilleHistorique) return;

  grilleHistorique.innerHTML = "";
  if (!historique.length) {
    grilleHistorique.innerHTML = `<p class="texte-discret">Aucune réservation enregistrée pour le moment.</p>`;
    return;
  }

  historique.slice(0, 6).forEach((item) => {
    const carte = document.createElement("div");
    carte.className = "carte-historique";
    carte.innerHTML = `
      <strong>${echapperHtml(item.nom)} — ${echapperHtml(item.total)}</strong>
      <div>${echapperHtml(item.prestations)}</div>
      <span>${echapperHtml(item.date)} à ${echapperHtml(item.heure)} • ${echapperHtml(item.tel)}</span>
    `;
    grilleHistorique.appendChild(carte);
  });
}

// Démarrage
initialiserLiens();
construirePoints();
afficherDiapo(0);
lancerAutoSlide();
appliquerModeTarif(estPromo);
rendreHistorique();