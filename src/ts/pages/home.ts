/**
 * Page Accueil
 *
 * Page d'accueil avec:
 * - Hero avec barre de recherche
 * - Jeux populaires
 * - Sorties récentes
 */

import { getPopularGames, getRecentGames } from '../services/api.js';
import { navigate } from '../router.js';
import { div, h1, h2, p, input, section, a, span } from '../utils/dom.js';
import { createIcon, clearElement } from '../utils/dom.js';
import { createGameCard, createSkeletonGrid } from '../components/gameCard.js';
import { showErrorIn } from '../components/loader.js';
import type { Game } from '../types/igdb.js';

/**
 * Rendu de la page d'accueil
 */
export async function renderHomePage(container: HTMLElement): Promise<void> {
  clearElement(container);

  const page = div({ className: 'home container' });

  // Hero Section
  const hero = div({ className: 'home__hero' });

  const title = h1({ className: 'home__title' });
  title.appendChild(span({ textContent: 'Découvrez les ' }));
  title.appendChild(span({ className: 'text-gradient', textContent: 'meilleurs jeux' }));
  hero.appendChild(title);

  hero.appendChild(p({
    className: 'home__subtitle',
    textContent: 'Explorez des milliers de jeux vidéo, consultez les notes, et créez votre liste de favoris.'
  }));

  // Grande barre de recherche
  const searchWrapper = div({ className: 'home__search-wrapper input-wrapper' });

  const searchIcon = div({ className: 'home__search-icon' });
  searchIcon.appendChild(createIcon('search', 24));
  searchWrapper.appendChild(searchIcon);

  const searchInput = input({
    className: 'input search-input-large input-with-icon',
    attributes: {
      type: 'text',
      placeholder: 'Rechercher un jeu...',
      'aria-label': 'Rechercher un jeu'
    },
    onKeyDown: (e) => {
      if ((e as KeyboardEvent).key === 'Enter') {
        const value = (e.target as HTMLInputElement).value.trim();
        if (value) {
          navigate('/search', { q: value });
        }
      }
    }
  });
  searchWrapper.appendChild(searchInput);

  hero.appendChild(searchWrapper);
  page.appendChild(hero);

  // Section Jeux Populaires
  const popularSection = createGameSection(
    '🔥',
    'Jeux populaires',
    '/search?sort=popularity',
    'popular-games'
  );
  page.appendChild(popularSection);

  // Section Sorties Récentes
  const recentSection = createGameSection(
    '✨',
    'Sorties récentes',
    '/search?sort=release_date_desc',
    'recent-games'
  );
  page.appendChild(recentSection);

  container.appendChild(page);

  // Charge les données
  await loadHomeData();
}

/**
 * Crée une section de jeux
 */
function createGameSection(
  icon: string,
  title: string,
  viewAllLink: string,
  gridId: string
): HTMLElement {
  const sectionEl = section({ className: 'home__section animate-fade-in-up' });

  const header = div({ className: 'home__section-header' });

  const titleEl = h2({ className: 'home__section-title' });
  titleEl.appendChild(span({ className: 'home__section-title-icon', textContent: icon }));
  titleEl.appendChild(span({ textContent: ` ${title}` }));
  header.appendChild(titleEl);

  const viewAllEl = a({
    className: 'home__section-link',
    attributes: { href: `#${viewAllLink}` }
  });
  viewAllEl.appendChild(span({ textContent: 'Voir tout ' }));
  viewAllEl.appendChild(createIcon('chevron-right', 16));
  header.appendChild(viewAllEl);

  sectionEl.appendChild(header);

  // Grid pour les jeux (avec skeleton initial)
  const grid = div({
    className: 'home__games-grid',
    id: gridId
  });
  grid.appendChild(createSkeletonGrid(5));
  sectionEl.appendChild(grid);

  return sectionEl;
}

/**
 * Charge les données de la page d'accueil
 */
async function loadHomeData(): Promise<void> {
  // Charge en parallèle
  const [popularResult, recentResult] = await Promise.allSettled([
    loadPopularGames(),
    loadRecentGames()
  ]);

  if (popularResult.status === 'rejected') {
    console.error('Erreur chargement jeux populaires:', popularResult.reason);
  }
  if (recentResult.status === 'rejected') {
    console.error('Erreur chargement sorties récentes:', recentResult.reason);
  }
}

/**
 * Charge les jeux populaires
 */
async function loadPopularGames(): Promise<void> {
  const grid = document.getElementById('popular-games');
  if (!grid) return;

  try {
    const games = await getPopularGames(12);
    renderGameGrid(grid, games);
  } catch (error) {
    showErrorIn(grid, 'Impossible de charger les jeux populaires', () => loadPopularGames());
  }
}

/**
 * Charge les sorties récentes
 */
async function loadRecentGames(): Promise<void> {
  const grid = document.getElementById('recent-games');
  if (!grid) return;

  try {
    const games = await getRecentGames(12);
    renderGameGrid(grid, games);
  } catch (error) {
    showErrorIn(grid, 'Impossible de charger les sorties récentes', () => loadRecentGames());
  }
}

/**
 * Affiche une grille de jeux
 */
function renderGameGrid(container: HTMLElement, games: Game[]): void {
  clearElement(container);

  games.forEach((game, index) => {
    const card = createGameCard(game);
    card.classList.add(`stagger-${(index % 6) + 1}`);
    container.appendChild(card);
  });
}
