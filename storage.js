// ============================================
// storage.js — Gestion des favoris (localStorage)
// ============================================

const STORAGE_KEY = "musicexplorer_favorites";

/**
 * Récupère tous les favoris sauvegardés
 * @returns {Array} - Liste des morceaux favoris
 */
export function getFavorites() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Erreur lecture localStorage :", e);
    return [];
  }
}

/**
 * Ajoute un morceau aux favoris
 * @param {Object} track - L'objet morceau iTunes
 */
export function addFavorite(track) {
  const favorites = getFavorites();
  const alreadyExists = favorites.some(f => f.trackId === track.trackId);
  if (!alreadyExists) {
    favorites.push(track);
    saveFavorites(favorites);
  }
}

/**
 * Retire un morceau des favoris
 * @param {number} trackId
 */
export function removeFavorite(trackId) {
  const favorites = getFavorites().filter(f => f.trackId !== trackId);
  saveFavorites(favorites);
}

/**
 * Vérifie si un morceau est déjà en favori
 * @param {number} trackId
 * @returns {boolean}
 */
export function isFavorite(trackId) {
  return getFavorites().some(f => f.trackId === trackId);
}

/**
 * Sauvegarde la liste dans le localStorage
 * @param {Array} favorites
 */
function saveFavorites(favorites) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  } catch (e) {
    console.error("Erreur écriture localStorage :", e);
  }
}

/**
 * Vide tous les favoris
 */
export function clearFavorites() {
  localStorage.removeItem(STORAGE_KEY);
}
