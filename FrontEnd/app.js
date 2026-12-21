
// =============================================================================================
// 1. RÉCUPÉRATION DES DONNÉES (FETCH / API)
// =============================================================================================

// Adresse de l'API qui renvoie la liste des TRAVAUX 
const API_WORKS_URL = "http://localhost:5678/api/works";

// Garde en mémoire la liste complète des travaux récupérés au chargement
// pour pouvoir filtrer sans refaire un appel API à chaque clic
let allWorks = [];

// Récupère tous les travaux depuis le back-end
// Fonction asynchrone
// Utilisation de async/await pour gérer la promesse d'un résultat futur
async function getWorks() {
  try {
    // Appel HTTP GET à l'API pour récupérer les travaux
    const response = await fetch(API_WORKS_URL);

    // Vérification si la réponse est OK (statut 200)
    if (!response.ok) {
      throw new Error(`Erreur HTTP lors du chargement des travaux : ${response.status}`);
    }

    // Une fois la réponse reçue, on attend qu'elle soit convertie en JSON
    allWorks = await response.json();

    // Affiche tous les travaux dans la galerie au démarrage
    displayWorks(allWorks);

  } catch (error) {
    // Afficher l'erreur dans la console si le serveur est éteint ou l'URL est incorrecte
    console.error("Erreur dans getWorks() :", error);
  }
}

// Adresse de l'API qui renvoie la liste des CATEGORIES de travaux
const API_CATEGORIES_URL = "http://localhost:5678/api/categories";

// Récupère toutes les catégories depuis le back-end
// Fonction asynchrone
// Utilisation de async/await pour gérer la promesse d'un résultat futur
async function getCategories() {
  try {
    // Appel HTTP GET à l'API pour récupérer les catégories
    const response = await fetch(API_CATEGORIES_URL);

    // Vérification si la réponse est OK (statut 200)
    if (!response.ok) {
      throw new Error(`Erreur HTTP lors du chargement des catégories : ${response.status}`);
    }

    // Une fois la réponse reçue, on attend qu'elle soit convertie en JSON
    const categories = await response.json();

     // Affiche les boutons de filtre au-dessus de la galerie
    displayFilters(categories);

    // Remplit le <select> du formulaire d'ajout de projet dans la modale
    populateCategorySelect(categories);

  } catch (error) {
    console.error("Erreur dans getCategories() :", error);
  }
}


// ================================================================================================
// 2. AFFICHAGE DANS LE DOM
// ================================================================================================

// Fonction chargée de créer et d'ajouter les éléments HTML pour chaque --------- TRAVAIL --------- dans la galerie
function displayWorks(worksToDisplay) {

  // Récupère la <div class="gallery"> présent dans l'HTML
  const gallery = document.querySelector(".gallery");

  // Sécurité au cas où la classe .gallery n'existe pas dans le HTML
  if (!gallery) {
    console.error("Élément .gallery introuvable dans le DOM.");
    return;
  }

  // Vide la galerie avant d'ajouter les nouveaux éléments
  gallery.innerHTML = "";

  // Parcourt chaque objet "work" du tableau reçu depuis l'API
  // forEach exécute une fonction une fois pour chaque élément du tableau
  worksToDisplay.forEach((work) => {

    // Crée un élément <figure> pour chaque travail
    const figure = document.createElement("figure");
    figure.dataset.id = work.id; // Indispensable pour cibler et supprimer la carte sans recharger la page

    // Crée un élément <img ... > pour l'image du travail
    const img = document.createElement("img");
    img.src = work.imageUrl; // Assigne l'URL de l'image
    img.alt = work.title; // Assigne le titre comme texte alternatif

    // Crée un élément <figcaption> pour le titre du travail
    const figcaption = document.createElement("figcaption");
    figcaption.textContent = work.title; // Assigne le titre du travail

    // Assemble les éléments <img> et <figcaption> dans <figure>
    figure.appendChild(img);
    figure.appendChild(figcaption);

    // Ajoute <figure> dans <div class="gallery">
    gallery.appendChild(figure);
  });
}


