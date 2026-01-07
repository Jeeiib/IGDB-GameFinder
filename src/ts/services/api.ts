/**
 * Service API IGDB
 *
 * Gère les appels à l'API IGDB avec:
 * - Cache en mémoire pour éviter les requêtes répétées
 * - Rate limiting (4 requêtes/seconde)
 * - Gestion des erreurs et retry automatique
 */

import { getAuthHeaders, refreshToken } from './auth.js';
import type {
  Game,
  Genre,
  Platform,
  SearchFilters,
  SearchResult,
  SortConfig,
  ImageSize
} from '../types/igdb.js';

// URL de base de l'API IGDB
// Proxy CORS pour les appels depuis le navigateur
const CORS_PROXY = 'https://corsproxy.io/?';
const IGDB_BASE_URL = 'https://api.igdb.com/v4';

// Configuration du cache (durée en ms)
const CACHE_DURATION = {
  STATIC: 24 * 60 * 60 * 1000,    // 24h pour genres/plateformes
  SEARCH: 5 * 60 * 1000,          // 5min pour les recherches
  GAME: 15 * 60 * 1000            // 15min pour les détails d'un jeu
};

// Rate limiting: 4 requêtes par seconde
const RATE_LIMIT_DELAY = 250; // ms entre chaque requête

// ============================================
// Cache en mémoire
// ============================================

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry<unknown>>();

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }

  return entry.data as T;
}

function setCache<T>(key: string, data: T, duration: number): void {
  cache.set(key, {
    data,
    expiresAt: Date.now() + duration
  });
}

// ============================================
// Rate Limiting
// ============================================

let lastRequestTime = 0;
const requestQueue: Array<() => void> = [];
let isProcessingQueue = false;

async function processQueue(): Promise<void> {
  if (isProcessingQueue || requestQueue.length === 0) return;

  isProcessingQueue = true;

  while (requestQueue.length > 0) {
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTime;

    if (timeSinceLastRequest < RATE_LIMIT_DELAY) {
      await new Promise(resolve =>
        setTimeout(resolve, RATE_LIMIT_DELAY - timeSinceLastRequest)
      );
    }

    const nextRequest = requestQueue.shift();
    if (nextRequest) {
      lastRequestTime = Date.now();
      nextRequest();
    }
  }

  isProcessingQueue = false;
}

function enqueueRequest<T>(requestFn: () => Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    requestQueue.push(async () => {
      try {
        const result = await requestFn();
        resolve(result);
      } catch (error) {
        reject(error);
      }
    });

    processQueue();
  });
}

// ============================================
// Requêtes API
// ============================================

/**
 * Effectue une requête vers l'API IGDB
 */
