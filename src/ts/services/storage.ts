/**
 * Service de stockage local
 *
 * Gère la persistance des données utilisateur via localStorage:
 * - Favoris
 * - Historique de recherche
 * - Préférences (thème, etc.)
 * - Liste de comparaison
 */

import type {
  UserFavorites,
  SearchHistoryItem,
  UserPreferences,
  CompareList,
  SearchFilters,
  Game
} from '../types/igdb.js';

// Clés de stockage
const STORAGE_KEYS = {
  FAVORITES: 'igdb_favorites',
  HISTORY: 'igdb_search_history',
  PREFERENCES: 'igdb_preferences',
  COMPARE: 'igdb_compare'
} as const;

// Limites
const MAX_HISTORY_ITEMS = 20;
const MAX_COMPARE_ITEMS = 4;

// ============================================
// Utilitaires génériques
// ============================================

function getFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return defaultValue;
    return JSON.parse(stored) as T;
  } catch {
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Erreur lors de la sauvegarde dans localStorage (${key}):`, error);
  }
}

// ============================================
// Favoris
// ============================================

const defaultFavorites: UserFavorites = {
  gameIds: [],
  addedAt: {}
};

/**
 * Récupère la liste des favoris
 */
export function getFavorites(): UserFavorites {
  return getFromStorage(STORAGE_KEYS.FAVORITES, defaultFavorites);
}

/**
 * Ajoute un jeu aux favoris
 */
export function addFavorite(gameId: number): void {
  const favorites = getFavorites();

  if (!favorites.gameIds.includes(gameId)) {
    favorites.gameIds.push(gameId);
    favorites.addedAt[gameId] = Date.now();
    saveToStorage(STORAGE_KEYS.FAVORITES, favorites);
  }
}

/**
 * Retire un jeu des favoris
 */
export function removeFavorite(gameId: number): void {
  const favorites = getFavorites();
  const index = favorites.gameIds.indexOf(gameId);

  if (index !== -1) {
    favorites.gameIds.splice(index, 1);
    delete favorites.addedAt[gameId];
    saveToStorage(STORAGE_KEYS.FAVORITES, favorites);
  }
}

/**
 * Vérifie si un jeu est dans les favoris
 */
export function isFavorite(gameId: number): boolean {
  const favorites = getFavorites();
  return favorites.gameIds.includes(gameId);
}

/**
 * Bascule l'état favori d'un jeu
 */
export function toggleFavorite(gameId: number): boolean {
  if (isFavorite(gameId)) {
    removeFavorite(gameId);
    return false;
  } else {
    addFavorite(gameId);
    return true;
  }
}

/**
 * Retourne le nombre de favoris
 */
export function getFavoritesCount(): number {
  return getFavorites().gameIds.length;
}

/**
 * Vide tous les favoris
 */
export function clearFavorites(): void {
  saveToStorage(STORAGE_KEYS.FAVORITES, defaultFavorites);
}

// ============================================
// Historique de recherche
// ============================================

/**
 * Récupère l'historique de recherche
 */
export function getSearchHistory(): SearchHistoryItem[] {
  return getFromStorage<SearchHistoryItem[]>(STORAGE_KEYS.HISTORY, []);
}

/**
 * Ajoute une recherche à l'historique
 */
export function addToSearchHistory(
  query: string,
  filters: Omit<SearchFilters, 'query'>,
  resultsCount: number
): void {
  if (!query.trim()) return;

  const history = getSearchHistory();

  // Retire les doublons (même requête)
  const filteredHistory = history.filter(
    item => item.query.toLowerCase() !== query.toLowerCase()
  );

  // Ajoute la nouvelle recherche en début de liste
  const newItem: SearchHistoryItem = {
    query,
    filters,
    timestamp: Date.now(),
    resultsCount
  };

  filteredHistory.unshift(newItem);

  // Limite le nombre d'entrées
  const limitedHistory = filteredHistory.slice(0, MAX_HISTORY_ITEMS);

  saveToStorage(STORAGE_KEYS.HISTORY, limitedHistory);
}

/**
 * Supprime un élément de l'historique
 */
export function removeFromSearchHistory(timestamp: number): void {
  const history = getSearchHistory();
  const filtered = history.filter(item => item.timestamp !== timestamp);
  saveToStorage(STORAGE_KEYS.HISTORY, filtered);
}

/**
 * Vide l'historique de recherche
 */
export function clearSearchHistory(): void {
  saveToStorage(STORAGE_KEYS.HISTORY, []);
}

// ============================================
// Préférences utilisateur
// ============================================

const defaultPreferences: UserPreferences = {
  theme: 'dark',
  resultsPerPage: 20
};

/**
 * Récupère les préférences utilisateur
 */
export function getPreferences(): UserPreferences {
  return getFromStorage(STORAGE_KEYS.PREFERENCES, defaultPreferences);
}

/**
 * Met à jour une préférence
 */
export function setPreference<K extends keyof UserPreferences>(
  key: K,
  value: UserPreferences[K]
): void {
  const preferences = getPreferences();
  preferences[key] = value;
  saveToStorage(STORAGE_KEYS.PREFERENCES, preferences);
}

/**
 * Récupère le thème actuel
 */
export function getTheme(): 'dark' | 'light' {
  return getPreferences().theme;
}

/**
 * Change le thème
 */
export function setTheme(theme: 'dark' | 'light'): void {
  setPreference('theme', theme);
  document.body.dataset.theme = theme;
}

/**
 * Bascule entre les thèmes
 */
export function toggleTheme(): 'dark' | 'light' {
  const currentTheme = getTheme();
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  setTheme(newTheme);
  return newTheme;
}

/**
 * Initialise le thème au démarrage
 */
export function initTheme(): void {
  const theme = getTheme();
  document.body.dataset.theme = theme;
}

// ============================================
// Liste de comparaison
// ============================================

/**
 * Récupère la liste de comparaison
 */
export function getCompareList(): CompareList {
  return getFromStorage<CompareList>(STORAGE_KEYS.COMPARE, { gameIds: [] });
}

/**
 * Ajoute un jeu à la comparaison
 */
export function addToCompare(gameId: number): boolean {
  const compare = getCompareList();

  if (compare.gameIds.includes(gameId)) {
    return false;
  }

  if (compare.gameIds.length >= MAX_COMPARE_ITEMS) {
    return false;
  }

  compare.gameIds.push(gameId);
  saveToStorage(STORAGE_KEYS.COMPARE, compare);
  return true;
}

/**
 * Retire un jeu de la comparaison
 */
export function removeFromCompare(gameId: number): void {
  const compare = getCompareList();
  compare.gameIds = compare.gameIds.filter(id => id !== gameId);
  saveToStorage(STORAGE_KEYS.COMPARE, compare);
}

/**
 * Vérifie si un jeu est dans la comparaison
 */
export function isInCompare(gameId: number): boolean {
  return getCompareList().gameIds.includes(gameId);
}

/**
 * Bascule l'état de comparaison d'un jeu
 */
export function toggleCompare(gameId: number): boolean {
  if (isInCompare(gameId)) {
    removeFromCompare(gameId);
    return false;
  } else {
    return addToCompare(gameId);
  }
}

/**
 * Retourne le nombre de jeux en comparaison
 */
export function getCompareCount(): number {
  return getCompareList().gameIds.length;
}

/**
 * Vide la liste de comparaison
 */
export function clearCompare(): void {
  saveToStorage(STORAGE_KEYS.COMPARE, { gameIds: [] });
}

/**
 * Vérifie si on peut encore ajouter à la comparaison
 */
export function canAddToCompare(): boolean {
  return getCompareCount() < MAX_COMPARE_ITEMS;
}

// ============================================
// Export des données
// ============================================

/**
 * Exporte les favoris en JSON
 */
export function exportFavoritesAsJson(games: Game[]): string {
  const exportData = {
    exportDate: new Date().toISOString(),
    favorites: games.map(game => ({
      id: game.id,
      name: game.name,
      rating: game.rating,
      releaseDate: game.first_release_date
        ? new Date(game.first_release_date * 1000).toISOString().split('T')[0]
        : null,
      genres: game.genres?.map(g => g.name) || [],
      platforms: game.platforms?.map(p => p.abbreviation || p.name) || []
    }))
  };

  return JSON.stringify(exportData, null, 2);
}

/**
 * Exporte les favoris en CSV
 */
export function exportFavoritesAsCsv(games: Game[]): string {
  const headers = ['ID', 'Nom', 'Note', 'Date de sortie', 'Genres', 'Plateformes'];

  const rows = games.map(game => [
    game.id.toString(),
    `"${game.name.replace(/"/g, '""')}"`,
    game.rating ? Math.round(game.rating).toString() : '',
    game.first_release_date
      ? new Date(game.first_release_date * 1000).toISOString().split('T')[0]
      : '',
    `"${(game.genres?.map(g => g.name) || []).join(', ')}"`,
    `"${(game.platforms?.map(p => p.abbreviation || p.name) || []).join(', ')}"`
  ]);

  return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
}

/**
 * Télécharge un fichier
 */
export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
