/**
 * Page Recherche / Résultats
 *
 * Affiche les résultats de recherche avec:
 * - Filtres (genre, plateforme, année)
 * - Grille de résultats
 * - Pagination
 */

import { searchGames } from '../services/api.js';
import { addToSearchHistory, getPreferences } from '../services/storage.js';
import { navigate } from '../router.js';
import { div, h1, span } from '../utils/dom.js';
import { clearElement } from '../utils/dom.js';
import { createGameCard, createSkeletonGrid } from '../components/gameCard.js';
import { createFilters, createSortBar, type FiltersState } from '../components/filters.js';
import { createPagination } from '../components/pagination.js';
import { createEmptyState, showErrorIn } from '../components/loader.js';
import { setSearchValue } from '../components/header.js';
import type { SearchFilters, SortOption, Game } from '../types/igdb.js';

let currentPage = 1;
let currentFilters: SearchFilters = {
  query: '',
  sortBy: 'popularity'
};

/**
 * Rendu de la page de recherche
 */
export async function renderSearchPage(
  container: HTMLElement,
  _params: Record<string, string>,
  query: Record<string, string>
): Promise<void> {
  clearElement(container);

  // Parse les paramètres de l'URL
  currentFilters = {
    query: query.q || '',
    genreId: query.genre ? parseInt(query.genre, 10) : undefined,
    platformId: query.platform ? parseInt(query.platform, 10) : undefined,
    year: query.year ? parseInt(query.year, 10) : undefined,
    sortBy: (query.sort as SortOption) || 'popularity'
  };
  currentPage = query.page ? parseInt(query.page, 10) : 1;

  // Met à jour la barre de recherche du header
  setSearchValue(currentFilters.query);

  const page = div({ className: 'search-page container' });

  // Header de la page
  const header = div({ className: 'search-page__header' });

  const title = h1({ className: 'search-page__title' });
  if (currentFilters.query) {
    title.appendChild(span({ textContent: 'Résultats pour ' }));
    title.appendChild(span({ className: 'text-gradient', textContent: `"${currentFilters.query}"` }));
  } else {
    title.textContent = 'Tous les jeux';
  }
  header.appendChild(title);

  const countEl = div({
    className: 'search-page__count',
    id: 'results-count',
    textContent: 'Chargement...'
  });
  header.appendChild(countEl);

  page.appendChild(header);

  // Layout principal
  const layout = div({ className: 'search-page__layout' });

  // Sidebar avec filtres
  const filtersContainer = div({ id: 'filters-container' });
  layout.appendChild(filtersContainer);

  // Zone des résultats
  const resultsArea = div({ id: 'results-area' });

  // Sort bar
  const sortBarContainer = div({ id: 'sort-bar-container' });
  resultsArea.appendChild(sortBarContainer);

  // Grille de résultats
  const resultsGrid = div({
    className: 'search-results',
    id: 'results-grid'
  });
  resultsGrid.appendChild(createSkeletonGrid(12));
  resultsArea.appendChild(resultsGrid);

  // Pagination
  const paginationContainer = div({ id: 'pagination-container' });
  resultsArea.appendChild(paginationContainer);

  layout.appendChild(resultsArea);
  page.appendChild(layout);

  container.appendChild(page);

  // Charge les filtres et les résultats
  await Promise.all([
    loadFilters(),
    loadResults()
  ]);
}

/**
 * Charge le composant de filtres
 */
async function loadFilters(): Promise<void> {
  const container = document.getElementById('filters-container');
  if (!container) return;

  const filtersState: FiltersState = {
    genreId: currentFilters.genreId,
    platformId: currentFilters.platformId,
    year: currentFilters.year,
    sortBy: currentFilters.sortBy
  };

  const filtersEl = await createFilters(filtersState, {
    onChange: (newFilters) => {
      currentFilters = {
        ...currentFilters,
        ...newFilters
      };
      currentPage = 1;
      updateUrlAndReload();
    },
    onReset: () => {
      currentFilters = {
        query: currentFilters.query,
        sortBy: 'popularity'
      };
      currentPage = 1;
      updateUrlAndReload();
    }
  });

  container.replaceChildren(filtersEl);
}

/**
 * Charge les résultats de recherche
 */
async function loadResults(): Promise<void> {
  const grid = document.getElementById('results-grid');
  const sortBarContainer = document.getElementById('sort-bar-container');
  const paginationContainer = document.getElementById('pagination-container');
  const countEl = document.getElementById('results-count');

  if (!grid) return;

  // Affiche le skeleton
  grid.replaceChildren(createSkeletonGrid(12));

  try {
    const preferences = getPreferences();
    const result = await searchGames(currentFilters, currentPage, preferences.resultsPerPage);

    // Met à jour le compteur
    if (countEl) {
      countEl.textContent = `${result.pagination.totalResults} jeu${result.pagination.totalResults > 1 ? 'x' : ''} trouvé${result.pagination.totalResults > 1 ? 's' : ''}`;
    }

    // Sort bar
    if (sortBarContainer) {
      const sortBar = createSortBar(
        result.pagination.totalResults,
        currentFilters.sortBy,
        (sort) => {
          currentFilters.sortBy = sort;
          currentPage = 1;
          updateUrlAndReload();
        }
      );
      sortBarContainer.replaceChildren(sortBar);
    }

    // Résultats
    if (result.games.length === 0) {
      grid.replaceChildren(createEmptyState(
        '🔍',
        'Aucun résultat',
        'Essayez avec d\'autres termes de recherche ou modifiez les filtres.',
        'Réinitialiser',
        () => {
          currentFilters = { query: '', sortBy: 'popularity' };
          navigate('/search');
        }
      ));
    } else {
      renderResults(grid, result.games);

      // Ajoute à l'historique si c'est une recherche avec query
      if (currentFilters.query) {
        addToSearchHistory(currentFilters.query, {
          genreId: currentFilters.genreId,
          platformId: currentFilters.platformId,
          year: currentFilters.year,
          sortBy: currentFilters.sortBy
        }, result.pagination.totalResults);
      }
    }

    // Pagination
    if (paginationContainer) {
      const pagination = createPagination(result.pagination, (page) => {
        currentPage = page;
        updateUrlAndReload();
        // Scroll vers le haut
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      paginationContainer.replaceChildren(pagination);
    }

  } catch (error) {
    console.error('Erreur lors de la recherche:', error);
    showErrorIn(grid, 'Impossible de charger les résultats', loadResults);
  }
}

/**
 * Affiche les résultats dans la grille
 */
function renderResults(container: HTMLElement, games: Game[]): void {
  clearElement(container);

  games.forEach((game, index) => {
    const card = createGameCard(game);
    card.classList.add(`stagger-${(index % 6) + 1}`);
    container.appendChild(card);
  });
}

/**
 * Met à jour l'URL et recharge les résultats
 */
function updateUrlAndReload(): void {
  const queryParams: Record<string, string> = {};

  if (currentFilters.query) {
    queryParams.q = currentFilters.query;
  }
  if (currentFilters.genreId) {
    queryParams.genre = currentFilters.genreId.toString();
  }
  if (currentFilters.platformId) {
    queryParams.platform = currentFilters.platformId.toString();
  }
  if (currentFilters.year) {
    queryParams.year = currentFilters.year.toString();
  }
  if (currentFilters.sortBy && currentFilters.sortBy !== 'popularity') {
    queryParams.sort = currentFilters.sortBy;
  }
  if (currentPage > 1) {
    queryParams.page = currentPage.toString();
  }

  // Utilise navigate au lieu de updateQuery pour déclencher le re-render
  navigate('/search', queryParams);
}