// Fonction chargée de créer et d'ajouter les éléments HTML pour chaque --------- CATEGORIE --------- dans la galerie
function displayFilters(categories) {

  // Récupère la section #portfolio et la galerie .gallery
  const portfolioSection = document.querySelector("#portfolio");
  const gallery = document.querySelector(".gallery");

  // Si l'un ou l'autre élément manque, on arrête pour éviter une erreur
  if (!portfolioSection || !gallery) {
    console.error("Impossible de trouver #portfolio ou .gallery dans le DOM.");
    return;
  }

  // Cherche un éventuel conteneur .filters déjà présent dans le HTML
  let filtersContainer = document.querySelector(".filters");

  // S'il n'existe pas encore, on le crée et on l'insère juste AVANT .gallery
  if (!filtersContainer) {
    filtersContainer = document.createElement("div");
    filtersContainer.classList.add("filters");

    // Insère le conteneur de filtres avant la galerie dans la section #portfolio
    portfolioSection.insertBefore(filtersContainer, gallery);
  }

  // Vide le conteneur avant de créer les boutons
  filtersContainer.innerHTML = "";

  // Bouton "Tous" actif par défaut (conformément à la maquette)
  const allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.textContent = "Tous";
  allBtn.classList.add("filter-btn", "active");
  allBtn.dataset.categoryId = "all"; // Repère pour tout afficher
  // Ajoute le bouton "Tous" au conteneur de filtres
  filtersContainer.appendChild(allBtn);

  // Parcourt chaque objet "category" du tableau reçu depuis l'API
  // forEach exécute une fonction une fois pour chaque élément du tableau 
  categories.forEach((category) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = category.name; // Texte visible : "Objets", "Appartements", etc.
    btn.classList.add("filter-btn");
    btn.dataset.categoryId = category.id; // Repère pour filtrer par catégorie
    filtersContainer.appendChild(btn);
  });

  // Après avoir créé tous les boutons, on met en place les événements de filtrage
  setupFilterEvents();
}


// =================================================================================================
// 3. FILTRAGE AU CLIC DES FILTRES
// =================================================================================================

// Fonction qui ajoute les événements "click" sur les boutons de filtre
function setupFilterEvents() {
  // Sélectionne tous les boutons de filtre
  const filterButtons = document.querySelectorAll(".filter-btn");

  // Parcourt chaque bouton et ajoute un écouteur d'événement "click"
  filterButtons.forEach((button) => {

    // Quand un bouton est cliqué, on exécute la fonction suivante
    button.addEventListener("click", () => {

      // Met à jour le style actif sur le bouton cliqué
      filterButtons.forEach((btn) => btn.classList.remove("active"));

      // Ajoute la classe "active" au bouton cliqué pour le mettre en couleur
      button.classList.add("active");

      // Récupère l'ID de catégorie associé au bouton cliqué
      const selectedCategoryId = button.dataset.categoryId; // "all", "1", "2", etc.

      // Si le bouton "Tous" est cliqué, on réaffiche tous les travaux
      if (selectedCategoryId === "all") {

        // Réaffiche la liste complète
        displayWorks(allWorks);

      } else {

        // .filter() est une méthode de sélection sur un tableau : elle crée un nouveau
        // tableau contenant uniquement les travaux dont categoryId correspond à l'ID du
        // bouton cliqué (Number convertit la chaîne ex. "2" en vrai nombre pour ===)
        const filteredWorks = allWorks.filter(
          (work) => work.categoryId === Number(selectedCategoryId) // dataset.categoryId est une chaîne, donc on convertit en nombre pour comparer
        );

        // Affiche uniquement les travaux filtrés
        displayWorks(filteredWorks);
      }
    });
  });
}


// ================================================================================================
// 4. TOKEN D'AUTHENTIFICATION
// ================================================================================================

