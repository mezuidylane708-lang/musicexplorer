// ============================================
// app.js — Point d'entrée principal
// ============================================

import { searchMusic } from "./api.js";
import { renderTracks, showLoader, showError, updateFavoriteButton, playPreview } from "./ui.js";
import { addFavorite, removeFavorite, isFavorite, getFavorites } from "./storage.js";

// ─── Sélecteurs DOM ───────────────────────────────────────────────────────────
const searchInput   = document.getElementById("search-input");
const searchBtn     = document.getElementById("search-btn");
const resultsGrid   = document.getElementById("results-grid");
const favoritesGrid = document.getElementById("favorites-grid");
const navBtns       = document.querySelectorAll(".nav-btn");
const sections      = document.querySelectorAll(".section");
const genreFilter   = document.getElementById("genre-filter");
const resultCount   = document.getElementById("result-count");

// ─── État de l'application ────────────────────────────────────────────────────
let lastResults = [];

// ─── Navigation entre sections ───────────────────────────────────────────────
navBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    navBtns.forEach(b => b.classList.remove("active"));
    sections.forEach(s => s.classList.remove("active"));

    btn.classList.add("active");
    document.getElementById(btn.dataset.section).classList.add("active");

    if (btn.dataset.section === "favorites-section") {
      renderFavorites();
    }
  });
});

// ─── Recherche ────────────────────────────────────────────────────────────────
async function handleSearch() {
  const term = searchInput.value.trim();
  if (!term) return;

  showLoader(resultsGrid);
  resultCount.textContent = "";

  try {
    lastResults = await searchMusic(term, "music", 24);
    applyGenreFilter();
  } catch (error) {
    showError("Impossible de contacter iTunes. Vérifie ta connexion.", resultsGrid);
  }
}

searchBtn.addEventListener("click", handleSearch);
searchInput.addEventListener("keydown", e => {
  if (e.key === "Enter") handleSearch();
});

// ─── Filtre par genre ─────────────────────────────────────────────────────────
genreFilter.addEventListener("change", applyGenreFilter);

function applyGenreFilter() {
  const genre = genreFilter.value;
  const filtered = genre === "all"
    ? lastResults
    : lastResults.filter(t =>
        t.primaryGenreName?.toLowerCase().includes(genre.toLowerCase())
      );

  renderTracks(filtered, resultsGrid);
  resultCount.textContent = `${filtered.length} résultat(s)`;
}

// ─── Favoris ──────────────────────────────────────────────────────────────────
function renderFavorites() {
  const favorites = getFavorites();
  renderTracks(favorites, favoritesGrid);
}

// ─── Délégation d'événements (clics sur les cartes) ──────────────────────────
// Un seul listener sur chaque grille pour gérer TOUTES les cartes

function handleGridClick(e) {
  // Bouton Play
  const playBtn = e.target.closest(".btn-play");
  if (playBtn) {
    playPreview(playBtn.dataset.preview, playBtn);
    return;
  }

  // Bouton Favori
  const favBtn = e.target.closest(".btn-favorite");
  if (favBtn) {
    const trackId = Number(favBtn.dataset.trackId);
    const track = lastResults.find(t => t.trackId === trackId)
                || getFavorites().find(t => t.trackId === trackId);

    if (!track) return;

    if (isFavorite(trackId)) {
      removeFavorite(trackId);
      updateFavoriteButton(trackId, false);
    } else {
      addFavorite(track);
      updateFavoriteButton(trackId, true);
    }
    return;
  }
}

resultsGrid.addEventListener("click", handleGridClick);
favoritesGrid.addEventListener("click", handleGridClick);

// ─── Init ─────────────────────────────────────────────────────────────────────
console.log("🎵 MusicExplorer démarré !");
