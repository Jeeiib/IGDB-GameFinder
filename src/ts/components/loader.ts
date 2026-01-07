/**
 * Composant Loader
 *
 * Indicateurs de chargement et états d'erreur/vide.
 */

import { div, button, span } from '../utils/dom.js';
import { createIcon } from '../utils/dom.js';

/**
 * Crée un spinner de chargement
 */
export function createLoader(size: 'sm' | 'md' | 'lg' = 'md'): HTMLElement {
  const container = div({ className: 'loader' });
  const spinner = div({
    className: `spinner ${size === 'sm' ? 'spinner-sm' : ''}`
  });
  container.appendChild(spinner);
  return container;
}

/**
 * Crée un état vide
 */
export function createEmptyState(
  icon: string,
  title: string,
  description: string,
  actionText?: string,
  onAction?: () => void
): HTMLElement {
  const container = div({ className: 'empty-state animate-fade-in' });

  container.appendChild(div({
    className: 'empty-state__icon',
    textContent: icon
  }));

  container.appendChild(div({
    className: 'empty-state__title',
    textContent: title
  }));

  container.appendChild(div({
    className: 'empty-state__description',
    textContent: description
  }));

  if (actionText && onAction) {
    const actionBtn = button({
      className: 'btn btn-primary',
      textContent: actionText,
      onClick: onAction
    });
    container.appendChild(actionBtn);
  }

  return container;
}

/**
 * Crée un état d'erreur
 */
export function createErrorState(
  message: string,
  onRetry?: () => void
): HTMLElement {
  const container = div({ className: 'error-state animate-fade-in' });

  const iconContainer = div({ className: 'error-state__icon' });
  iconContainer.appendChild(createIcon('alert-triangle', 48));
  container.appendChild(iconContainer);

  container.appendChild(div({
    className: 'error-state__title',
    textContent: 'Oups !'
  }));

  container.appendChild(div({
    className: 'error-state__message',
    textContent: message
  }));

  if (onRetry) {
    const retryBtn = button({
      className: 'btn btn-primary',
      onClick: onRetry
    });
    retryBtn.appendChild(createIcon('x', 16));
    retryBtn.appendChild(span({ textContent: ' Réessayer' }));
    container.appendChild(retryBtn);
  }

  return container;
}

/**
 * Crée un toast de notification
 */
export function showToast(
  message: string,
  type: 'success' | 'error' | 'info' = 'info',
  duration = 3000
): void {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = div({
    className: `toast toast-${type} animate-slide-in-left`
  });

  const iconName = type === 'success' ? 'check' : type === 'error' ? 'alert-triangle' : 'info';
  toast.appendChild(createIcon(iconName, 20));

  toast.appendChild(span({
    className: 'toast-message',
    textContent: message
  }));

  container.appendChild(toast);

  // Auto-remove
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, duration);
}

/**
 * Affiche un loader dans un conteneur
 */
export function showLoaderIn(container: HTMLElement): void {
  container.replaceChildren(createLoader());
}

/**
 * Affiche un état vide dans un conteneur
 */
export function showEmptyIn(
  container: HTMLElement,
  icon: string,
  title: string,
  description: string
): void {
  container.replaceChildren(createEmptyState(icon, title, description));
}

/**
 * Affiche un état d'erreur dans un conteneur
 */
export function showErrorIn(
  container: HTMLElement,
  message: string,
  onRetry?: () => void
): void {
  container.replaceChildren(createErrorState(message, onRetry));
}