// Déclare la fonction qui vérifie si un administrateur est connecté et active le mode édition
function setupAdminMode() {

  // Récupère le jeton d'authentification enregistré lors de la connexion (ou null s'il est absent)
  const token = sessionStorage.getItem("token");

  // Sélectionne le lien "login" dans la barre de navigation
  const authLink = document.querySelector("#auth-link");

  // Sélectionne la section principale du portfolio ("Mes Projets")
  const portfolioSection = document.querySelector("#portfolio");

  // Sélectionne le conteneur des boutons de filtres par catégorie
  const filtersContainer = document.querySelector(".filters");

  // Chemins des l'icônes
  const EDIT_ICON_SRC = "./assets/icons/vector.png";
  const EDIT_ICON_BLACK_SRC ="./assets/icons/vectorNoir.png";

  // Si aucun token n'est présent, l'utilisateur est un visiteur : on quitte la fonction immédiatement
  if (!token) {
    return;
  }

  // Si le conteneur des filtres existe, on le masque car les filtres ne s'affichent pas en mode édition
  if (filtersContainer) {
    filtersContainer.style.display = "none"; // Masque les filtres pour les administrateurs
  }

  // Si le lien d'authentification existe dans le menu, on le passe en mode déconnexion
  if (authLink) {
    // Remplace le texte "login" par "logout"
    authLink.textContent = "logout";
    // Neutralise le lien vers login.html pour éviter d'y renvoyer au clic
    authLink.href = "#";
    
    // Écoute le clic sur "logout" pour déconnecter l'utilisateur
    authLink.addEventListener("click", (event) => {
      // Empêche le comportement par défaut du lien "#" (saut en haut de page)
      event.preventDefault();
      // Supprime le token de sessionStorage afin de mettre fin à la session authentifiée
      sessionStorage.removeItem("token");
      // Recharge la page pour revenir à l'affichage visiteur standard
      window.location.reload();
    });
  }
  
  // --- Création dans le DOM

  // Crée l'élément <div> qui servira de bandeau supérieur noir
  const topBanner = document.createElement("div");
  // Ajoute la classe CSS ".edit-banner" pour styliser le bandeau en noir centré
  topBanner.classList.add("edit-banner");

  // Crée l'élément <img> pour l'icône du bandeau
  const bannerIcon = document.createElement("img");
  // Définit la source de l'image avec l'icône prévue pour le bandeau
  bannerIcon.src = EDIT_ICON_SRC;
  // Renseigne le texte alternatif de l'image
  bannerIcon.alt = "icon édition";
  // Ajoute une classe dédiée pour cibler l'icône du bandeau en CSS
  bannerIcon.classList.add("edit-banner-icon");

  // Crée un <span> pour contenir le libellé du bandeau
  const bannerText = document.createElement("span");
  // Définit le texte "Mode édition"
  bannerText.textContent = "Mode édition";

  // Insère l'icône puis le texte à l'intérieur du bandeau
  topBanner.append(bannerIcon, bannerText);
  // Place le bandeau tout en haut du <body>, avant le reste de la page avec prepend() pour que ce soit visible immédiatement
  document.body.prepend(topBanner); 

  // Cherche le titre <h2> ("Mes Projets") à l'intérieur de #portfolio (?. évite une erreur si #portfolio est absent)
  // Le point d'interrogation (?.) est l'opérateur de chaînage optionnel : il permet d'éviter une erreur si portfolioSection est null ou undefined
  const portfolioTitle = portfolioSection?.querySelector("h2");

  // Vérifie que le titre existe ET que le bouton "modifier" n'a pas déjà été ajouté
  if (portfolioTitle && !document.querySelector(".edit-projects-btn")) {

    // Crée un conteneur <div> pour aligner côte à côte le titre <h2> et le bouton "modifier"
    const titleWrapper = document.createElement("div");
    // Ajoute une classe pour gérer la mise en page (flex) en CSS
    titleWrapper.classList.add("portfolio-title-wrapper");

    // Crée le bouton interactif "modifier"
    const editBtn = document.createElement("button");
    // Précise type="button" 
    editBtn.type = "button";
    // Ajoute la classe CSS
    editBtn.classList.add("edit-projects-btn");

    // Crée l'icône noire du bouton "modifier"
    const btnIcon = document.createElement("img");
    // Assigne l'icône noire adaptée au fond blanc de la page
    btnIcon.src = EDIT_ICON_BLACK_SRC;
    // Renseigne le texte alternatif de l'image
    btnIcon.alt = "icon édition";
    // Ajoute une classe pour dimensionner l'icône du bouton en CSS
    btnIcon.classList.add("edit-btn-icon");

    // Crée un <span> pour le texte du bouton
    const btnText = document.createElement("span");
    // Définit le libellé "modifier"
    btnText.textContent = "modifier";

    // Ajoute l'icône et le texte à l'intérieur du bouton
    editBtn.append(btnIcon, btnText);

    // Remplace le <h2> d'origine par le nouveau conteneur titleWrapper dans le DOM
    portfolioTitle.replaceWith(titleWrapper);
    // Réinsère le titre <h2> suivi du bouton "modifier" à l'intérieur de titleWrapper
    titleWrapper.append(portfolioTitle, editBtn);
  }
}

// ================================================================================================
// 5. MODALE D'ADMINISTRATION (OUVERTURE, FERMETURE ET NAVIGATION ENTRE LES VUES)
// ================================================================================================

// Sélectionne les éléments de la MODALE présents une seule fois dans le HTML
const modal = document.querySelector("#modal-admin");
const modalTitle = document.querySelector("#modal-title");
const modalBackBtn = document.querySelector(".modal-back-btn");
const modalCloseBtn = document.querySelector(".modal-close-btn");
const modalAddPhotoBtn = document.querySelector(".modal-add-photo-btn");
const modalGalleryView = document.querySelector(".modal-gallery-view");
const modalAddView = document.querySelector(".modal-add-view");
const modalGalleryGrid = document.querySelector(".modal-gallery-grid");
const DELETE_ICON_SRC = "./assets/icons/recycle.png";

// --- Affiche la VUE "Galerie photo" et masque la vue "Ajout photo"
function showGalleryView() {
  // Met à jour le titre de la modale
  modalTitle.textContent = "Galerie photo";

  // Cache la flèche retour car on est déjà sur la vue galerie
  modalBackBtn.hidden = true;

  // Affiche la vue galerie et cache la vue formulaire
  modalGalleryView.hidden = false;
  modalAddView.hidden = true;

  // Recharge la grille des miniatures à partir des travaux en mémoire
  renderModalGallery(allWorks);
}

