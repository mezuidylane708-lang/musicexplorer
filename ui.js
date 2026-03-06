// ============================================
// ui.js — Création dynamique des éléments DOM
// ============================================

import { isFavorite, addFavorite, removeFavorite } from "./storage.js";

/**
 * Crée une carte HTML pour un morceau
 * @param {Object} track - Données iTunes
 * @returns {HTMLElement}
 */
export function createTrackCard(track) {
  const card = document.createElement("article");
  card.classList.add("track-card");
  card.dataset.trackId = track.trackId;

  const favorited = isFavorite(track.trackId);

  card.innerHTML = `
    <div class="card-cover">
      <img src="${track.artworkUrl100}" alt="Pochette de ${track.trackName}" loading="lazy" />
      <div class="card-overlay">
        ${track.previewUrl
          ? `<button class="btn-play" data-preview="${track.previewUrl}" aria-label="Écouter l'extrait">▶</button>`
          : `<span class="no-preview">Pas d'extrait</span>`
        }
      </div>
    </div>
    <div class="card-info">
      <h3 class="track-name">${track.trackName}</h3>
      <p class="artist-name">${track.artistName}</p>
      <p class="album-name">${track.collectionName || ""}</p>
      <span class="genre-badge">${track.primaryGenreName || ""}</span>
    </div>
    <button class="btn-favorite ${favorited ? "active" : ""}" 
            data-track-id="${track.trackId}"
            aria-label="${favorited ? "Retirer des favoris" : "Ajouter aux favoris"}">
      ${favorited ? "♥" : "♡"}
    </button>
  `;

  return card;
}

/**
 * Affiche une liste de morceaux dans un conteneur
 * @param {Array} tracks
 * @param {HTMLElement} container
 */
export function renderTracks(tracks, container) {
  container.innerHTML = "";

  if (!tracks || tracks.length === 0) {
    container.innerHTML = `<p class="empty-message">Aucun résultat trouvé 🎵</p>`;
    return;
  }

  // Délégation d'événements sur le conteneur (une seule écoute pour toutes les cartes)
  tracks.forEach(track => {
    const card = createTrackCard(track);
    container.appendChild(card);
  });
}

/**
 * Affiche un message de chargement
 * @param {HTMLElement} container
 */
export function showLoader(container) {
  container.innerHTML = `
    <div class="loader">
      <div class="loader-spinner"></div>
      <p>Chargement...</p>
    </div>
  `;
}

/**
 * Affiche un message d'erreur
 * @param {string} message
 * @param {HTMLElement} container
 */
export function showError(message, container) {
  container.innerHTML = `<p class="error-message">⚠️ ${message}</p>`;
}

/**
 * Met à jour le bouton favori d'une carte
 * @param {number} trackId
 * @param {boolean} isFav
 */
export function updateFavoriteButton(trackId, isFav) {
  const btn = document.querySelector(`.btn-favorite[data-track-id="${trackId}"]`);
  if (!btn) return;
  btn.classList.toggle("active", isFav);
  btn.textContent = isFav ? "♥" : "♡";
  btn.setAttribute("aria-label", isFav ? "Retirer des favoris" : "Ajouter aux favoris");
}

/**
 * Lecteur audio global (un seul à la fois)
 */
let currentAudio = null;

export function playPreview(previewUrl, btnElement) {
  // Stop le précédent
  if (currentAudio) {
    currentAudio.pause();
    document.querySelectorAll(".btn-play.playing").forEach(b => {
      b.textContent = "▶";
      b.classList.remove("playing");
    });
  }

  if (currentAudio?.src === previewUrl) {
    currentAudio = null;
    return;
  }

  currentAudio = new Audio(previewUrl);
  currentAudio.play();
  btnElement.textContent = "⏸";
  btnElement.classList.add("playing");

  currentAudio.addEventListener("ended", () => {
    btnElement.textContent = "▶";
    btnElement.classList.remove("playing");
    currentAudio = null;
  });
}
