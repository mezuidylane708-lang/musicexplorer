// ============================================
// api.js — Appels fetch vers l'API iTunes
// ============================================

const BASE_URL = "https://itunes.apple.com/search";

/**
 * Recherche des morceaux/artistes sur iTunes
 * @param {string} term - Le mot-clé de recherche
 * @param {string} media - Type de média (music, musicVideo...)
 * @param {number} limit - Nombre de résultats
 * @returns {Promise<Array>} - Liste des résultats
 */
export async function searchMusic(term, media = "music", limit = 20) {
  if (!term || term.trim() === "") {
    throw new Error("Le terme de recherche est vide.");
  }

  const url = `${BASE_URL}?term=${encodeURIComponent(term)}&media=${media}&limit=${limit}&entity=song`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Erreur HTTP : ${response.status}`);
    }

    const data = await response.json();
    return data.results;

  } catch (error) {
    console.error("Erreur lors de la requête iTunes :", error);
    throw error;
  }
}

/**
 * Recherche par genre (utilise un terme + filtre côté client)
 * @param {string} term
 * @param {string} genre
 * @returns {Promise<Array>}
 */
export async function searchByGenre(term, genre) {
  const results = await searchMusic(term, "music", 50);
  if (!genre || genre === "all") return results;
  return results.filter(track =>
    track.primaryGenreName?.toLowerCase().includes(genre.toLowerCase())
  );
}