// --- Affiche la VUE "Ajout photo" et masque la vue "Galerie photo"
function showAddPhotoView() {
  // Met à jour le titre de la modale
  modalTitle.textContent = "Ajout photo";

  // Affiche la flèche retour pour pouvoir revenir à la galerie
  modalBackBtn.hidden = false;

  // Cache la vue galerie et affiche la vue formulaire
  modalGalleryView.hidden = true;
  modalAddView.hidden = false;
}

// --- Ouvre la modale directement sur la vue "Galerie photo"
function openModal() {
  // Vérifie que l'élément modal existe avant de continuer <aside id="modal-admin">
  if (!modal) return;

  // Réinitialise toujours à l'ouverture
  showGalleryView();

  // Ajoute la classe d'affichage et met à jour l'attribut d'accessibilité
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false"); // Indique aux lecteurs d'écran que la modale est visible
}

// --- Ferme la modale
function closeModal() {
  // Vérifie que l'élément modal existe avant de continuer
  if (!modal) return;

  // Retire la classe d'affichage et masque la modale aux lecteurs d'écran
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
}

// --- Branche tous les événements d'ouverture, de fermeture et de navigation de la modale
function setupModalEvents() {
  // Vérifie que l'élément modal existe avant de continuer
  if (!modal) return;

  // Récupère le bouton "modifier" créé dynamiquement par setupAdminMode()
  const editBtn = document.querySelector(".edit-projects-btn");
  
  // Si le bouton existe, on branche l'événement pour ouvrir la modale
  if (editBtn) {
    editBtn.addEventListener("click", openModal); // Ouvre la modale au clic sur le bouton "modifier"
  }

  // Ferme la modale au clic sur la croix 
  modalCloseBtn?.addEventListener("click", closeModal); // Le ? permet d'éviter une erreur si le bouton n'existe pas dans le DOM

  // Ferme la modale si l'utilisateur clique sur l'arrière-plan sombre
  modal.addEventListener("click", (event) => {
    if (event.target === modal) { 
      // L'utilisateur a cliqué sur l'arrière-plan sombre, on ferme la modale
      closeModal();
    }
  });

  // Passe de la vue "Galerie photo" à la vue "Ajout photo"
  // Si le bouton "Ajouter photo" est présent, on branche l'événement pour afficher la vue formulaire
  modalAddPhotoBtn?.addEventListener("click", showAddPhotoView);

  // Revient de la vue "Ajout photo" à la vue "Galerie photo"
  // Si la flèche retour est présente, on branche l'événement pour revenir à la galerie
  modalBackBtn?.addEventListener("click", showGalleryView);
}

// --- Génère les miniatures des travaux dans la grille de la modale
function renderModalGallery(works) {
  // Vérifie que l'élément existe avant de continuer
  if (!modalGalleryGrid) return;

  // Vide la grille avant de la remplir pour éviter tout doublon
  modalGalleryGrid.innerHTML = "";

  // Crée une carte miniature pour chaque projet
  works.forEach((work) => {
    const item = document.createElement("div");
    item.classList.add("modal-gallery-item");
    item.dataset.id = work.id;

    const img = document.createElement("img");
    img.src = work.imageUrl;
    img.alt = work.title;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.classList.add("modal-delete-btn");
    // Ajoute un label accessible pour les lecteurs d'écran afin de décrire l'action du bouton
    deleteBtn.setAttribute("aria-label", `Supprimer ${work.title}`);

    const deleteIcon = document.createElement("img");
    deleteIcon.src = DELETE_ICON_SRC;
    deleteIcon.alt = "";
    deleteIcon.classList.add("modal-delete-icon");

    deleteBtn.appendChild(deleteIcon);
    item.append(img, deleteBtn); // Plusieurs éléments d'un coup avec append()
    modalGalleryGrid.appendChild(item);
  });
}


// ================================================================================================
// 6. SUPPRESSION D'UN TRAVAIL (API DELETE + MISE À JOUR DU DOM)
// ================================================================================================

