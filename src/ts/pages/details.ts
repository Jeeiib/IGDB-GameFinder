/**
 * Page Détails d'un jeu
 *
 * Affiche les informations complètes d'un jeu:
 * - Cover et infos principales
 * - Description
 * - Screenshots
 * - Vidéos
 * - Liens
 */

import { getGameById, getImageUrl, getYouTubeEmbedUrl, getGamesByIds } from '../services/api.js';
import {
  isFavorite, toggleFavorite,
  isInCompare, toggleCompare, canAddToCompare
} from '../services/storage.js';
import { navigate } from '../router.js';
import { div, h1, h2, p, button, img, span, a, section, iframe } from '../utils/dom.js';
import { clearElement, createIcon, getElementById } from '../utils/dom.js';
import { formatDate, formatRating, formatNumber, formatWebsiteName, getWebsiteIcon } from '../utils/format.js';
import { createLoader, createErrorState, showToast } from '../components/loader.js';
import { createGameCard } from '../components/gameCard.js';
import { updateHeaderBadges } from '../components/header.js';
import type { Game } from '../types/igdb.js';

/**
 * Rendu de la page de détails
 */
export async function renderDetailsPage(
  container: HTMLElement,
  params: Record<string, string>
): Promise<void> {
  clearElement(container);

  const gameId = parseInt(params.id, 10);

  if (isNaN(gameId)) {
    container.appendChild(createErrorState('ID de jeu invalide', () => navigate('/')));
    return;
  }

  // Loader
  container.appendChild(createLoader());

  try {
    const game = await getGameById(gameId);

    if (!game) {
      container.replaceChildren(createErrorState(
        'Ce jeu n\'existe pas ou a été supprimé.',
        () => navigate('/')
      ));
      return;
    }

    renderGameDetails(container, game);

  } catch (error) {
    console.error('Erreur lors du chargement du jeu:', error);
    container.replaceChildren(createErrorState(
      'Impossible de charger les détails du jeu.',
      () => renderDetailsPage(container, params)
    ));
  }
}

/**
 * Affiche les détails du jeu
 */
