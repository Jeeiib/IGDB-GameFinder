/**
 * Composant Filters
 *
 * Panneau de filtres pour la recherche:
 * - Genre
 * - Plateforme
 * - Année
 * - Tri
 */

import type { Genre, Platform, SortOption } from '../types/igdb.js';
import { getGenres, getPlatforms } from '../services/api.js';
import { div, select, option, button, label } from '../utils/dom.js';
import { createIcon } from '../utils/dom.js';
import { generateYearRange, getCurrentYear } from '../utils/format.js';

export interface FiltersState {
  genreId?: number;
  platformId?: number;
  year?: number;
  sortBy: SortOption;
}

export interface FiltersCallbacks {
  onChange: (filters: FiltersState) => void;
  onReset: () => void;
}

let currentFilters: FiltersState = { sortBy: 'popularity' };
let genresList: Genre[] = [];
let platformsList: Platform[] = [];

/**
 * Crée le composant de filtres
 */
export async function createFilters(
  initialFilters: FiltersState,
  callbacks: FiltersCallbacks
): Promise<HTMLElement> {
  currentFilters = { ...initialFilters };

  const container = div({ className: 'filters' });
  const card = div({ className: 'filters__card' });

  // Titre
  const title = div({ className: 'filters__title' });
  title.appendChild(createIcon('filter', 20));
  title.appendChild(document.createTextNode(' Filtres'));
  card.appendChild(title);

  // Chargement des données
  try {
    [genresList, platformsList] = await Promise.all([
      getGenres(),
      getPlatforms()
    ]);
  } catch (error) {
    console.error('Erreur lors du chargement des filtres:', error);
  }

  // Filtre Genre
  card.appendChild(createFilterGroup(
    'Genre',
    createGenreSelect(callbacks)
  ));

  // Filtre Plateforme
  card.appendChild(createFilterGroup(
    'Plateforme',
    createPlatformSelect(callbacks)
  ));

  // Filtre Année
  card.appendChild(createFilterGroup(
    'Année',
    createYearSelect(callbacks)
  ));

  // Tri
  card.appendChild(createFilterGroup(
    'Trier par',
    createSortSelect(callbacks)
  ));

  // Actions
  const actions = div({ className: 'filters__actions' });

  const resetBtn = button({
    className: 'btn btn-ghost',
    textContent: 'Réinitialiser',
    onClick: () => {
      resetFilters();
      callbacks.onReset();
    }
  });
  actions.appendChild(resetBtn);

  card.appendChild(actions);
  container.appendChild(card);

  return container;
}

/**
 * Crée un groupe de filtre avec label
 */
function createFilterGroup(labelText: string, control: HTMLElement): HTMLElement {
  const group = div({ className: 'filters__group' });

  const lbl = label({
    className: 'filters__label',
    textContent: labelText
  });
  group.appendChild(lbl);
  group.appendChild(control);

  return group;
}

/**
 * Crée le select des genres
 */
function createGenreSelect(callbacks: FiltersCallbacks): HTMLSelectElement {
  const sel = select({
    className: 'select',
    onChange: (e) => {
      const value = (e.target as HTMLSelectElement).value;
      currentFilters.genreId = value ? parseInt(value, 10) : undefined;
      callbacks.onChange(currentFilters);
    }
  }) as HTMLSelectElement;

  sel.appendChild(option({ textContent: 'Tous les genres', attributes: { value: '' } }));

  genresList.forEach(genre => {
    const opt = option({
      textContent: genre.name,
      attributes: { value: genre.id.toString() }
    });
    if (currentFilters.genreId === genre.id) {
      opt.selected = true;
    }
    sel.appendChild(opt);
  });

  return sel;
}

/**
 * Crée le select des plateformes
 */
