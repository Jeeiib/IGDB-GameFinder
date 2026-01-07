/**
 * Point d'entrée de l'application
 *
 * Initialise le router, le header, le thème et les routes.
 */

import { initRouter, registerRoute, setNotFoundHandler } from './router.js';
import { initTheme } from './services/storage.js';
import { getToken } from './services/auth.js';
import { mountHeader } from './components/header.js';
import { createEmptyState } from './components/loader.js';
import { getElementById, clearElement } from './utils/dom.js';

// Import des pages
import { renderHomePage } from './pages/home.js';
import { renderSearchPage } from './pages/search.js';
import { renderDetailsPage } from './pages/details.js';
import { renderFavoritesPage } from './pages/favorites.js';
import { renderComparePage } from './pages/compare.js';

/**
 * Initialise l'application
 */
async function initApp(): Promise<void> {
  console.log('🎮 GameFinder - Initialisation...');

  // Initialise le thème
  initTheme();

  // Monte le header
  mountHeader();

  // Vérifie l'authentification (obtient un token)
  try {
    await getToken();
    console.log('✅ Authentification réussie');
  } catch (error) {
    console.error('❌ Erreur d\'authentification:', error);
    showAuthError();
    return;
  }

  // Configure les routes
  setupRoutes();

  // Initialise le router
  initRouter();

  console.log('✅ Application initialisée');
}

/**
 * Configure les routes de l'application
 */
function setupRoutes(): void {
  const mainContainer = getElementById<HTMLElement>('app-main');
  if (!mainContainer) {
    console.error('Container principal non trouvé');
    return;
  }

  // Page d'accueil
  registerRoute('/', () => {
    renderHomePage(mainContainer);
  });

  // Page de recherche
  registerRoute('/search', (params, query) => {
    renderSearchPage(mainContainer, params, query);
  });

  // Page de détails d'un jeu
  registerRoute('/game/:id', (params) => {
    renderDetailsPage(mainContainer, params);
  });

  // Page favoris
  registerRoute('/favorites', () => {
    renderFavoritesPage(mainContainer);
  });

  // Page comparaison
  registerRoute('/compare', (params, query) => {
    renderComparePage(mainContainer, params, query);
  });

  // Page 404
  setNotFoundHandler(() => {
    clearElement(mainContainer);
    mainContainer.appendChild(createEmptyState(
      '🔍',
      'Page non trouvée',
      'La page que vous recherchez n\'existe pas.',
      'Retour à l\'accueil',
      () => {
        window.location.hash = '#/';
      }
    ));
  });
}

/**
 * Affiche une erreur d'authentification
 */
function showAuthError(): void {
  const mainContainer = getElementById<HTMLElement>('app-main');
  if (!mainContainer) return;

  clearElement(mainContainer);
  mainContainer.appendChild(createEmptyState(
    '🔒',
    'Erreur d\'authentification',
    'Impossible de se connecter à l\'API IGDB. Vérifiez vos credentials.',
    'Réessayer',
    () => {
      window.location.reload();
    }
  ));
}

// Lance l'application au chargement du DOM
document.addEventListener('DOMContentLoaded', initApp);