function renderGameDetails(container: HTMLElement, game: Game): void {
  clearElement(container);

  const page = div({ className: 'game-details container animate-fade-in' });

  // Hero Section
  const hero = div({ className: 'game-details__hero' });

  // Cover
  const coverWrapper = div({ className: 'game-details__cover-wrapper' });
  if (game.cover?.image_id) {
    const coverImg = img({
      className: 'game-details__cover',
      attributes: {
        src: getImageUrl(game.cover.image_id, 'cover_big'),
        alt: game.name
      }
    });
    coverWrapper.appendChild(coverImg);
  }
  hero.appendChild(coverWrapper);

  // Info
  const info = div({ className: 'game-details__info' });

  // Titre
  info.appendChild(h1({
    className: 'game-details__title',
    textContent: game.name
  }));

  // Meta (note, date)
  const meta = div({ className: 'game-details__meta' });

  if (game.rating) {
    const ratingItem = div({ className: 'game-details__meta-item' });
    const ratingBadge = div({ className: 'game-details__rating' });
    ratingBadge.appendChild(createIcon('star', 18));
    ratingBadge.appendChild(span({ textContent: ` ${formatRating(game.rating)}` }));
    ratingItem.appendChild(ratingBadge);

    if (game.rating_count) {
      ratingItem.appendChild(span({
        className: 'game-details__rating-count',
        textContent: `(${formatNumber(game.rating_count)} avis)`
      }));
    }
    meta.appendChild(ratingItem);
  }

  if (game.first_release_date) {
    meta.appendChild(div({
      className: 'game-details__meta-item game-details__release-date',
      children: [
        createIcon('calendar', 16),
        span({ textContent: ` ${formatDate(game.first_release_date)}` })
      ]
    }));
  }

  info.appendChild(meta);

  // Développeur / Éditeur
  if (game.involved_companies && game.involved_companies.length > 0) {
    const companies = div({ className: 'game-details__companies' });

    const developer = game.involved_companies.find(ic => ic.developer);
    const publisher = game.involved_companies.find(ic => ic.publisher);

    if (developer) {
      companies.appendChild(span({ textContent: 'Développé par ' }));
      companies.appendChild(span({
        className: 'game-details__company-name',
        textContent: developer.company.name
      }));
    }

    if (publisher && publisher !== developer) {
      if (developer) {
        companies.appendChild(span({ textContent: ' • ' }));
      }
      companies.appendChild(span({ textContent: 'Édité par ' }));
      companies.appendChild(span({
        className: 'game-details__company-name',
        textContent: publisher.company.name
      }));
    }

    info.appendChild(companies);
  }

  // Tags (genres + plateformes)
  const tags = div({ className: 'game-details__tags' });

  if (game.genres) {
    game.genres.forEach(genre => {
      tags.appendChild(span({
        className: 'tag tag-genre',
        textContent: genre.name
      }));
    });
  }

  if (game.platforms) {
    game.platforms.slice(0, 5).forEach(platform => {
      tags.appendChild(span({
        className: 'tag tag-platform',
        textContent: platform.abbreviation || platform.name
      }));
    });
  }

  info.appendChild(tags);

  // Actions
  const actions = div({ className: 'game-details__actions' });

  // Bouton Favori
  const favBtn = button({
    className: `btn ${isFavorite(game.id) ? 'btn-primary' : 'btn-secondary'}`,
    onClick: () => {
      const nowFavorite = toggleFavorite(game.id);
      favBtn.className = `btn ${nowFavorite ? 'btn-primary' : 'btn-secondary'}`;
      favBtn.replaceChildren(
        createIcon(nowFavorite ? 'heart-filled' : 'heart', 18),
        span({ textContent: nowFavorite ? ' Retirer des favoris' : ' Ajouter aux favoris' })
      );
      updateHeaderBadges();
      showToast(nowFavorite ? 'Ajouté aux favoris' : 'Retiré des favoris', 'success');
    }
  });
  favBtn.appendChild(createIcon(isFavorite(game.id) ? 'heart-filled' : 'heart', 18));
  favBtn.appendChild(span({ textContent: isFavorite(game.id) ? ' Retirer des favoris' : ' Ajouter aux favoris' }));
  actions.appendChild(favBtn);

  // Bouton Comparer
  const compareBtn = button({
    className: `btn ${isInCompare(game.id) ? 'btn-primary' : 'btn-ghost'}`,
    onClick: () => {
      if (!isInCompare(game.id) && !canAddToCompare()) {
        showToast('Maximum 4 jeux en comparaison', 'error');
        return;
      }
      const nowComparing = toggleCompare(game.id);
      compareBtn.className = `btn ${nowComparing ? 'btn-primary' : 'btn-ghost'}`;
      compareBtn.replaceChildren(
        createIcon('compare', 18),
        span({ textContent: nowComparing ? ' Retirer de la comparaison' : ' Comparer' })
      );
      updateHeaderBadges();
      showToast(nowComparing ? 'Ajouté à la comparaison' : 'Retiré de la comparaison', 'success');
    }
  });
  compareBtn.appendChild(createIcon('compare', 18));
  compareBtn.appendChild(span({ textContent: isInCompare(game.id) ? ' Retirer de la comparaison' : ' Comparer' }));
  actions.appendChild(compareBtn);

  // Bouton Partager
  const shareBtn = button({
    className: 'btn btn-ghost',
    onClick: async () => {
      const url = window.location.href;
      try {
        await navigator.clipboard.writeText(url);
        showToast('Lien copié !', 'success');
      } catch {
        showToast('Impossible de copier le lien', 'error');
      }
    }
  });
  shareBtn.appendChild(createIcon('share', 18));
  shareBtn.appendChild(span({ textContent: ' Partager' }));
  actions.appendChild(shareBtn);

  info.appendChild(actions);
  hero.appendChild(info);
  page.appendChild(hero);

  // Description
  if (game.summary || game.storyline) {
    const descSection = section({ className: 'game-details__section' });
    descSection.appendChild(h2({ className: 'game-details__section-title', textContent: 'Description' }));

    if (game.summary) {
      descSection.appendChild(p({
        className: 'game-details__description',
        textContent: game.summary
      }));
    }

    if (game.storyline) {
      descSection.appendChild(h2({ className: 'game-details__section-title', textContent: 'Histoire' }));
      descSection.appendChild(p({
        className: 'game-details__description',
        textContent: game.storyline
      }));
    }

    page.appendChild(descSection);
  }

  // Screenshots
  if (game.screenshots && game.screenshots.length > 0) {
    const screenshotsSection = section({ className: 'game-details__section' });
    screenshotsSection.appendChild(h2({ className: 'game-details__section-title', textContent: 'Screenshots' }));

    const screenshotsGrid = div({ className: 'game-details__screenshots' });

    game.screenshots.slice(0, 6).forEach((screenshot, index) => {
      const screenshotEl = div({
        className: 'game-details__screenshot',
        onClick: () => openScreenshotModal(game.screenshots!, index)
      });
      screenshotEl.appendChild(img({
        attributes: {
          src: getImageUrl(screenshot.image_id, 'screenshot_med'),
          alt: `Screenshot ${index + 1}`,
          loading: 'lazy'
        }
      }));
      screenshotsGrid.appendChild(screenshotEl);
    });

    screenshotsSection.appendChild(screenshotsGrid);
    page.appendChild(screenshotsSection);
  }

  // Vidéos
  if (game.videos && game.videos.length > 0) {
    const videosSection = section({ className: 'game-details__section' });
    videosSection.appendChild(h2({ className: 'game-details__section-title', textContent: 'Vidéos' }));

    const videosGrid = div({ className: 'game-details__videos' });

    game.videos.slice(0, 3).forEach(video => {
      const videoEl = div({ className: 'game-details__video' });
      videoEl.appendChild(iframe({
        attributes: {
          src: getYouTubeEmbedUrl(video.video_id),
          title: video.name || 'Vidéo',
          allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
          allowfullscreen: 'true'
        }
      }));
      videosGrid.appendChild(videoEl);
    });

    videosSection.appendChild(videosGrid);
    page.appendChild(videosSection);
  }

  // Liens
  if (game.websites && game.websites.length > 0) {
    const linksSection = section({ className: 'game-details__section' });
    linksSection.appendChild(h2({ className: 'game-details__section-title', textContent: 'Liens' }));

    const linksContainer = div({ className: 'game-details__websites' });

    // Filtre et trie les liens importants
    const importantCategories = [1, 13, 16, 17, 9]; // Official, Steam, Epic, GOG, YouTube
    const sortedWebsites = [...game.websites].sort((a, b) => {
      const aIndex = importantCategories.indexOf(a.category);
      const bIndex = importantCategories.indexOf(b.category);
      if (aIndex === -1 && bIndex === -1) return 0;
      if (aIndex === -1) return 1;
      if (bIndex === -1) return -1;
      return aIndex - bIndex;
    });

    sortedWebsites.slice(0, 6).forEach(website => {
      const linkEl = a({
        className: 'game-details__website-link',
        attributes: {
          href: website.url,
          target: '_blank',
          rel: 'noopener noreferrer'
        }
      });
      linkEl.appendChild(createIcon(getWebsiteIcon(website.category), 16));
      linkEl.appendChild(span({ textContent: ` ${formatWebsiteName(website.category)}` }));
      linksContainer.appendChild(linkEl);
    });

    linksSection.appendChild(linksContainer);
    page.appendChild(linksSection);
  }

  // Jeux similaires
  if (game.similar_games && game.similar_games.length > 0) {
    const similarSection = section({ className: 'game-details__section' });
    similarSection.appendChild(h2({ className: 'game-details__section-title', textContent: 'Jeux similaires' }));

    const similarGrid = div({
      className: 'game-details__similar',
      id: 'similar-games'
    });
    similarSection.appendChild(similarGrid);
    page.appendChild(similarSection);

    // Charge les jeux similaires
    loadSimilarGames(game.similar_games.slice(0, 6));
  }

  container.appendChild(page);
}

