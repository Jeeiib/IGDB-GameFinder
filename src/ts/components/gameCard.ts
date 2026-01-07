/**
 * Composant GameCard
 *
 * Affiche une carte de jeu avec image, titre, note et plateformes.
 * Utilisé dans les listes de résultats, favoris, etc.
 */

import type { Game } from '../types/igdb.js';
import { getImageUrl } from '../services/api.js';
import { isFavorite, toggleFavorite } from '../services/storage.js';
import { navigate } from '../router.js';
import { div, button, img, span } from '../utils/dom.js';
import { createIcon } from '../utils/dom.js';
import { formatRating, getYear, formatPlatforms } from '../utils/format.js';

export interface GameCardOptions {
  selectable?: boolean;
  selected?: boolean;
  onSelect?: (gameId: number, selected: boolean) => void;
  onFavoriteChange?: (gameId: number, isFavorite: boolean) => void;
}

/**
 * Crée une carte de jeu standard
 */
export function createGameCard(game: Game, options: GameCardOptions = {}): HTMLElement {
  const card = div({ className: 'game-card animate-fade-in-up' });

  if (options.selectable) {
    card.classList.add('game-card--selectable');
    if (options.selected) {
      card.classList.add('game-card--selected');
    }
  }

  // Image wrapper
  const imageWrapper = div({ className: 'game-card__image-wrapper' });

  if (game.cover?.image_id) {
    const coverImg = img({
      className: 'game-card__image',
      attributes: {
        src: getImageUrl(game.cover.image_id, 'cover_big'),
        alt: game.name,
        loading: 'lazy'
      }
    });
    imageWrapper.appendChild(coverImg);
  } else {
    const noImage = div({
      className: 'game-card__no-image',
      textContent: '🎮'
    });
    imageWrapper.appendChild(noImage);
  }

  // Checkbox pour sélection (si selectable)
  if (options.selectable) {
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'checkbox game-card__checkbox';
    checkbox.checked = options.selected || false;
    checkbox.addEventListener('click', (e) => {
      e.stopPropagation();
      const isSelected = checkbox.checked;
      card.classList.toggle('game-card--selected', isSelected);
      options.onSelect?.(game.id, isSelected);
    });
    imageWrapper.appendChild(checkbox);
  }

  // Bouton favori
  const favoriteBtn = button({
    className: `game-card__favorite ${isFavorite(game.id) ? 'is-favorite' : ''}`,
    attributes: { 'aria-label': 'Ajouter aux favoris' },
    onClick: (e) => {
      e.stopPropagation();
      const nowFavorite = toggleFavorite(game.id);
      favoriteBtn.classList.toggle('is-favorite', nowFavorite);

      // Change l'icône
      favoriteBtn.replaceChildren(createIcon(nowFavorite ? 'heart-filled' : 'heart', 18));

      options.onFavoriteChange?.(game.id, nowFavorite);
    }
  });
  favoriteBtn.appendChild(createIcon(isFavorite(game.id) ? 'heart-filled' : 'heart', 18));
  imageWrapper.appendChild(favoriteBtn);

  // Note (si disponible)
  if (game.rating) {
    const ratingBadge = div({ className: 'game-card__rating' });
    ratingBadge.appendChild(createIcon('star', 14));
    ratingBadge.appendChild(span({ textContent: formatRating(game.rating) }));
    imageWrapper.appendChild(ratingBadge);
  }

  card.appendChild(imageWrapper);

  // Contenu
  const content = div({ className: 'game-card__content' });

  const title = div({
    className: 'game-card__title',
    textContent: game.name
  });
  content.appendChild(title);

  const meta = div({ className: 'game-card__meta' });

  // Plateformes
  if (game.platforms && game.platforms.length > 0) {
    const platforms = div({ className: 'game-card__platforms' });
    const platformNames = formatPlatforms(game.platforms).slice(0, 3);
    platformNames.forEach(name => {
      platforms.appendChild(span({
        className: 'game-card__platform',
        textContent: name
      }));
    });
    if (game.platforms.length > 3) {
      platforms.appendChild(span({
        className: 'game-card__platform',
        textContent: `+${game.platforms.length - 3}`
      }));
    }
    meta.appendChild(platforms);
  }

  // Année
  if (game.first_release_date) {
    const year = span({
      className: 'game-card__year',
      textContent: getYear(game.first_release_date).toString()
    });
    meta.appendChild(year);
  }

  content.appendChild(meta);
  card.appendChild(content);

  // Navigation au clic
  card.addEventListener('click', () => {
    navigate(`/game/${game.id}`);
  });

  return card;
}

/**
 * Crée une carte de jeu compacte (pour historique, suggestions)
 */
export function createCompactGameCard(game: Game): HTMLElement {
  const card = div({
    className: 'game-card-compact',
    onClick: () => navigate(`/game/${game.id}`)
  });

  if (game.cover?.image_id) {
    const coverImg = img({
      className: 'game-card-compact__image',
      attributes: {
        src: getImageUrl(game.cover.image_id, 'cover_small'),
        alt: game.name,
        loading: 'lazy'
      }
    });
    card.appendChild(coverImg);
  }

  const content = div({ className: 'game-card-compact__content' });

  content.appendChild(div({
    className: 'game-card-compact__title',
    textContent: game.name
  }));

  const metaParts: string[] = [];
  if (game.rating) {
    metaParts.push(`★ ${formatRating(game.rating)}`);
  }
  if (game.first_release_date) {
    metaParts.push(getYear(game.first_release_date).toString());
  }

  if (metaParts.length > 0) {
    content.appendChild(div({
      className: 'game-card-compact__meta',
      textContent: metaParts.join(' • ')
    }));
  }

  card.appendChild(content);

  return card;
}

/**
 * Crée un skeleton pour le chargement
 */
export function createGameCardSkeleton(): HTMLElement {
  const card = div({ className: 'game-card' });

  const imageWrapper = div({ className: 'game-card__image-wrapper' });
  imageWrapper.appendChild(div({ className: 'skeleton skeleton-card' }));
  card.appendChild(imageWrapper);

  const content = div({ className: 'game-card__content' });
  content.appendChild(div({ className: 'skeleton skeleton-text' }));
  content.appendChild(div({ className: 'skeleton skeleton-text-sm' }));
  card.appendChild(content);

  return card;
}

/**
 * Crée une grille de skeletons
 */
export function createSkeletonGrid(count: number): HTMLElement {
  const grid = div({ className: 'search-results' });

  for (let i = 0; i < count; i++) {
    const skeleton = createGameCardSkeleton();
    skeleton.classList.add(`stagger-${(i % 6) + 1}`);
    grid.appendChild(skeleton);
  }

  return grid;
}