// Envoie une requête DELETE authentifiée à l'API pour supprimer un projet par son id
async function deleteWork(workId) {

  // Récupère le token de l'administrateur dans sessionStorage
  const token = sessionStorage.getItem("token");

  // Sécurité : bloque l'appel si aucun token n'est présent
  if (!token) {
    throw new Error("Utilisateur non authentifié.");
  }

  // Appelle l'endpoint de suppression avec l'id du projet et le Bearer/porteur du token
  // Utilisation de await pour attendre la réponse du serveur avant de continuer
  // La méthode fetch() retourne une promesse qui se résout en un objet Response
  const response = await fetch(`${API_WORKS_URL}/${workId}`, {
    method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`, // Ajoute le token d'authentification dans l'en-tête Authorization
      },
  });

  // Lève une erreur si la requête a échoué côté serveur
  if (!response.ok) {
    throw new Error(`Échec de la suppression (statut ${response.status})`);
  }
}

// Dès que l'API confirme la suppression, on met à jour l'interface utilisateur sans recharger la page
// Retire le projet supprimé du tableau en mémoire, de la modale et de la galerie principale
function removeWorkFromUI(workId) {
  // Convertit l'id en chaîne pour comparer proprement avec les attributs data-id
  const targetId = String(workId);

  // Met à jour la liste des travaux en mémoire pour garder l'état synchronisé
  allWorks = allWorks.filter((work) => String(work.id) !== targetId); // !== inégalité stricte

  // Supprime la miniature correspondante dans la grille de la modale
  // Utilise le sélecteur CSS pour trouver l'élément avec l'attribut data-id correspondant
  // Le ? permet d'éviter une erreur si modalGalleryGrid est null ou undefined
  const modalItem = modalGalleryGrid?.querySelector(`.modal-gallery-item[data-id="${targetId}"]`);
  modalItem?.remove(); // Suprime l'élément du DOM si trouvé

  // Supprime la carte <figure> correspondante dans la galerie principale de la page
  const galleryFigure = document.querySelector(`.gallery figure[data-id="${targetId}"]`);
  galleryFigure?.remove();
}

// Branche l'écoute de clic sur les boutons de suppression de la modale
function setupDeleteWorkEvent() {
  if (!modalGalleryGrid) return;

  // Écoute sur la grille entière plutôt que sur chaque bouton individuel
  // Cela permet de gérer les éléments ajoutés dynamiquement sans avoir à réassigner des écouteurs sur chaque bouton
  modalGalleryGrid.addEventListener("click", async (event) => {
    // Vérifie si le clic provient d'un bouton de suppression (ou de son icône interne) avec closest()
    const deleteBtn = event.target.closest(".modal-delete-btn");
    if (!deleteBtn) return; // Ignore les clics qui ne sont pas sur un bouton de suppression

    // Récupère la carte parente et l'identifiant du projet stocké dans data-id
    const galleryItem = deleteBtn.closest(".modal-gallery-item"); // Trouve l'élément parent qui contient l'attribut data-id 
    const workId = galleryItem?.dataset.id; // Récupère l'id du projet à supprimer depuis l'attribut data-id de la carte
    if (!workId) return; // Ignore si aucun id n'est trouvé (sécurité)

    try {
      // Désactive temporairement le bouton pendant l'appel réseau pour éviter les doubles clics
      // Le bouton est désactivé pour signaler à l'utilisateur que l'action est en cours
      deleteBtn.disabled = true; 

      // 1. Demande la suppression à l'API et attend la confirmation
      await deleteWork(workId);

      // 2. Retire immédiatement l'élément de la modale et de la galerie principale sans recharger
      removeWorkFromUI(workId);

      console.log(`Projet avec id ${workId} supprimé avec succès.`);

    } catch (error) {
      console.error("Erreur lors de la suppression du projet :", error); // Affiche l'erreur dans la console pour le développeur
      alert("Impossible de supprimer ce projet pour le moment."); // Affiche un message d'erreur à l'utilisateur
      deleteBtn.disabled = false; // Réactive le bouton si la suppression a échoué pour permettre une nouvelle tentative
    }
  });
}


// ================================================================================================
// 7. AJOUT D'UN NOUVEAU TRAVAIL (FORMULAIRE, PREVIEW, VALIDATION ET API POST)
// ================================================================================================

// Sélectionne les éléments du formulaire d'ajout de projet dans la modale
const addWorkForm = document.querySelector(".modal-add-form");
const uploadBox = document.querySelector(".upload-box");
const photoInput = document.querySelector("#photo-input");
const photoTitleInput = document.querySelector("#photo-title");
const photoCategorySelect = document.querySelector("#photo-category");
const submitPhotoBtn = document.querySelector(".btn-submit-photo");
const formErrorMessage = document.querySelector(".form-error-message");

// Variable pour stocker l'élément <img> de prévisualisation de l'image uploadée
// Initialisé à null pour indiquer qu'aucune image n'est encore sélectionnée
let photoPreviewImg = null;

// Remplit dynamiquement le <select id="photo-category"> à partir des catégories de l'API
function populateCategorySelect(categories) {
  // Vérifie que l'élément select existe avant de continuer
  if (!photoCategorySelect) return;

  // Vide le select avant de le remplir pour éviter les doublons
  // On ajoute une option vide par défaut pour forcer l'utilisateur à faire un choix
  // L'attribut "disabled" empêche la sélection de cette option, et "selected" la rend visible par défaut
  photoCategorySelect.innerHTML = '<option value="" disabled selected></option>';

  // Parcourt chaque catégorie et crée une option correspondante dans le select
  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.name;
    photoCategorySelect.appendChild(option);
  });
}

// Affiche ou masque un message d'erreur dans le formulaire
// Si le message est vide, le message d'erreur est masqué
// Si un message est fourni, il est affiché dans l'élément prévu à cet effet
function setFormError(message = "") {
  if (!formErrorMessage) return;
  // Met à jour le texte du message d'erreur
  formErrorMessage.textContent = message;
  // Masque le message d'erreur si le message est vide, sinon l'affiche
  formErrorMessage.hidden = !message;
}

// Affiche ou masque les éléments par défaut de la zone d'upload (.upload-box)
function toggleUploadDefaults(shouldHide) {
  // Vérifie que l'élément uploadBox existe avant de continuer
  if (!uploadBox) return;

  // Sélectionne les éléments à masquer ou afficher dans la zone d'upload
  const placeholderIcon = uploadBox.querySelector(".upload-placeholder-icon");
  const uploadLabel = uploadBox.querySelector(".upload-label");
  const uploadHint = uploadBox.querySelector(".upload-hint");

  // Masque ou affiche les éléments selon le paramètre shouldHide
  if (placeholderIcon) placeholderIcon.hidden = shouldHide; // Masque l'icône de l'upload si une image est sélectionnée
  if (uploadLabel) uploadLabel.hidden = shouldHide; // Masque le label "Ajouter photo" si une image est sélectionnée
  if (uploadHint) uploadHint.hidden = shouldHide; // Masque le texte d'aide si une image est sélectionnée
}

// Met à jour l'aperçu de l'image sélectionnée dans .upload-box
function updateImagePreview(file) {
  // Vérifie que l'élément uploadBox existe avant de continuer
  if (!uploadBox) return;

  // Si aucun fichier n'est sélectionné, on supprime l'aperçu et on réaffiche les éléments par défaut
  if (!file) {
    photoPreviewImg?.remove();
    photoPreviewImg = null;
    toggleUploadDefaults(false);
    return;
  }

  // Si l'élément <img> de prévisualisation n'existe pas encore, on le crée
  if (!photoPreviewImg) {
    photoPreviewImg = document.createElement("img");
    photoPreviewImg.classList.add("upload-preview");
    uploadBox.appendChild(photoPreviewImg);
  }

  // Crée une URL temporaire pour afficher l'image sélectionnée sans l'envoyer au serveur
  // URL.createObjectURL() crée un objet URL qui peut être utilisé comme source pour l'image
  photoPreviewImg.src = URL.createObjectURL(file);
  photoPreviewImg.alt = file.name;

  // Masque les éléments par défaut de la zone d'upload pour ne montrer que l'aperçu
  toggleUploadDefaults(true);
}

// Vérifie si tous les champs du formulaire sont valides et met à jour le bouton "Valider"
function updateSubmitButtonState() {
  // Vérifie que le bouton de soumission existe avant de continuer
  if (!submitPhotoBtn) return;

  // Vérifie si un fichier est sélectionné, si le titre n'est pas vide et si une catégorie est choisie
  const hasFile = Boolean(photoInput?.files?.[0]); // Vérifie si un fichier est sélectionné
  const hasTitle = Boolean(photoTitleInput?.value.trim()); // Vérifie si le titre n'est pas vide après suppression des espaces
  const hasCategory = Boolean(photoCategorySelect?.value); // Vérifie si une catégorie est sélectionnée

  // Active le bouton de soumission uniquement si tous les champs sont valides
  // Avec ! on inverse la logique pour désactiver le bouton si une condition n'est pas remplie
  // Le bouton est désactivé si l'un des champs est manquant
  submitPhotoBtn.disabled = !(hasFile && hasTitle && hasCategory); 
}

// Écoute la sélection d'une image et déclenche la preview
function setupImagePreview() {
  // Vérifie que l'élément input existe avant de continuer
  if (!photoInput) return;

  // Ajoute un écouteur d'événement "change" sur l'input de type file
  photoInput.addEventListener("change", () => {
    // Récupère le premier fichier sélectionné par l'utilisateur (s'il y en a un)
    const file = photoInput.files?.[0]; // Le ? permet d'éviter une erreur si files est null ou undefined

    // Si aucun fichier n'est sélectionné, on réinitialise l'aperçu et l'état du bouton de soumission
    if (!file) {
      updateImagePreview(null); // Supprime l'aperçu si aucun fichier n'est sélectionné
      updateSubmitButtonState(); // Met à jour l'état du bouton de soumission en fonction des champs du formulaire
      return; // On quitte la fonction si aucun fichier n'est sélectionné
    }

    // Vérifie le type et la taille du fichier sélectionné
    const validTypes = ["image/jpeg", "image/png"]; // Types acceptés pour les images JPG et PNG
    const maxSizeBytes = 4 * 1024 * 1024; // 4 Mo en octets et en bytes (1 Mo = 1024 * 1024 bytes)

    // Si le type du fichier n'est pas dans la liste des types valides, on affiche un message d'erreur
    if (!validTypes.includes(file.type)) { // inclues() vérifie si le type du fichier est dans le tableau validTypes
      setFormError("Format accepté : JPG ou PNG uniquement.");
      photoInput.value = ""; // Réinitialise l'input pour forcer l'utilisateur à choisir un fichier valide
      updateImagePreview(null); // Supprime l'aperçu si le fichier est invalide
      updateSubmitButtonState(); // Met à jour l'état du bouton de soumission en fonction des champs du formulaire
      return; // On quitte la fonction si le type du fichier est invalide
    }

    // Si la taille du fichier dépasse la limite maximale, on affiche un message d'erreur
    if (file.size > maxSizeBytes) { // Si la taille du fichier est supérieure à 4 Mo, on affiche un message d'erreur
      setFormError("L'image ne doit pas dépasser 4 Mo.");
      photoInput.value = ""; // Réinitialise l'input pour forcer l'utilisateur à choisir un fichier valide
      updateImagePreview(null); // Supprime l'aperçu si le fichier est trop volumineux
      updateSubmitButtonState(); // Met à jour l'état du bouton de soumission en fonction des champs du formulaire
      return; // On quitte la fonction si le fichier est trop volumineux
    }

    // Si le fichier est valide
    setFormError(""); // Supprime tout message d'erreur précédent
    updateImagePreview(file); // Affiche l'aperçu de l'image sélectionnée
    updateSubmitButtonState(); // Met à jour l'état du bouton de soumission en fonction des champs du formulaire
  });
}

// Envoie le FormData en POST vers l'API et retourne le projet créé
async function createWork(formData) {

  // Récupère le token d'authentification depuis sessionStorage pour l'inclure dans l'en-tête Authorization
  const token = sessionStorage.getItem("token");

  // Sécurité : si aucun token n'est présent, on lève une erreur pour éviter un appel non autorisé
  if (!token) {
    throw new Error("Utilisateur non authentifié.");
  }

  // Envoie la requête POST à l'API avec le FormData et le token d'authentification
  const response = await fetch(API_WORKS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`, // Ajoute le token d'authentification dans l'en-tête Authorization pour valider la requête
    },
    body: formData, // Le FormData contient l'image, le titre et la catégorie du projet à créer
  });

  // Vérifie si la réponse de l'API est OK (statut 200-299) ; sinon, on lève une erreur pour signaler un problème côté serveur
  if (!response.ok) {
    throw new Error(`Erreur lors de l'envoi du projet (statut ${response.status})`);
  }

  // Retourne la réponse de l'API convertie en JSON, qui contient les détails du projet créé
  return await response.json();
}