/**
 * Charge les jeux similaires
 */
async function loadSimilarGames(gameIds: number[]): Promise<void> {
  const container = getElementById('similar-games');
  if (!container) return;

  try {
    const games = await getGamesByIds(gameIds);
    clearElement(container);

    games.forEach((game, index) => {
      const card = createGameCard(game);
      card.classList.add(`stagger-${(index % 6) + 1}`);
      container.appendChild(card);
    });
  } catch (error) {
    console.error('Erreur chargement jeux similaires:', error);
  }
}

/**
 * Ouvre la modal de screenshot
 */
function openScreenshotModal(screenshots: Array<{ image_id: string }>, startIndex: number): void {
  const modalContainer = getElementById('modal-container');
  if (!modalContainer) return;

  let currentIndex = startIndex;

  const renderModal = () => {
    clearElement(modalContainer);
    modalContainer.classList.remove('hidden');

    const modal = div({
      className: 'modal-container',
      onClick: (e) => {
        if (e.target === modal) closeModal();
      }
    });

    const content = div({ className: 'screenshot-modal' });

    // Image
    content.appendChild(img({
      className: 'screenshot-modal__image',
      attributes: {
        src: getImageUrl(screenshots[currentIndex].image_id, 'screenshot_huge'),
        alt: `Screenshot ${currentIndex + 1}`
      }
    }));

    // Navigation précédent
    if (currentIndex > 0) {
      const prevBtn = button({
        className: 'screenshot-modal__nav screenshot-modal__nav--prev',
        onClick: () => {
          currentIndex--;
          renderModal();
        }
      });
      prevBtn.appendChild(createIcon('chevron-left', 24));
      content.appendChild(prevBtn);
    }

    // Navigation suivant
    if (currentIndex < screenshots.length - 1) {
      const nextBtn = button({
        className: 'screenshot-modal__nav screenshot-modal__nav--next',
        onClick: () => {
          currentIndex++;
          renderModal();
        }
      });
      nextBtn.appendChild(createIcon('chevron-right', 24));
      content.appendChild(nextBtn);
    }

    // Fermeture avec Escape
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        currentIndex--;
        renderModal();
      }
      if (e.key === 'ArrowRight' && currentIndex < screenshots.length - 1) {
        currentIndex++;
        renderModal();
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    modal.appendChild(content);
    modalContainer.appendChild(modal);
  };

  const closeModal = () => {
    modalContainer.classList.add('hidden');
    clearElement(modalContainer);
  };

  renderModal();
}