function createPlatformSelect(callbacks: FiltersCallbacks): HTMLSelectElement {
  const sel = select({
    className: 'select',
    onChange: (e) => {
      const value = (e.target as HTMLSelectElement).value;
      currentFilters.platformId = value ? parseInt(value, 10) : undefined;
      callbacks.onChange(currentFilters);
    }
  }) as HTMLSelectElement;

  sel.appendChild(option({ textContent: 'Toutes les plateformes', attributes: { value: '' } }));

  platformsList.forEach(platform => {
    const opt = option({
      textContent: platform.name,
      attributes: { value: platform.id.toString() }
    });
    if (currentFilters.platformId === platform.id) {
      opt.selected = true;
    }
    sel.appendChild(opt);
  });

  return sel;
}

/**
 * Crée le select des années
 */
function createYearSelect(callbacks: FiltersCallbacks): HTMLSelectElement {
  const sel = select({
    className: 'select',
    onChange: (e) => {
      const value = (e.target as HTMLSelectElement).value;
      currentFilters.year = value ? parseInt(value, 10) : undefined;
      callbacks.onChange(currentFilters);
    }
  }) as HTMLSelectElement;

  sel.appendChild(option({ textContent: 'Toutes les années', attributes: { value: '' } }));

  const years = generateYearRange(1980, getCurrentYear());
  years.forEach(year => {
    const opt = option({
      textContent: year.toString(),
      attributes: { value: year.toString() }
    });
    if (currentFilters.year === year) {
      opt.selected = true;
    }
    sel.appendChild(opt);
  });

  return sel;
}

/**
 * Crée le select de tri
 */
function createSortSelect(callbacks: FiltersCallbacks): HTMLSelectElement {
  const sortOptions: Array<{ value: SortOption; label: string }> = [
    { value: 'popularity', label: 'Popularité' },
    { value: 'rating', label: 'Note' },
    { value: 'release_date_desc', label: 'Date (récent)' },
    { value: 'release_date_asc', label: 'Date (ancien)' },
    { value: 'name_asc', label: 'Nom (A-Z)' },
    { value: 'name_desc', label: 'Nom (Z-A)' }
  ];

  const sel = select({
    className: 'select',
    onChange: (e) => {
      currentFilters.sortBy = (e.target as HTMLSelectElement).value as SortOption;
      callbacks.onChange(currentFilters);
    }
  }) as HTMLSelectElement;

  sortOptions.forEach(opt => {
    const optEl = option({
      textContent: opt.label,
      attributes: { value: opt.value }
    });
    if (currentFilters.sortBy === opt.value) {
      optEl.selected = true;
    }
    sel.appendChild(optEl);
  });

  return sel;
}

/**
 * Réinitialise les filtres
 */
function resetFilters(): void {
  currentFilters = { sortBy: 'popularity' };
}

/**
 * Retourne les filtres actuels
 */
export function getCurrentFilters(): FiltersState {
  return { ...currentFilters };
}

/**
 * Crée une barre de tri simplifiée (pour le haut des résultats)
 */
export function createSortBar(
  totalResults: number,
  currentSort: SortOption,
  onChange: (sort: SortOption) => void
): HTMLElement {
  const bar = div({ className: 'sort-bar' });

  bar.appendChild(div({
    className: 'sort-bar__info',
    textContent: `${totalResults} jeu${totalResults > 1 ? 'x' : ''} trouvé${totalResults > 1 ? 's' : ''}`
  }));

  const sortOptions: Array<{ value: SortOption; label: string }> = [
    { value: 'popularity', label: 'Popularité' },
    { value: 'rating', label: 'Note' },
    { value: 'release_date_desc', label: 'Date (récent)' },
    { value: 'name_asc', label: 'Nom (A-Z)' }
  ];

  const sel = select({
    className: 'select sort-bar__select',
    onChange: (e) => {
      onChange((e.target as HTMLSelectElement).value as SortOption);
    }
  }) as HTMLSelectElement;

  sortOptions.forEach(opt => {
    const optEl = option({
      textContent: opt.label,
      attributes: { value: opt.value }
    });
    if (currentSort === opt.value) {
      optEl.selected = true;
    }
    sel.appendChild(optEl);
  });

  bar.appendChild(sel);

  return bar;
}
