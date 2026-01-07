/**
 * Composant Header
 *
 * Barre de navigation principale avec:
 * - Logo
 * - Barre de recherche
 * - Toggle thème
 * - Accès favoris
 * - Historique de recherche
 */

import { navigate } from '../router.js';
import {
  getTheme,
  toggleTheme,
  getFavoritesCount,
  getSearchHistory,
  clearSearchHistory,
  getCompareCount
} from '../services/storage.js';
import {
  div, button, a, input, span
} from '../utils/dom.js';
import { createIcon, debounce, getElementById, setVisible } from '../utils/dom.js';
import { formatRelativeTime } from '../utils/format.js';

let searchInput: HTMLInputElement | null = null;
let historyDropdown: HTMLElement | null = null;

/**
 * Crée et monte le header
 */
export function createHeader(): HTMLElement {
  const header = div({ className: 'header__inner' });

  // Logo
  const logo = a({
    className: 'header__logo',
    attributes: { href: '#/' }
  });
  logo.appendChild(span({ className: 'header__logo-icon', textContent: '🎮' }));
  logo.appendChild(span({ className: 'header__logo-text', textContent: 'GameFinder' }));
  header.appendChild(logo);

  // Barre de recherche
  const searchWrapper = div({ className: 'header__search input-wrapper' });

  const searchIcon = div({ className: 'input-icon' });
  searchIcon.appendChild(createIcon('search', 18));
  searchWrapper.appendChild(searchIcon);

  searchInput = input({
    className: 'header__search-input input-with-icon',
    attributes: {
      type: 'text',
      placeholder: 'Rechercher un jeu...',
      'aria-label': 'Rechercher un jeu'
    },
    onKeyDown: (e) => {
      if ((e as KeyboardEvent).key === 'Enter' && searchInput?.value.trim()) {
        navigate('/search', { q: searchInput.value.trim() });
        hideHistoryDropdown();
      }
    },
    onInput: debounce(() => {
      if (searchInput?.value.trim()) {
        // Optionnel: suggestions en temps réel
      }
    }, 300)
  }) as HTMLInputElement;

  searchInput.addEventListener('focus', showHistoryDropdown);
  searchInput.addEventListener('blur', () => {
    // Délai pour permettre le clic sur les items
    setTimeout(hideHistoryDropdown, 200);
  });

  searchWrapper.appendChild(searchInput);
  header.appendChild(searchWrapper);

  // Navigation droite
  const nav = div({ className: 'header__nav' });

  // Bouton historique
  const historyWrapper = div({ className: 'header__history dropdown' });
  const historyBtn = button({
    className: 'btn-icon',
    attributes: { 'aria-label': 'Historique de recherche' },
    onClick: toggleHistoryDropdown
  });
  historyBtn.appendChild(createIcon('clock', 20));
  historyWrapper.appendChild(historyBtn);

  // Dropdown historique (créé mais caché)
  historyDropdown = createHistoryDropdown();
  historyDropdown.classList.add('hidden');
  historyWrapper.appendChild(historyDropdown);

  nav.appendChild(historyWrapper);

  // Bouton toggle thème
  const themeBtn = button({
    className: 'btn-icon',
    attributes: { 'aria-label': 'Changer le thème' },
    onClick: () => {
      const newTheme = toggleTheme();
      updateThemeIcon(themeBtn, newTheme);
    }
  });
  updateThemeIcon(themeBtn, getTheme());
  nav.appendChild(themeBtn);

  // Bouton comparaison
  const compareWrapper = div({ className: 'header__nav-btn' });
  const compareBtn = button({
    className: 'btn-icon',
    attributes: { 'aria-label': 'Comparer des jeux' },
    onClick: () => navigate('/compare')
  });
  compareBtn.appendChild(createIcon('compare', 20));
  compareWrapper.appendChild(compareBtn);

  const compareCount = getCompareCount();
  if (compareCount > 0) {
    compareWrapper.appendChild(span({
      className: 'badge header__nav-badge',
      textContent: compareCount.toString()
    }));
  }
  nav.appendChild(compareWrapper);

  // Bouton favoris
  const favWrapper = div({ className: 'header__nav-btn' });
  const favBtn = button({
    className: 'btn-icon',
    attributes: { 'aria-label': 'Mes favoris' },
    onClick: () => navigate('/favorites')
  });
  favBtn.appendChild(createIcon('heart', 20));
  favWrapper.appendChild(favBtn);

  const favCount = getFavoritesCount();
  if (favCount > 0) {
    favWrapper.appendChild(span({
      className: 'badge header__nav-badge',
      textContent: favCount.toString()
    }));
  }
  nav.appendChild(favWrapper);

  header.appendChild(nav);

  return header;
}

