/**
 * Service d'authentification OAuth2 pour l'API IGDB/Twitch
 *
 * L'API IGDB nécessite un token OAuth2 obtenu via Twitch.
 * Ce token est valide 60 jours et doit être rafraîchi ensuite.
 */

import type { AuthTokenResponse, StoredToken, ApiConfig } from '../types/igdb.js';

// URL de l'API d'authentification Twitch
const CORS_PROXY = 'https://corsproxy.io/?';
const TWITCH_AUTH_URL = 'https://id.twitch.tv/oauth2/token';

// Marge de sécurité avant expiration (1 heure en ms)
const EXPIRATION_MARGIN = 60 * 60 * 1000;

// Credentials API (en production, utiliser un backend proxy)
const API_CONFIG: ApiConfig = {
  clientId: '6i6vjinu9s9vlas3xmugr9h3neca6w',
  clientSecret: '6r9d1cyj9xrue7993h9fxl7cruzfyr'
};

// Token en mémoire
let currentToken: StoredToken | null = null;

/**
 * Vérifie si le token actuel est valide
 */
function isTokenValid(): boolean {
  if (!currentToken) return false;
  // Vérifie si le token expire dans moins d'1 heure
  return currentToken.expiresAt > Date.now() + EXPIRATION_MARGIN;
}

/**
 * Récupère le token depuis le localStorage
 */
function loadStoredToken(): StoredToken | null {
  try {
    const stored = localStorage.getItem('igdb_token');
    if (!stored) return null;

    const token: StoredToken = JSON.parse(stored);

    // Vérifie que le token n'est pas expiré
    if (token.expiresAt > Date.now() + EXPIRATION_MARGIN) {
      return token;
    }

    // Token expiré, on le supprime
    localStorage.removeItem('igdb_token');
    return null;
  } catch {
    localStorage.removeItem('igdb_token');
    return null;
  }
}

/**
 * Sauvegarde le token dans le localStorage
 */
function saveToken(token: StoredToken): void {
  try {
    localStorage.setItem('igdb_token', JSON.stringify(token));
  } catch (error) {
    console.warn('Impossible de sauvegarder le token:', error);
  }
}

/**
 * Demande un nouveau token à l'API Twitch
 */
async function fetchNewToken(): Promise<StoredToken> {
  const params = new URLSearchParams({
    client_id: API_CONFIG.clientId,
    client_secret: API_CONFIG.clientSecret,
    grant_type: 'client_credentials'
  });

  // Utilise le proxy CORS pour éviter les erreurs CORS dans le navigateur
  const proxyUrl = `${CORS_PROXY}${encodeURIComponent(TWITCH_AUTH_URL)}`;

  const response = await fetch(proxyUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: params.toString()
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Erreur d'authentification: ${response.status} - ${errorText}`);
  }

  const data: AuthTokenResponse = await response.json();

  // Calcule la date d'expiration
  const expiresAt = Date.now() + (data.expires_in * 1000);

  const token: StoredToken = {
    accessToken: data.access_token,
    expiresAt
  };

  return token;
}

/**
 * Obtient un token valide (depuis le cache ou en demandant un nouveau)
 */
export async function getToken(): Promise<string> {
  // Vérifie si le token en mémoire est valide
  if (currentToken && isTokenValid()) {
    return currentToken.accessToken;
  }

  // Essaie de charger depuis le localStorage
  const storedToken = loadStoredToken();
  if (storedToken) {
    currentToken = storedToken;
    return currentToken.accessToken;
  }

  // Demande un nouveau token
  console.log('Demande d\'un nouveau token IGDB...');
  currentToken = await fetchNewToken();
  saveToken(currentToken);
  console.log('Nouveau token obtenu, expire le:', new Date(currentToken.expiresAt).toLocaleString());

  return currentToken.accessToken;
}

/**
 * Retourne les headers d'authentification pour les requêtes IGDB
 */
export async function getAuthHeaders(): Promise<Record<string, string>> {
  const token = await getToken();

  return {
    'Client-ID': API_CONFIG.clientId,
    'Authorization': `Bearer ${token}`
  };
}

/**
 * Force le rafraîchissement du token
 */
export async function refreshToken(): Promise<void> {
  currentToken = null;
  localStorage.removeItem('igdb_token');
  await getToken();
}

/**
 * Retourne le Client-ID (utile pour certaines opérations)
 */
export function getClientId(): string {
  return API_CONFIG.clientId;
}
