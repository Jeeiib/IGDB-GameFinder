/**
 * Page Comparaison
 *
 * Compare 2 à 4 jeux côte à côte:
 * - Note
 * - Date de sortie
 * - Genres
 * - Plateformes
 */

import { getGamesByIds, getImageUrl } from '../services/api.js';
import { getCompareList, removeFromCompare, clearCompare } from '../services/storage.js';
import { navigate } from '../router.js';
import { div, h1, p, button, span, img } from '../utils/dom.js';
import { clearElement, createIcon } from '../utils/dom.js';
import { formatDate, formatRating, formatGenres, formatPlatforms } from '../utils/format.js';
import { createEmptyState, createLoader, showToast } from '../components/loader.js';
import { updateHeaderBadges } from '../components/header.js';
import type { Game } from '../types/igdb.js';

let comparedGames: Game[] = [];

/**
 * Rendu de la page de comparaison
 */
export async function renderComparePage(
  container: HTMLElement,
  params: Record<string, string>,
  query: Record<string, string>
): Promise<void> {
  clearElement(container);

  const page = div({ className: 'compare-page container' });

  // Header
  const header = div({ className: 'compare-page__header' });
  header.appendChild(h1({ className: 'compare-page__title', textContent: '⚖️ Comparaison' }));
  header.appendChild(p({
    className: 'compare-page__subtitle',
    textContent: 'Comparez jusqu\'à 4 jeux côte à côte'
  }));
  page.appendChild(header);

  // Contenu
  const content = div({ id: 'compare-content' });
  content.appendChild(createLoader());
  page.appendChild(content);

  container.appendChild(page);

  // Détermine les IDs à comparer
  let gameIds: number[] = [];

  // Priorité aux query params
  if (query.ids) {
    gameIds = query.ids.split(',').map(id => parseInt(id, 10)).filter(id => !isNaN(id));
  } else {
    // Sinon utilise la liste stockée
    gameIds = getCompareList().gameIds;
  }

  if (gameIds.length < 2) {
    content.replaceChildren(createEmptyState(
      '⚖️',
      'Pas assez de jeux',
      'Ajoutez au moins 2 jeux à la comparaison depuis les fiches de jeux.',
      'Explorer les jeux',
      () => navigate('/')
    ));
    return;
  }

  // Charge les jeux
  try {
    comparedGames = await getGamesByIds(gameIds);

    if (comparedGames.length < 2) {
      content.replaceChildren(createEmptyState(
        '⚖️',
        'Jeux non trouvés',
        'Certains jeux de la comparaison n\'existent plus.',
        'Retour à l\'accueil',
        () => navigate('/')
      ));
      return;
    }

    renderCompareTable(content);
  } catch (error) {
    console.error('Erreur lors du chargement des jeux:', error);
    content.replaceChildren(createEmptyState(
      '⚠️',
      'Erreur de chargement',
      'Impossible de charger les jeux pour la comparaison.',
      'Réessayer',
      () => renderComparePage(container, params, query)
    ));
  }
}

/**
 * Affiche le tableau de comparaison
 */
