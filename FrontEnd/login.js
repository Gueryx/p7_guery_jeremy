
// ==========================================
// 1. CONSTANTES ET SÉLECTEURS DOM
// ==========================================

const API_LOGIN_URL = "http://localhost:5678/api/users/login";

const loginForm = document.querySelector("#login-form");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const errorMessage = document.querySelector(".error-message");


// ==========================================
// 2. SOUMISSION DU FORMULAIRE DE CONNEXION
// ==========================================

// Vérifie si le formulaire existe avant d'ajouter l'écouteur d'événement
if (loginForm) {

    // Écoute l'événement de soumission du formulaire
    // Utilisation de async/await pour gérer la promesse d'un résultat futur
  loginForm.addEventListener("submit", async (event) => {

    // Empêche le rechargement automatique de la page à la soumission du formulaire
    event.preventDefault();

    // Efface un éventuel ancien message d'erreur avant une nouvelle tentative
    if (errorMessage) {
      errorMessage.textContent = "";
    }

    // Récupère et nettoie les valeurs saisies par l'utilisateur
    const email = emailInput.value.trim(); // Supprime les espaces avant et après l'e-mail avec trim()
    const password = passwordInput.value;

    // Vérification basique côté client, qu'aucun des deux champs ne doit être vide avant d'envoyer la requête au serveur
    if (!email || !password) {
      showError("Veuillez renseigner votre e-mail et votre mot de passe.");
      return;
    }

    // On ouvre un bloc try/catch pour gérer les erreurs réseau ou d'authentification
    try {
      // Envoie les identifiants en POST au format JSON à l'API de connexion
      const response = await fetch(API_LOGIN_URL, {
        method: "POST", // Méthode HTTP POST pour envoyer les données d'identification
        headers: {
          "Content-Type": "application/json", // Indique que le corps de la requête est au format JSON
        },
        body: JSON.stringify({ email, password }), // Transforme l'objet JS {...} en chaîne JSON pour l'envoyer au serveur
      });

      // Si l'API renvoie une erreur (ex: 401 Unauthorized ou 404 Not Found)
      if (!response.ok) {
        throw new Error("E-mail ou mot de passe incorrect.");
      }

      // Transforme la réponse JSON en objet JS (contient notamment { userId, token })
      const data = await response.json();

      // Sécurité : vérifie que le token est bien présent dans la réponse
      if (!data.token) {
        throw new Error("Token d'authentification manquant dans la réponse.");
      }

      // Sauvegarde le token pour les futures requêtes (ajout / suppression de travaux)
      // et pour détecter que l'utilisateur est connecté sur index.html
      sessionStorage.setItem("token", data.token);

      // Redirige vers la page d'accueil
      window.location.href = "./index.html";
    } catch (error) {
      // Affiche un message clair à l'utilisateur en cas d'identifiants invalides
      // ou de problème réseau
      showError("Erreur dans l’identifiant ou le mot de passe");
      console.error("Erreur lors de la connexion :", error);
    }
  });
}

// Affiche un message d'erreur lisible sous les champs du formulaire côté client
function showError(message) {
  if (errorMessage) {
    errorMessage.textContent = message;
  }
}