// Gère la validation dynamique et la soumission du formulaire d'ajout
function setupAddWorkForm() {
  // Vérifie que le formulaire existe avant de continuer
  if (!addWorkForm) return;

  // Écoute les changements dans le champ titre pour supprimer le message d'erreur et mettre à jour l'état du bouton
  photoTitleInput?.addEventListener("input", () => {
    setFormError(""); // Supprime le message d'erreur si l'utilisateur modifie le titre
    updateSubmitButtonState(); // Met à jour l'état du bouton de soumission
  });

  // Écoute les changements dans le select catégorie pour supprimer le message d'erreur et mettre à jour l'état du bouton
  photoCategorySelect?.addEventListener("change", () => {
    setFormError(""); // Supprime le message d'erreur si l'utilisateur change la catégorie
    updateSubmitButtonState(); // Met à jour l'état du bouton de soumission
  });

  // Écoute la soumission du formulaire pour envoyer les données à l'API
  // L'événement "submit" est déclenché lorsque l'utilisateur clique sur le bouton de soumission ou appuie sur Entrée
  addWorkForm.addEventListener("submit", async (event) => {
    event.preventDefault(); // Empêche le rechargement de la page lors de la soumission du formulaire
    setFormError(""); // Supprime tout message d'erreur précédent avant de valider les champs

    // Récupère les valeurs des champs du formulaire : le fichier image, le titre et l'ID de la catégorie
    const file = photoInput?.files?.[0]; // Récupère le premier fichier sélectionné
    const title = photoTitleInput?.value.trim(); // Récupère le titre saisi par l'utilisateur et supprime les espaces superflus
    const categoryId = photoCategorySelect?.value; // Récupère l'ID de la catégorie sélectionnée dans le select

    // Vérifie que tous les champs sont remplis avant d'envoyer la requête à l'API
    if (!file || !title || !categoryId) {
      setFormError("Veuillez sélectionner une image, saisir un titre et choisir une catégorie.");
      return;
    }

    // Crée un objet FormData pour envoyer les données du formulaire
    // FormData est nécessaire pour envoyer des fichiers binaires (comme les images) via fetch()
    const formData = new FormData();
    formData.append("image", file); // Ajoute le fichier image au FormData avec la clé "image"
    formData.append("title", title); // Ajoute le titre au FormData avec la clé "title"
    formData.append("category", categoryId); // Ajoute l'ID de la catégorie au FormData avec la clé "category"

    // try ... catch permet de gérer les erreurs lors de l'appel réseau à l'API
    // Désactive le bouton de soumission pour éviter les doubles clics pendant l'appel réseau
    try {
      if (submitPhotoBtn) submitPhotoBtn.disabled = true; // Désactive le bouton pour signaler que l'action est en cours

      // Appelle la fonction createWork pour envoyer le FormData à l'API et attendre la réponse
      const createdWork = await createWork(formData);
      console.log("Réponse de l'API (nouveau projet) :", createdWork);
      // L'actualisation directe de la galerie et de la modale sans recharger sera vue juste après

      // 1. Ajoute le nouveau projet dans allWorks, dans la galerie principale et dans la modale
      // La fonction addWorkToUI gère l'ajout du projet dans le tableau en mémoire et dans le DOM
      addWorkToUI(createdWork);

      // 2. Vide les champs du formulaire et enlève l'aperçu de l'image
      resetAddWorkForm();

      // 3. Revient automatiquement sur la vue "Galerie photo" de la modale
      showGalleryView();

    } catch (error) {
      console.error("Erreur lors de l'ajout du projet :", error);
      setFormError("Impossible d'ajouter le projet pour le moment.");
      updateSubmitButtonState();
    }
  });
}


