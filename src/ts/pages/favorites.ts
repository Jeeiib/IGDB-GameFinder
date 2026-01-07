/**
 * Page Favoris
 *
 * Affiche la liste des jeux favoris avec:
 * - Sélection multiple
 * - Actions groupées (comparer, supprimer)
 * - Export JSON/CSV
 */

import { getGamesByIds } from '../services/api.js';
import {
  getFavorites, removeFavorite,
  exportFavoritesAsJson, exportFavoritesAsCsv, downloadFile,
  addToCompare, clearCompare
} from '../services/storage.js';
import { navigate } from '../router.js';
import { div, h1, button, span } from '../utils/dom.js';
import { clearElement, createIcon, getElementById } from '../utils/dom.js';
import { createGameCard, createSkeletonGrid } from '../components/gameCard.js';
import { createEmptyState, showToast } from '../components/loader.js';
import { updateHeaderBadges } from '../components/header.js';
import type { Game } from '../types/igdb.js';

let loadedGames: Game[] = [];
let selectedIds: Set<number> = new Set();

/**
 * Rendu de la page favoris
 */
export async function renderFavoritesPage(container: HTMLElement): Promise<void> {
  clearElement(container);
  selectedIds = new Set();

  const favorites = getFavorites();

  const page = div({ className: 'favorites-page container' });

  // Header
  const header = div({ className: 'favorites-page__header' });

  const title = h1({ className: 'favorites-page__title' });
  title.appendChild(span({ className: 'favorites-page__title-icon', textContent: '♥' }));
  title.appendChild(span({ textContent: ' Mes Favoris' }));
  header.appendChild(title);

  // Actions header
  const headerActions = div({ className: 'favorites-page__actions' });

  // Dropdown export
  const exportBtn = button({
    className: 'btn btn-ghost',
    onClick: () => openExportModal()
  });
  exportBtn.appendChild(createIcon('download', 16));
  exportBtn.appendChild(span({ textContent: ' Exporter' }));
  headerActions.appendChild(exportBtn);

  header.appendChild(headerActions);
  page.appendChild(header);

  // Barre de sélection (cachée par défaut)
  const selectionBar = div({
    className: 'favorites-page__selection-bar hidden',
    id: 'selection-bar'
  });

  const selectionInfo = div({
    className: 'favorites-page__selection-info',
    id: 'selection-info',
    textContent: '0 jeu(x) sélectionné(s)'
  });
  selectionBar.appendChild(selectionInfo);

  const selectionActions = div({ className: 'favorites-page__selection-actions' });

  const compareSelectedBtn = button({
    className: 'btn btn-primary btn-sm',
    onClick: () => compareSelected()
  });
  compareSelectedBtn.appendChild(createIcon('compare', 14));
  compareSelectedBtn.appendChild(span({ textContent: ' Comparer' }));
  selectionActions.appendChild(compareSelectedBtn);

  const deleteSelectedBtn = button({
    className: 'btn btn-ghost btn-sm',
    onClick: () => deleteSelected()
  });
  deleteSelectedBtn.appendChild(createIcon('trash', 14));
  deleteSelectedBtn.appendChild(span({ textContent: ' Supprimer' }));
  selectionActions.appendChild(deleteSelectedBtn);

  const clearSelectionBtn = button({
    className: 'btn btn-ghost btn-sm',
    textContent: 'Annuler',
    onClick: () => {
      selectedIds.clear();
      updateSelectionUI();
      renderGames();
    }
  });
  selectionActions.appendChild(clearSelectionBtn);

  selectionBar.appendChild(selectionActions);
  page.appendChild(selectionBar);

  // Grille de favoris
  const grid = div({
    className: 'favorites-page__grid',
    id: 'favorites-grid'
  });
  page.appendChild(grid);

  container.appendChild(page);

  // Charge les jeux
  if (favorites.gameIds.length === 0) {
    grid.appendChild(createEmptyState(
      '💔',
      'Pas encore de favoris',
      'Explorez des jeux et cliquez sur ♥ pour les ajouter à vos favoris.',
      'Explorer les jeux',
      () => navigate('/')
    ));
  } else {
    grid.appendChild(createSkeletonGrid(favorites.gameIds.length));
    await loadFavoriteGames(favorites.gameIds);
  }
}

/**
 * Charge les jeux favoris
 */
async function loadFavoriteGames(gameIds: number[]): Promise<void> {
  const grid = getElementById('favorites-grid');
  if (!grid) return;

  try {
    loadedGames = await getGamesByIds(gameIds);
    renderGames();
  } catch (error) {
    console.error('Erreur lors du chargement des favoris:', error);
    grid.replaceChildren(createEmptyState(
      '⚠️',
      'Erreur de chargement',
      'Impossible de charger vos favoris.',
      'Réessayer',
      () => loadFavoriteGames(gameIds)
    ));
  }
}

/**
 * Affiche les jeux
 */