function renderCompareTable(container: HTMLElement): void {
  clearElement(container);

  const table = div({ className: 'compare-table' });

  // Set CSS variable pour le nombre de colonnes
  const inner = div({ className: 'compare-table__inner' });
  inner.style.setProperty('--compare-count', comparedGames.length.toString());

  // Ligne d'en-tête (jeux)
  // Cellule vide pour l'alignement
  inner.appendChild(div({ className: 'compare-table__header' }));

  // Headers des jeux
  comparedGames.forEach(game => {
    const headerCell = div({ className: 'compare-table__header' });

    if (game.cover?.image_id) {
      headerCell.appendChild(img({
        className: 'compare-table__header-cover',
        attributes: {
          src: getImageUrl(game.cover.image_id, 'cover_big'),
          alt: game.name
        }
      }));
    }

    headerCell.appendChild(div({
      className: 'compare-table__header-title',
      textContent: game.name
    }));

    // Actions
    const actions = div({ className: 'compare-table__header-actions' });

    const viewBtn = button({
      className: 'btn btn-ghost btn-sm',
      onClick: () => navigate(`/game/${game.id}`)
    });
    viewBtn.appendChild(createIcon('external-link', 14));
    actions.appendChild(viewBtn);

    const removeBtn = button({
      className: 'btn btn-ghost btn-sm',
      onClick: () => {
        removeFromCompare(game.id);
        comparedGames = comparedGames.filter(g => g.id !== game.id);
        updateHeaderBadges();

        if (comparedGames.length < 2) {
          container.replaceChildren(createEmptyState(
            '⚖️',
            'Pas assez de jeux',
            'Ajoutez au moins 2 jeux à la comparaison.',
            'Explorer les jeux',
            () => navigate('/')
          ));
        } else {
          renderCompareTable(container);
        }
      }
    });
    removeBtn.appendChild(createIcon('x', 14));
    actions.appendChild(removeBtn);

    headerCell.appendChild(actions);
    inner.appendChild(headerCell);
  });

  // Ligne Note
  addCompareRow(inner, 'Note', comparedGames.map(game => {
    if (game.rating) {
      return {
        value: `★ ${formatRating(game.rating)}`,
        highlight: true
      };
    }
    return { value: 'N/A', highlight: false };
  }), 'rating');

  // Ligne Date de sortie
  addCompareRow(inner, 'Sortie', comparedGames.map(game => ({
    value: game.first_release_date ? formatDate(game.first_release_date) : 'N/A',
    highlight: false
  })));

  // Ligne Genres
  addCompareRow(inner, 'Genres', comparedGames.map(game => ({
    value: game.genres ? formatGenres(game.genres).join(', ') : 'N/A',
    highlight: false
  })));

  // Ligne Plateformes
  addCompareRow(inner, 'Plateformes', comparedGames.map(game => ({
    value: game.platforms ? formatPlatforms(game.platforms).join(', ') : 'N/A',
    highlight: false
  })));

  // Ligne Développeur
  addCompareRow(inner, 'Développeur', comparedGames.map(game => {
    const developer = game.involved_companies?.find(ic => ic.developer);
    return {
      value: developer?.company.name || 'N/A',
      highlight: false
    };
  }));

  // Ligne Éditeur
  addCompareRow(inner, 'Éditeur', comparedGames.map(game => {
    const publisher = game.involved_companies?.find(ic => ic.publisher);
    return {
      value: publisher?.company.name || 'N/A',
      highlight: false
    };
  }));

  table.appendChild(inner);

  // Actions globales
  const actions = div({ className: 'compare-page__actions', attributes: { style: 'margin-top: var(--space-xl); display: flex; gap: var(--space-md); justify-content: center;' } });

  const clearBtn = button({
    className: 'btn btn-ghost',
    onClick: () => {
      clearCompare();
      updateHeaderBadges();
      navigate('/');
      showToast('Comparaison vidée', 'success');
    }
  });
  clearBtn.appendChild(createIcon('trash', 16));
  clearBtn.appendChild(span({ textContent: ' Vider la comparaison' }));
  actions.appendChild(clearBtn);

  container.appendChild(table);
  container.appendChild(actions);
}

/**
 * Ajoute une ligne au tableau de comparaison
 */
function addCompareRow(
  container: HTMLElement,
  label: string,
  values: Array<{ value: string; highlight: boolean }>,
  highlightBest?: 'rating'
): void {
  // Label
  container.appendChild(div({
    className: 'compare-table__label',
    textContent: label
  }));

  // Trouve la meilleure valeur pour highlight
  let bestIndex = -1;
  if (highlightBest === 'rating') {
    let bestRating = 0;
    values.forEach((v, i) => {
      const match = v.value.match(/★ (\d+)/);
      if (match) {
        const rating = parseInt(match[1], 10);
        if (rating > bestRating) {
          bestRating = rating;
          bestIndex = i;
        }
      }
    });
  }

  // Valeurs
  values.forEach((v, index) => {
    const isHighlight = index === bestIndex;
    container.appendChild(div({
      className: `compare-table__cell ${isHighlight ? 'compare-table__cell--highlight' : ''}`,
      textContent: v.value
    }));
  });
}