// --- Crée l'élément <figure> d'un projet pour la galerie principale 
function createGalleryFigure(work) {
  const figure = document.createElement("figure");
  figure.dataset.id = work.id;

  const img = document.createElement("img");
  img.src = work.imageUrl;
  img.alt = work.title;

  const figcaption = document.createElement("figcaption");
  figcaption.textContent = work.title;

  figure.append(img, figcaption);
  return figure;
}

// --- Crée la vignette d'un projet pour la grille de la modale (avec bouton supprimer)
function createModalGalleryItem(work) {
  const item = document.createElement("div");
  item.classList.add("modal-gallery-item");
  item.dataset.id = work.id;

  const img = document.createElement("img");
  img.src = work.imageUrl;
  img.alt = work.title;

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.classList.add("modal-delete-btn");
  deleteBtn.setAttribute("aria-label", `Supprimer ${work.title}`);

  const deleteIcon = document.createElement("img");
  deleteIcon.src = DELETE_ICON_SRC;
  deleteIcon.alt = "";
  deleteIcon.classList.add("modal-delete-icon");

  deleteBtn.appendChild(deleteIcon);
  item.append(img, deleteBtn);
  return item;
}

// --- Réinitialise les champs du formulaire d'ajout, l'aperçu et les messages/états associés
function resetAddWorkForm() {
  addWorkForm?.reset();
  setFormError("");
  updateImagePreview(null);
  updateSubmitButtonState();
}