function renderGames(): void {
  const grid = getElementById('favorites-grid');
  if (!grid) return;

  clearElement(grid);

  if (loadedGames.length === 0) {
    grid.appendChild(createEmptyState(
      '💔',
      'Pas encore de favoris',
      'Explorez des jeux et cliquez sur ♥ pour les ajouter à vos favoris.',
      'Explorer les jeux',
      () => navigate('/')
    ));
    return;
  }

  loadedGames.forEach((game, index) => {
    const card = createGameCard(game, {
      selectable: true,
      selected: selectedIds.has(game.id),
      onSelect: (id, selected) => {
        if (selected) {
          selectedIds.add(id);
        } else {
          selectedIds.delete(id);
        }
        updateSelectionUI();
      },
      onFavoriteChange: (id, isFav) => {
        if (!isFav) {
          // Retire de la liste locale
          loadedGames = loadedGames.filter(g => g.id !== id);
          renderGames();
          updateHeaderBadges();
        }
      }
    });
    card.classList.add(`stagger-${(index % 6) + 1}`);
    grid.appendChild(card);
  });
}

/**
 * Met à jour l'UI de sélection
 */
function updateSelectionUI(): void {
  const selectionBar = getElementById('selection-bar');
  const selectionInfo = getElementById('selection-info');

  if (!selectionBar || !selectionInfo) return;

  if (selectedIds.size > 0) {
    selectionBar.classList.remove('hidden');
    selectionInfo.textContent = `${selectedIds.size} jeu${selectedIds.size > 1 ? 'x' : ''} sélectionné${selectedIds.size > 1 ? 's' : ''}`;
  } else {
    selectionBar.classList.add('hidden');
  }
}

/**
 * Compare les jeux sélectionnés
 */
function compareSelected(): void {
  if (selectedIds.size < 2) {
    showToast('Sélectionnez au moins 2 jeux', 'error');
    return;
  }

  if (selectedIds.size > 4) {
    showToast('Maximum 4 jeux pour la comparaison', 'error');
    return;
  }

  // Vide la comparaison actuelle et ajoute les sélectionnés
  clearCompare();
  selectedIds.forEach(id => addToCompare(id));

  navigate('/compare');
}

/**
 * Supprime les jeux sélectionnés
 */
function deleteSelected(): void {
  if (selectedIds.size === 0) return;

  // Supprime chaque jeu sélectionné
  selectedIds.forEach(id => {
    removeFavorite(id);
    loadedGames = loadedGames.filter(g => g.id !== id);
  });

  selectedIds.clear();
  updateSelectionUI();
  renderGames();
  updateHeaderBadges();

  showToast('Jeux supprimés des favoris', 'success');
}

/**
 * Ouvre la modal d'export
 */
function openExportModal(): void {
  const modalContainer = getElementById('modal-container');
  if (!modalContainer) return;

  if (loadedGames.length === 0) {
    showToast('Aucun favori à exporter', 'error');
    return;
  }

  // Définir closeModal en premier pour éviter les problèmes de hoisting
  const closeModal = () => {
    modalContainer.classList.add('hidden');
    clearElement(modalContainer);
  };

  modalContainer.classList.remove('hidden');
  clearElement(modalContainer);

  const modal = div({
    className: 'modal-container',
    onClick: (e) => {
      if (e.target === modal) closeModal();
    }
  });

  const content = div({ className: 'modal export-modal' });

  // Header
  const header = div({ className: 'modal-header' });
  header.appendChild(span({ className: 'modal-title', textContent: 'Exporter les favoris' }));

  const closeBtn = button({
    className: 'modal-close',
    onClick: closeModal
  });
  closeBtn.appendChild(createIcon('x', 20));
  header.appendChild(closeBtn);

  content.appendChild(header);

  // Body
  const body = div({ className: 'modal-body' });
  const options = div({ className: 'export-modal__options' });

  // Option JSON
  const jsonOption = div({
    className: 'export-modal__option',
    onClick: () => {
      exportAsJson();
      closeModal();
    }
  });
  jsonOption.appendChild(span({ className: 'export-modal__option-icon', textContent: '📄' }));
  const jsonInfo = div({ className: 'export-modal__option-info' });
  jsonInfo.appendChild(div({ className: 'export-modal__option-title', textContent: 'JSON' }));
  jsonInfo.appendChild(div({ className: 'export-modal__option-desc', textContent: 'Format structuré, idéal pour import' }));
  jsonOption.appendChild(jsonInfo);
  options.appendChild(jsonOption);

  // Option CSV
  const csvOption = div({
    className: 'export-modal__option',
    onClick: () => {
      exportAsCsv();
      closeModal();
    }
  });
  csvOption.appendChild(span({ className: 'export-modal__option-icon', textContent: '📊' }));
  const csvInfo = div({ className: 'export-modal__option-info' });
  csvInfo.appendChild(div({ className: 'export-modal__option-title', textContent: 'CSV' }));
  csvInfo.appendChild(div({ className: 'export-modal__option-desc', textContent: 'Compatible Excel, Google Sheets' }));
  csvOption.appendChild(csvInfo);
  options.appendChild(csvOption);

  body.appendChild(options);
  content.appendChild(body);

  modal.appendChild(content);
  modalContainer.appendChild(modal);
}

/**
 * Exporte en JSON
 */
function exportAsJson(): void {
  const json = exportFavoritesAsJson(loadedGames);
  const filename = `favoris-gamefinder-${new Date().toISOString().split('T')[0]}.json`;
  downloadFile(json, filename, 'application/json');
  showToast('Export JSON téléchargé', 'success');
}

/**
 * Exporte en CSV
 */
function exportAsCsv(): void {
  const csv = exportFavoritesAsCsv(loadedGames);
  const filename = `favoris-gamefinder-${new Date().toISOString().split('T')[0]}.csv`;
  downloadFile(csv, filename, 'text/csv');
  showToast('Export CSV téléchargé', 'success');
}