/**
 * Met à jour l'icône du bouton thème
 */
function updateThemeIcon(btn: HTMLElement, theme: 'dark' | 'light'): void {
  btn.replaceChildren(createIcon(theme === 'dark' ? 'sun' : 'moon', 20));
}

/**
 * Crée le dropdown d'historique
 */
function createHistoryDropdown(): HTMLElement {
  const dropdown = div({ className: 'header__history-dropdown dropdown__content' });
  updateHistoryDropdown(dropdown);
  return dropdown;
}

/**
 * Met à jour le contenu du dropdown historique
 */
function updateHistoryDropdown(dropdown: HTMLElement): void {
  dropdown.replaceChildren();

  const history = getSearchHistory();

  const header = div({ className: 'header__history-title' });
  header.appendChild(span({ textContent: 'Recherches récentes' }));

  if (history.length > 0) {
    const clearBtn = button({
      className: 'header__history-clear',
      textContent: 'Effacer',
      onClick: (e) => {
        e.stopPropagation();
        clearSearchHistory();
        updateHistoryDropdown(dropdown);
      }
    });
    header.appendChild(clearBtn);
  }
  dropdown.appendChild(header);

  if (history.length === 0) {
    dropdown.appendChild(div({
      className: 'header__history-item',
      textContent: 'Aucune recherche récente'
    }));
    return;
  }

  history.slice(0, 8).forEach(item => {
    const historyItem = div({
      className: 'header__history-item',
      onClick: () => {
        navigate('/search', {
          q: item.query,
          ...(item.filters.genreId && { genre: item.filters.genreId.toString() }),
          ...(item.filters.platformId && { platform: item.filters.platformId.toString() }),
          ...(item.filters.year && { year: item.filters.year.toString() })
        });
        hideHistoryDropdown();
      }
    });

    const queryDiv = div({ className: 'header__history-query' });
    queryDiv.appendChild(createIcon('search', 14));
    queryDiv.appendChild(span({ textContent: ` ${item.query}` }));
    historyItem.appendChild(queryDiv);

    historyItem.appendChild(div({
      className: 'header__history-meta',
      textContent: `${item.resultsCount} résultats • ${formatRelativeTime(item.timestamp)}`
    }));

    dropdown.appendChild(historyItem);
  });
}

/**
 * Affiche le dropdown historique
 */
function showHistoryDropdown(): void {
  if (historyDropdown) {
    updateHistoryDropdown(historyDropdown);
    setVisible(historyDropdown, true);
  }
}

/**
 * Cache le dropdown historique
 */
function hideHistoryDropdown(): void {
  if (historyDropdown) {
    setVisible(historyDropdown, false);
  }
}

/**
 * Toggle le dropdown historique
 */
function toggleHistoryDropdown(): void {
  if (historyDropdown) {
    const isHidden = historyDropdown.classList.contains('hidden');
    if (isHidden) {
      showHistoryDropdown();
    } else {
      hideHistoryDropdown();
    }
  }
}

/**
 * Met à jour les badges du header
 */
export function updateHeaderBadges(): void {
  const headerEl = getElementById('app-header');
  if (!headerEl) return;

  // Met à jour badge favoris
  const favBadge = headerEl.querySelector('.header__nav-btn:last-child .badge');
  const favCount = getFavoritesCount();
  if (favBadge) {
    if (favCount > 0) {
      favBadge.textContent = favCount.toString();
      (favBadge as HTMLElement).classList.remove('hidden');
    } else {
      (favBadge as HTMLElement).classList.add('hidden');
    }
  }

  // Met à jour badge comparaison
  const compareBadge = headerEl.querySelector('.header__nav-btn:nth-last-child(2) .badge');
  const compareCount = getCompareCount();
  if (compareBadge) {
    if (compareCount > 0) {
      compareBadge.textContent = compareCount.toString();
      (compareBadge as HTMLElement).classList.remove('hidden');
    } else {
      (compareBadge as HTMLElement).classList.add('hidden');
    }
  }
}

/**
 * Met à jour la valeur de la recherche
 */
export function setSearchValue(value: string): void {
  if (searchInput) {
    searchInput.value = value;
  }
}

/**
 * Focus sur la barre de recherche
 */
export function focusSearch(): void {
  searchInput?.focus();
}

/**
 * Monte le header dans le DOM
 */
export function mountHeader(): void {
  const headerContainer = getElementById('app-header');
  if (headerContainer) {
    headerContainer.replaceChildren(createHeader());
  }
}
