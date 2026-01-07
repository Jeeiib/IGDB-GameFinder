/**
 * Composant Pagination
 *
 * Navigation entre les pages de résultats.
 */

import type { PaginationState } from '../types/igdb.js';
import { div, button, span } from '../utils/dom.js';
import { createIcon } from '../utils/dom.js';

/**
 * Crée le composant de pagination
 */
export function createPagination(
  state: PaginationState,
  onPageChange: (page: number) => void
): HTMLElement {
  const { currentPage, totalResults, resultsPerPage } = state;
  const totalPages = Math.ceil(totalResults / resultsPerPage);

  // Ne pas afficher si une seule page
  if (totalPages <= 1) {
    return div({ className: 'pagination hidden' });
  }

  const container = div({ className: 'pagination' });

  // Bouton précédent
  const prevBtn = button({
    className: 'pagination__btn',
    attributes: {
      'aria-label': 'Page précédente',
      ...(currentPage === 1 ? { disabled: 'true' } : {})
    },
    onClick: () => {
      if (currentPage > 1) {
        onPageChange(currentPage - 1);
      }
    }
  });
  prevBtn.appendChild(createIcon('chevron-left', 16));
  if (currentPage === 1) {
    prevBtn.setAttribute('disabled', 'true');
  }
  container.appendChild(prevBtn);

  // Numéros de page
  const pages = getPageNumbers(currentPage, totalPages);

  pages.forEach((page) => {
    if (page === '...') {
      container.appendChild(span({
        className: 'pagination__ellipsis',
        textContent: '...'
      }));
    } else {
      const pageNum = page as number;
      const pageBtn = button({
        className: `pagination__btn ${pageNum === currentPage ? 'is-active' : ''}`,
        textContent: pageNum.toString(),
        onClick: () => {
          if (pageNum !== currentPage) {
            onPageChange(pageNum);
          }
        }
      });
      container.appendChild(pageBtn);
    }
  });

  // Bouton suivant
  const nextBtn = button({
    className: 'pagination__btn',
    attributes: {
      'aria-label': 'Page suivante',
      ...(currentPage === totalPages ? { disabled: 'true' } : {})
    },
    onClick: () => {
      if (currentPage < totalPages) {
        onPageChange(currentPage + 1);
      }
    }
  });
  nextBtn.appendChild(createIcon('chevron-right', 16));
  if (currentPage === totalPages) {
    nextBtn.setAttribute('disabled', 'true');
  }
  container.appendChild(nextBtn);

  return container;
}

/**
 * Génère les numéros de page à afficher
 * Affiche: première page, dernière page, page courante et 1 page de chaque côté
 * Avec des ellipsis si nécessaire
 */
function getPageNumbers(current: number, total: number): (number | '...')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | '...')[] = [];

  // Toujours la première page
  pages.push(1);

  // Ellipsis ou page 2
  if (current > 3) {
    pages.push('...');
  } else if (current > 2) {
    pages.push(2);
  }

  // Pages autour de la page courante
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let i = start; i <= end; i++) {
    if (!pages.includes(i)) {
      pages.push(i);
    }
  }

  // Ellipsis ou avant-dernière page
  if (current < total - 2) {
    pages.push('...');
  } else if (current < total - 1) {
    if (!pages.includes(total - 1)) {
      pages.push(total - 1);
    }
  }

  // Toujours la dernière page
  if (!pages.includes(total)) {
    pages.push(total);
  }

  return pages;
}

/**
 * Crée un indicateur de page simple (ex: "Page 1 sur 5")
 */
export function createPageIndicator(state: PaginationState): HTMLElement {
  const totalPages = Math.ceil(state.totalResults / state.resultsPerPage);

  return div({
    className: 'pagination__indicator',
    textContent: `Page ${state.currentPage} sur ${totalPages}`
  });
}