async function fetchFromIGDB<T>(
  endpoint: string,
  body: string,
  retryCount = 0
): Promise<T> {
  const headers = await getAuthHeaders();

  // Utilise le proxy CORS pour éviter les erreurs CORS dans le navigateur
  const targetUrl = `${IGDB_BASE_URL}/${endpoint}`;
  const proxyUrl = `${CORS_PROXY}${encodeURIComponent(targetUrl)}`;

  const response = await fetch(proxyUrl, {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'text/plain'
    },
    body
  });

  // Gestion du rate limit (429)
  if (response.status === 429) {
    if (retryCount < 3) {
      console.warn(`Rate limit atteint, retry ${retryCount + 1}/3...`);
      await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
      return fetchFromIGDB<T>(endpoint, body, retryCount + 1);
    }
    throw new Error('Rate limit dépassé. Veuillez réessayer plus tard.');
  }

  // Gestion du token expiré (401)
  if (response.status === 401) {
    if (retryCount < 1) {
      console.warn('Token expiré, rafraîchissement...');
      await refreshToken();
      return fetchFromIGDB<T>(endpoint, body, retryCount + 1);
    }
    throw new Error('Erreur d\'authentification. Veuillez rafraîchir la page.');
  }

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Erreur API IGDB: ${response.status} - ${errorText}`);
  }

  return response.json();
}

/**
 * Requête avec rate limiting
 */
function apiRequest<T>(endpoint: string, body: string): Promise<T> {
  return enqueueRequest(() => fetchFromIGDB<T>(endpoint, body));
}

// ============================================
// Fonctions publiques
// ============================================

/**
 * Recherche de jeux avec filtres
 */
export async function searchGames(
  filters: SearchFilters,
  page = 1,
  limit = 20
): Promise<SearchResult> {
  const offset = (page - 1) * limit;
  const cacheKey = `search:${JSON.stringify(filters)}:${page}:${limit}`;

  // Vérifie le cache
  const cached = getCached<SearchResult>(cacheKey);
  if (cached) return cached;

  // Construit la requête
  const conditions: string[] = [];

  if (filters.query) {
    conditions.push(`name ~ *"${filters.query}"*`);
  }

  if (filters.genreId) {
    conditions.push(`genres = [${filters.genreId}]`);
  }

  if (filters.platformId) {
    conditions.push(`platforms = [${filters.platformId}]`);
  }

  if (filters.year) {
    const startOfYear = new Date(filters.year, 0, 1).getTime() / 1000;
    const endOfYear = new Date(filters.year, 11, 31, 23, 59, 59).getTime() / 1000;
    conditions.push(`first_release_date >= ${startOfYear} & first_release_date <= ${endOfYear}`);
  }

  // Tri
  const sortConfig = getSortConfig(filters.sortBy);
  const sortClause = `sort ${sortConfig.field} ${sortConfig.order}`;

  // Requête pour le total
  const countBody = conditions.length > 0
    ? `where ${conditions.join(' & ')}; limit 500;`
    : 'limit 500;';

  const countResult = await apiRequest<Game[]>('games', countBody);
  const totalResults = countResult.length;

  // Requête pour les données
  const whereClause = conditions.length > 0 ? `where ${conditions.join(' & ')};` : '';

  const body = `
    fields name, slug, summary, rating, rating_count, first_release_date,
           cover.image_id, genres.name, genres.slug,
           platforms.name, platforms.abbreviation;
    ${whereClause}
    ${sortClause};
    limit ${limit};
    offset ${offset};
  `.trim();

  const games = await apiRequest<Game[]>('games', body);

  const result: SearchResult = {
    games,
    pagination: {
      currentPage: page,
      totalResults,
      resultsPerPage: limit
    }
  };

  // Met en cache
  setCache(cacheKey, result, CACHE_DURATION.SEARCH);

  return result;
}

/**
 * Récupère les détails complets d'un jeu
 */
export async function getGameById(id: number): Promise<Game | null> {
  const cacheKey = `game:${id}`;

  // Vérifie le cache
  const cached = getCached<Game>(cacheKey);
  if (cached) return cached;

  const body = `
    fields name, slug, summary, storyline, rating, rating_count,
           aggregated_rating, aggregated_rating_count,
           first_release_date, url,
           cover.image_id, cover.width, cover.height,
           screenshots.image_id, screenshots.width, screenshots.height,
           videos.video_id, videos.name,
           genres.id, genres.name, genres.slug,
           platforms.id, platforms.name, platforms.abbreviation,
           involved_companies.company.name, involved_companies.developer, involved_companies.publisher,
           websites.url, websites.category,
           game_modes.name, themes.name,
           similar_games;
    where id = ${id};
  `.trim();

  const games = await apiRequest<Game[]>('games', body);

  if (games.length === 0) return null;

  const game = games[0];

  // Met en cache
  setCache(cacheKey, game, CACHE_DURATION.GAME);

  return game;
}

/**
 * Récupère plusieurs jeux par leurs IDs
 */
export async function getGamesByIds(ids: number[]): Promise<Game[]> {
  if (ids.length === 0) return [];

  // Vérifie le cache pour chaque jeu
  const cachedGames: Game[] = [];
  const missingIds: number[] = [];

  for (const id of ids) {
    const cached = getCached<Game>(`game:${id}`);
    if (cached) {
      cachedGames.push(cached);
    } else {
      missingIds.push(id);
    }
  }

  if (missingIds.length === 0) {
    return cachedGames;
  }

  const body = `
    fields name, slug, summary, rating, rating_count, first_release_date,
           cover.image_id, genres.name, platforms.name, platforms.abbreviation;
    where id = (${missingIds.join(',')});
    limit ${missingIds.length};
  `.trim();

  const fetchedGames = await apiRequest<Game[]>('games', body);

  // Met en cache
  for (const game of fetchedGames) {
    setCache(`game:${game.id}`, game, CACHE_DURATION.GAME);
  }

  return [...cachedGames, ...fetchedGames];
}

/**
 * Récupère tous les genres
 */
export async function getGenres(): Promise<Genre[]> {
  const cacheKey = 'genres:all';

  // Vérifie le cache
  const cached = getCached<Genre[]>(cacheKey);
  if (cached) return cached;

  const body = `
    fields id, name, slug;
    limit 50;
    sort name asc;
  `.trim();

  const genres = await apiRequest<Genre[]>('genres', body);

  // Met en cache
  setCache(cacheKey, genres, CACHE_DURATION.STATIC);

  return genres;
}

/**
 * Récupère toutes les plateformes principales
 */
export async function getPlatforms(): Promise<Platform[]> {
  const cacheKey = 'platforms:all';

  // Vérifie le cache
  const cached = getCached<Platform[]>(cacheKey);
  if (cached) return cached;

  // IDs des plateformes principales
  const mainPlatformIds = [
    6,    // PC
    48,   // PS4
    167,  // PS5
    49,   // Xbox One
    169,  // Xbox Series
    130,  // Nintendo Switch
    34,   // Android
    39    // iOS
  ];

  const body = `
    fields id, name, abbreviation, slug;
    where id = (${mainPlatformIds.join(',')});
    sort name asc;
  `.trim();

  const platforms = await apiRequest<Platform[]>('platforms', body);

  // Met en cache
  setCache(cacheKey, platforms, CACHE_DURATION.STATIC);

  return platforms;
}

/**
 * Récupère les jeux populaires
 */
export async function getPopularGames(limit = 10): Promise<Game[]> {
  const cacheKey = `popular:${limit}`;

  const cached = getCached<Game[]>(cacheKey);
  if (cached) return cached;

  const body = `
    fields name, slug, rating, rating_count, first_release_date,
           cover.image_id, genres.name, platforms.abbreviation;
    where rating_count > 100 & cover != null;
    sort rating desc;
    limit ${limit};
  `.trim();

  const games = await apiRequest<Game[]>('games', body);

  setCache(cacheKey, games, CACHE_DURATION.SEARCH);

  return games;
}

/**
 * Récupère les sorties récentes
 */
export async function getRecentGames(limit = 10): Promise<Game[]> {
  const cacheKey = `recent:${limit}`;

  const cached = getCached<Game[]>(cacheKey);
  if (cached) return cached;

  const now = Math.floor(Date.now() / 1000);
  const threeMonthsAgo = now - (90 * 24 * 60 * 60);

  const body = `
    fields name, slug, rating, first_release_date,
           cover.image_id, genres.name, platforms.abbreviation;
    where first_release_date >= ${threeMonthsAgo}
        & first_release_date <= ${now}
        & cover != null;
    sort first_release_date desc;
    limit ${limit};
  `.trim();

  const games = await apiRequest<Game[]>('games', body);

  setCache(cacheKey, games, CACHE_DURATION.SEARCH);

  return games;
}

// ============================================
// Utilitaires
// ============================================

/**
 * Convertit l'option de tri en configuration pour l'API
 */
function getSortConfig(sortBy: SearchFilters['sortBy']): SortConfig {
  const configs: Record<SearchFilters['sortBy'], SortConfig> = {
    popularity: { field: 'rating_count', order: 'desc' },
    rating: { field: 'rating', order: 'desc' },
    release_date_desc: { field: 'first_release_date', order: 'desc' },
    release_date_asc: { field: 'first_release_date', order: 'asc' },
    name_asc: { field: 'name', order: 'asc' },
    name_desc: { field: 'name', order: 'desc' }
  };

  return configs[sortBy] || configs.popularity;
}

/**
 * Construit l'URL d'une image IGDB
 */
export function getImageUrl(imageId: string, size: ImageSize = 'cover_big'): string {
  return `https://images.igdb.com/igdb/image/upload/t_${size}/${imageId}.jpg`;
}

/**
 * Construit l'URL d'une vidéo YouTube
 */
export function getYouTubeUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}

/**
 * Construit l'URL embed d'une vidéo YouTube
 */
export function getYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube.com/embed/${videoId}`;
}

/**
 * Vide le cache (utile pour forcer le rafraîchissement)
 */
export function clearCache(): void {
  cache.clear();
}
