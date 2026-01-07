/**
 * Router SPA - Navigation basée sur le hash
 *
 * Gère la navigation sans rechargement de page en utilisant
 * le hash de l'URL (#/path).
 */

import type { AppRoute } from './types/igdb.js';

// Type pour les handlers de route
type RouteHandler = (params: Record<string, string>, query: Record<string, string>) => void | Promise<void>;

// Configuration des routes
interface RouteConfig {
  pattern: RegExp;
  handler: RouteHandler;
  paramNames: string[];
}

// Routes enregistrées
const routes: RouteConfig[] = [];

// Handler par défaut (404)
let notFoundHandler: () => void = () => {
  console.error('Route non trouvée');
};

// Route actuelle
let currentRoute: AppRoute | null = null;

/**
 * Parse le hash de l'URL en objet route
 */
function parseHash(hash: string): { path: string; query: Record<string, string> } {
  // Enlève le # du début
  const cleanHash = hash.startsWith('#') ? hash.slice(1) : hash;

  // Sépare le path de la query string
  const [path, queryString] = cleanHash.split('?');

  // Parse la query string
  const query: Record<string, string> = {};
  if (queryString) {
    const params = new URLSearchParams(queryString);
    params.forEach((value, key) => {
      query[key] = value;
    });
  }

  return {
    path: path || '/',
    query
  };
}

/**
 * Convertit un pattern de route en RegExp
 * Ex: '/game/:id' -> /^\/game\/([^\/]+)$/
 */
function patternToRegex(pattern: string): { regex: RegExp; paramNames: string[] } {
  const paramNames: string[] = [];

  const regexString = pattern
    .replace(/\//g, '\\/')
    .replace(/:(\w+)/g, (_, paramName) => {
      paramNames.push(paramName);
      return '([^\\/]+)';
    });

  return {
    regex: new RegExp(`^${regexString}$`),
    paramNames
  };
}

/**
 * Enregistre une route
 */
export function registerRoute(pattern: string, handler: RouteHandler): void {
  const { regex, paramNames } = patternToRegex(pattern);

  routes.push({
    pattern: regex,
    handler,
    paramNames
  });
}

/**
 * Définit le handler pour les routes non trouvées
 */
export function setNotFoundHandler(handler: () => void): void {
  notFoundHandler = handler;
}

/**
 * Trouve la route correspondant au path
 */
function findRoute(path: string): { config: RouteConfig; params: Record<string, string> } | null {
  for (const config of routes) {
    const match = path.match(config.pattern);

    if (match) {
      const params: Record<string, string> = {};

      config.paramNames.forEach((name, index) => {
        params[name] = match[index + 1];
      });

      return { config, params };
    }
  }

  return null;
}

/**
 * Gère le changement de route
 */
async function handleRouteChange(): Promise<void> {
  const hash = window.location.hash || '#/';
  const { path, query } = parseHash(hash);

  const result = findRoute(path);

  if (result) {
    currentRoute = { path, params: result.params, query };
    await result.config.handler(result.params, query);
  } else {
    currentRoute = null;
    notFoundHandler();
  }
}

/**
 * Navigue vers une nouvelle route
 */
export function navigate(path: string, query?: Record<string, string>): void {
  let hash = `#${path}`;

  if (query && Object.keys(query).length > 0) {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.set(key, value);
      }
    });
    const queryString = params.toString();
    if (queryString) {
      hash += `?${queryString}`;
    }
  }

  window.location.hash = hash;
}

/**
 * Navigue en arrière
 */
export function goBack(): void {
  window.history.back();
}

/**
 * Retourne la route actuelle
 */
export function getCurrentRoute(): AppRoute | null {
  return currentRoute;
}

/**
 * Retourne le path actuel
 */
export function getCurrentPath(): string {
  const { path } = parseHash(window.location.hash);
  return path;
}

/**
 * Retourne les paramètres de query actuels
 */
export function getCurrentQuery(): Record<string, string> {
  const { query } = parseHash(window.location.hash);
  return query;
}

/**
 * Met à jour les paramètres de query sans changer le path
 */
export function updateQuery(updates: Record<string, string | undefined>): void {
  const { path, query } = parseHash(window.location.hash);

  const newQuery = { ...query };

  Object.entries(updates).forEach(([key, value]) => {
    if (value === undefined || value === '') {
      delete newQuery[key];
    } else {
      newQuery[key] = value;
    }
  });

  navigate(path, newQuery);
}

/**
 * Construit une URL avec le hash
 */
export function buildUrl(path: string, query?: Record<string, string>): string {
  let url = `#${path}`;

  if (query && Object.keys(query).length > 0) {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.set(key, value);
      }
    });
    const queryString = params.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  return url;
}

/**
 * Initialise le router
 */
export function initRouter(): void {
  // Écoute les changements de hash
  window.addEventListener('hashchange', handleRouteChange);

  // Gère la route initiale
  handleRouteChange();
}

/**
 * Détruit le router (cleanup)
 */
export function destroyRouter(): void {
  window.removeEventListener('hashchange', handleRouteChange);
  routes.length = 0;
  currentRoute = null;
}