// --- Ajoute le nouveau projet dans allWorks, dans la galerie principale et dans la modale
function addWorkToUI(newWork) {
  if (!newWork) return;

  // 1. Synchronise le tableau en mémoire
  allWorks.push(newWork);

  // 2. Ajoute la carte dans la galerie principale si le filtre actif le permet
  const gallery = document.querySelector(".gallery");
  const activeFilterBtn = document.querySelector(".filter-btn.active");
  const activeCategoryId = activeFilterBtn?.dataset.categoryId ?? "all";
  // Vérifie si le projet correspond au filtre actif ou si le filtre "Tous" est sélectionné
  const shouldDisplayInGallery =
    activeCategoryId === "all" || Number(activeCategoryId) === Number(newWork.categoryId);

    // Ajoute la carte dans la galerie principale uniquement si elle correspond au filtre actif
  if (gallery && shouldDisplayInGallery) {
    gallery.appendChild(createGalleryFigure(newWork));
  }

  // 3. Ajoute la miniature dans la modale
  if (modalGalleryGrid) {
    // Ajoute la vignette du nouveau projet dans la grille de la modale
    modalGalleryGrid.appendChild(createModalGalleryItem(newWork));
  }
}

// ================================================================================================
// 8. INITIALISATION AU CHARGEMENT
// ================================================================================================

// Déclare une fonction asynchrone principale pour orchestrer le démarrage de la page dans le bon ordre
async function init() {

  // Attend que les travaux soient récupérés et affichés depuis l'API avant de continuer
  await getWorks();
  // Attend que les catégories soient récupérées et que les boutons de filtre soient créés dans le DOM
  await getCategories();
  // Active le mode édition si un token est présent (les filtres existent déjà dans le DOM et peuvent être masqués proprement)
  setupAdminMode();
  // Branche les événements de la modale d'administration (ouverture, fermeture et navigation entre les vues)
  setupModalEvents();
  // Branche les événements de suppression de travaux dans la modale
  setupDeleteWorkEvent();
  // Branche les événements de prévisualisation d'image et de validation du formulaire d'ajout de la modale 
  setupImagePreview();
  setupAddWorkForm();

}

init();


