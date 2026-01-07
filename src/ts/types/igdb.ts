/**
 * Types pour l'API IGDB
 * Documentation: https://api-docs.igdb.com/
 */

// ============================================
// Types API IGDB
// ============================================

/**
 * Jeu vidéo - entité principale
 */
export interface Game {
  id: number;
  name: string;
  slug?: string;
  summary?: string;
  storyline?: string;
  rating?: number;
  rating_count?: number;
  aggregated_rating?: number;
  aggregated_rating_count?: number;
  total_rating?: number;
  total_rating_count?: number;
  first_release_date?: number;
  created_at?: number;
  updated_at?: number;
  cover?: Cover;
  screenshots?: Screenshot[];
  videos?: Video[];
  genres?: Genre[];
  platforms?: Platform[];
  involved_companies?: InvolvedCompany[];
  websites?: Website[];
  game_modes?: GameMode[];
  themes?: Theme[];
  similar_games?: number[];
  url?: string;
}

/**
 * Image de couverture
 */
export interface Cover {
  id: number;
  image_id: string;
  width?: number;
  height?: number;
}

/**
 * Capture d'écran
 */
export interface Screenshot {
  id: number;
  image_id: string;
  width?: number;
  height?: number;
}

/**
 * Vidéo (YouTube)
 */
export interface Video {
  id: number;
  video_id: string;
  name?: string;
}

/**
 * Genre de jeu
 */
export interface Genre {
  id: number;
  name: string;
  slug: string;
}

/**
 * Plateforme de jeu
 */
export interface Platform {
  id: number;
  name: string;
  slug?: string;
  abbreviation?: string;
  platform_logo?: PlatformLogo;
}

/**
 * Logo de plateforme
 */
export interface PlatformLogo {
  id: number;
  image_id: string;
}

/**
 * Entreprise impliquée (développeur/éditeur)
 */
export interface InvolvedCompany {
  id: number;
  company: Company;
  developer: boolean;
  publisher: boolean;
  porting?: boolean;
  supporting?: boolean;
}

/**
 * Entreprise
 */
export interface Company {
  id: number;
  name: string;
  slug?: string;
  logo?: CompanyLogo;
}

/**
 * Logo d'entreprise
 */
export interface CompanyLogo {
  id: number;
  image_id: string;
}

/**
 * Site web associé
 */
export interface Website {
  id: number;
  url: string;
  category: WebsiteCategory;
}

/**
 * Catégories de sites web
 */
export enum WebsiteCategory {
  Official = 1,
  Wikia = 2,
  Wikipedia = 3,
  Facebook = 4,
  Twitter = 5,
  Twitch = 6,
  Instagram = 8,
  YouTube = 9,
  iPhone = 10,
  iPad = 11,
  Android = 12,
  Steam = 13,
  Reddit = 14,
  Itch = 15,
  EpicGames = 16,
  GOG = 17,
  Discord = 18
}

/**
 * Mode de jeu
 */
export interface GameMode {
  id: number;
  name: string;
  slug: string;
}

/**
 * Thème de jeu
 */
export interface Theme {
  id: number;
  name: string;
  slug: string;
}

// ============================================
// Types pour les images IGDB
// ============================================

/**
 * Tailles d'images disponibles sur IGDB
 */
export type ImageSize =
  | 'cover_small'      // 90x128
  | 'cover_big'        // 264x374
  | 'screenshot_med'   // 569x320
  | 'screenshot_big'   // 889x500
  | 'screenshot_huge'  // 1280x720
  | 'logo_med'         // 284x160
  | 'thumb'            // 90x90
  | '720p'             // 1280x720
  | '1080p';           // 1920x1080

// ============================================
// Types Application
// ============================================

/**
 * Filtres de recherche
 */
export interface SearchFilters {
  query: string;
  genreId?: number;
  platformId?: number;
  year?: number;
  sortBy: SortOption;
}

/**
 * Options de tri
 */
export type SortOption =
  | 'popularity'
  | 'rating'
  | 'release_date_desc'
  | 'release_date_asc'
  | 'name_asc'
  | 'name_desc';

/**
 * Configuration de tri pour l'API
 */
export interface SortConfig {
  field: string;
  order: 'asc' | 'desc';
}

/**
 * État de pagination
 */
export interface PaginationState {
  currentPage: number;
  totalResults: number;
  resultsPerPage: number;
}

/**
 * Résultat de recherche paginé
 */
export interface SearchResult {
  games: Game[];
  pagination: PaginationState;
}

// ============================================
// Types Stockage Local
// ============================================

/**
 * Favoris utilisateur
 */
export interface UserFavorites {
  gameIds: number[];
  addedAt: Record<number, number>;
}

/**
 * Élément d'historique de recherche
 */
export interface SearchHistoryItem {
  query: string;
  filters: Omit<SearchFilters, 'query'>;
  timestamp: number;
  resultsCount: number;
}

/**
 * Préférences utilisateur
 */
export interface UserPreferences {
  theme: 'dark' | 'light';
  resultsPerPage: 12 | 20 | 40;
}

/**
 * Jeux en comparaison
 */
export interface CompareList {
  gameIds: number[];
}

// ============================================
// Types État de l'Application
// ============================================

/**
 * État générique d'une page/composant
 */
export type PageState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'empty' }
  | { status: 'error'; message: string };

/**
 * Route de l'application
 */
export interface AppRoute {
  path: string;
  params: Record<string, string>;
  query: Record<string, string>;
}

// ============================================
// Types API Auth
// ============================================

/**
 * Réponse d'authentification Twitch
 */
export interface AuthTokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
}

/**
 * Token stocké avec métadonnées
 */
export interface StoredToken {
  accessToken: string;
  expiresAt: number;
}

// ============================================
// Types Utilitaires
// ============================================

/**
 * Configuration des credentials API
 */
export interface ApiConfig {
  clientId: string;
  clientSecret: string;
}

/**
 * Options pour les requêtes API
 */
export interface ApiRequestOptions {
  endpoint: string;
  body: string;
}

/**
 * Erreur API personnalisée
 */
export interface ApiError {
  status: number;
  message: string;
  endpoint?: string;
}
