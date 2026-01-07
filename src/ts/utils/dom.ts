/**
 * Utilitaires DOM
 *
 * Helpers pour créer et manipuler des éléments DOM de manière
 * sécurisée (pas de innerHTML avec des données utilisateur).
 */

/**
 * Options pour créer un élément
 */
interface CreateElementOptions {
  className?: string;
  id?: string;
  textContent?: string;
  attributes?: Record<string, string>;
  dataset?: Record<string, string>;
  children?: (HTMLElement | SVGElement | string)[];
  onClick?: (event: MouseEvent) => void;
  onInput?: (event: Event) => void;
  onChange?: (event: Event) => void;
  onSubmit?: (event: Event) => void;
  onKeyDown?: (event: KeyboardEvent) => void;
}

/**
 * Crée un élément DOM avec les options spécifiées
 */
export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options: CreateElementOptions = {}
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);

  if (options.className) {
    element.className = options.className;
  }

  if (options.id) {
    element.id = options.id;
  }

  if (options.textContent) {
    element.textContent = options.textContent;
  }

  if (options.attributes) {
    Object.entries(options.attributes).forEach(([key, value]) => {
      element.setAttribute(key, value);
    });
  }

  if (options.dataset) {
    Object.entries(options.dataset).forEach(([key, value]) => {
      element.dataset[key] = value;
    });
  }

  if (options.children) {
    options.children.forEach(child => {
      if (typeof child === 'string') {
        element.appendChild(document.createTextNode(child));
      } else {
        element.appendChild(child as Node);
      }
    });
  }

  if (options.onClick) {
    element.addEventListener('click', options.onClick as EventListener);
  }

  if (options.onInput) {
    element.addEventListener('input', options.onInput);
  }

  if (options.onChange) {
    element.addEventListener('change', options.onChange);
  }

  if (options.onSubmit) {
    element.addEventListener('submit', options.onSubmit);
  }

  if (options.onKeyDown) {
    element.addEventListener('keydown', options.onKeyDown as EventListener);
  }

  return element;
}

/**
 * Raccourcis pour les éléments courants
 */
export const div = (options?: CreateElementOptions) => createElement('div', options);
export const span = (options?: CreateElementOptions) => createElement('span', options);
export const p = (options?: CreateElementOptions) => createElement('p', options);
export const a = (options?: CreateElementOptions) => createElement('a', options);
export const button = (options?: CreateElementOptions) => createElement('button', options);
export const img = (options?: CreateElementOptions) => createElement('img', options);
export const input = (options?: CreateElementOptions) => createElement('input', options);
export const select = (options?: CreateElementOptions) => createElement('select', options);
export const option = (options?: CreateElementOptions) => createElement('option', options);
export const label = (options?: CreateElementOptions) => createElement('label', options);
export const form = (options?: CreateElementOptions) => createElement('form', options);
export const h1 = (options?: CreateElementOptions) => createElement('h1', options);
export const h2 = (options?: CreateElementOptions) => createElement('h2', options);
export const h3 = (options?: CreateElementOptions) => createElement('h3', options);
export const h4 = (options?: CreateElementOptions) => createElement('h4', options);
export const section = (options?: CreateElementOptions) => createElement('section', options);
export const article = (options?: CreateElementOptions) => createElement('article', options);
export const nav = (options?: CreateElementOptions) => createElement('nav', options);
export const header = (options?: CreateElementOptions) => createElement('header', options);
export const footer = (options?: CreateElementOptions) => createElement('footer', options);
export const main = (options?: CreateElementOptions) => createElement('main', options);
export const ul = (options?: CreateElementOptions) => createElement('ul', options);
export const li = (options?: CreateElementOptions) => createElement('li', options);
export const iframe = (options?: CreateElementOptions) => createElement('iframe', options);

/**
 * Vide un élément de tous ses enfants
 */
export function clearElement(element: HTMLElement): void {
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}

/**
 * Remplace le contenu d'un élément
 */
export function replaceContent(element: HTMLElement, ...children: (HTMLElement | string)[]): void {
  clearElement(element);
  children.forEach(child => {
    if (typeof child === 'string') {
      element.appendChild(document.createTextNode(child));
    } else {
      element.appendChild(child);
    }
  });
}

/**
 * Ajoute ou retire une classe selon une condition
 */
export function toggleClass(element: HTMLElement, className: string, force?: boolean): void {
  element.classList.toggle(className, force);
}

/**
 * Affiche ou cache un élément
 */
export function setVisible(element: HTMLElement, visible: boolean): void {
  element.classList.toggle('hidden', !visible);
}

/**
 * Récupère un élément par son ID avec typage
 */
export function getElementById<T extends HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

/**
 * Récupère un élément par sélecteur avec typage
 */
export function querySelector<T extends HTMLElement>(selector: string, parent: Element = document.body): T | null {
  return parent.querySelector(selector) as T | null;
}

/**
 * Récupère tous les éléments par sélecteur
 */
export function querySelectorAll<T extends HTMLElement>(selector: string, parent: Element = document.body): T[] {
  return Array.from(parent.querySelectorAll(selector)) as T[];
}

/**
 * Crée un élément SVG
 */
function createSvgElement(name: string): SVGElement {
  return document.createElementNS('http://www.w3.org/2000/svg', name);
}

/**
 * Définit les attributs sur un élément SVG
 */
function setSvgAttributes(element: SVGElement, attrs: Record<string, string>): void {
  Object.entries(attrs).forEach(([key, value]) => {
    element.setAttribute(key, value);
  });
}

/**
 * Crée une icône SVG de manière sécurisée (sans innerHTML)
 */
export function createIcon(name: string, size = 20): SVGSVGElement {
  const svg = createSvgElement('svg') as SVGSVGElement;
  setSvgAttributes(svg, {
    width: size.toString(),
    height: size.toString(),
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round'
  });

  // Définitions des icônes avec création DOM sécurisée
  switch (name) {
    case 'search': {
      const circle = createSvgElement('circle');
      setSvgAttributes(circle, { cx: '11', cy: '11', r: '8' });
      const line = createSvgElement('line');
      setSvgAttributes(line, { x1: '21', y1: '21', x2: '16.65', y2: '16.65' });
      svg.appendChild(circle);
      svg.appendChild(line);
      break;
    }
    case 'heart': {
      const path = createSvgElement('path');
      setSvgAttributes(path, { d: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z' });
      svg.appendChild(path);
      break;
    }
    case 'heart-filled': {
      const path = createSvgElement('path');
      setSvgAttributes(path, {
        d: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z',
        fill: 'currentColor'
      });
      svg.appendChild(path);
      break;
    }
    case 'star': {
      const polygon = createSvgElement('polygon');
      setSvgAttributes(polygon, { points: '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' });
      svg.appendChild(polygon);
      break;
    }
    case 'home': {
      const path = createSvgElement('path');
      setSvgAttributes(path, { d: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' });
      const polyline = createSvgElement('polyline');
      setSvgAttributes(polyline, { points: '9 22 9 12 15 12 15 22' });
      svg.appendChild(path);
      svg.appendChild(polyline);
      break;
    }
    case 'clock': {
      const circle = createSvgElement('circle');
      setSvgAttributes(circle, { cx: '12', cy: '12', r: '10' });
      const polyline = createSvgElement('polyline');
      setSvgAttributes(polyline, { points: '12 6 12 12 16 14' });
      svg.appendChild(circle);
      svg.appendChild(polyline);
      break;
    }
    case 'sun': {
      const circle = createSvgElement('circle');
      setSvgAttributes(circle, { cx: '12', cy: '12', r: '5' });
      svg.appendChild(circle);
      const lines = [
        { x1: '12', y1: '1', x2: '12', y2: '3' },
        { x1: '12', y1: '21', x2: '12', y2: '23' },
        { x1: '4.22', y1: '4.22', x2: '5.64', y2: '5.64' },
        { x1: '18.36', y1: '18.36', x2: '19.78', y2: '19.78' },
        { x1: '1', y1: '12', x2: '3', y2: '12' },
        { x1: '21', y1: '12', x2: '23', y2: '12' },
        { x1: '4.22', y1: '19.78', x2: '5.64', y2: '18.36' },
        { x1: '18.36', y1: '5.64', x2: '19.78', y2: '4.22' }
      ];
      lines.forEach(attrs => {
        const line = createSvgElement('line');
        setSvgAttributes(line, attrs);
        svg.appendChild(line);
      });
      break;
    }
    case 'moon': {
      const path = createSvgElement('path');
      setSvgAttributes(path, { d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' });
      svg.appendChild(path);
      break;
    }
    case 'filter': {
      const polygon = createSvgElement('polygon');
      setSvgAttributes(polygon, { points: '22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3' });
      svg.appendChild(polygon);
      break;
    }
    case 'x': {
      const line1 = createSvgElement('line');
      setSvgAttributes(line1, { x1: '18', y1: '6', x2: '6', y2: '18' });
      const line2 = createSvgElement('line');
      setSvgAttributes(line2, { x1: '6', y1: '6', x2: '18', y2: '18' });
      svg.appendChild(line1);
      svg.appendChild(line2);
      break;
    }
    case 'chevron-left': {
      const polyline = createSvgElement('polyline');
      setSvgAttributes(polyline, { points: '15 18 9 12 15 6' });
      svg.appendChild(polyline);
      break;
    }
    case 'chevron-right': {
      const polyline = createSvgElement('polyline');
      setSvgAttributes(polyline, { points: '9 18 15 12 9 6' });
      svg.appendChild(polyline);
      break;
    }
    case 'chevron-down': {
      const polyline = createSvgElement('polyline');
      setSvgAttributes(polyline, { points: '6 9 12 15 18 9' });
      svg.appendChild(polyline);
      break;
    }
    case 'download': {
      const path = createSvgElement('path');
      setSvgAttributes(path, { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' });
      const polyline = createSvgElement('polyline');
      setSvgAttributes(polyline, { points: '7 10 12 15 17 10' });
      const line = createSvgElement('line');
      setSvgAttributes(line, { x1: '12', y1: '15', x2: '12', y2: '3' });
      svg.appendChild(path);
      svg.appendChild(polyline);
      svg.appendChild(line);
      break;
    }
    case 'share': {
      const circles = [
        { cx: '18', cy: '5', r: '3' },
        { cx: '6', cy: '12', r: '3' },
        { cx: '18', cy: '19', r: '3' }
      ];
      circles.forEach(attrs => {
        const circle = createSvgElement('circle');
        setSvgAttributes(circle, attrs);
        svg.appendChild(circle);
      });
      const lines = [
        { x1: '8.59', y1: '13.51', x2: '15.42', y2: '17.49' },
        { x1: '15.41', y1: '6.51', x2: '8.59', y2: '10.49' }
      ];
      lines.forEach(attrs => {
        const line = createSvgElement('line');
        setSvgAttributes(line, attrs);
        svg.appendChild(line);
      });
      break;
    }
    case 'trash': {
      const polyline = createSvgElement('polyline');
      setSvgAttributes(polyline, { points: '3 6 5 6 21 6' });
      const path = createSvgElement('path');
      setSvgAttributes(path, { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' });
      const lines = [
        { x1: '10', y1: '11', x2: '10', y2: '17' },
        { x1: '14', y1: '11', x2: '14', y2: '17' }
      ];
      svg.appendChild(polyline);
      svg.appendChild(path);
      lines.forEach(attrs => {
        const line = createSvgElement('line');
        setSvgAttributes(line, attrs);
        svg.appendChild(line);
      });
      break;
    }
    case 'external-link': {
      const path = createSvgElement('path');
      setSvgAttributes(path, { d: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6' });
      const polyline = createSvgElement('polyline');
      setSvgAttributes(polyline, { points: '15 3 21 3 21 9' });
      const line = createSvgElement('line');
      setSvgAttributes(line, { x1: '10', y1: '14', x2: '21', y2: '3' });
      svg.appendChild(path);
      svg.appendChild(polyline);
      svg.appendChild(line);
      break;
    }
    case 'play': {
      const polygon = createSvgElement('polygon');
      setSvgAttributes(polygon, { points: '5 3 19 12 5 21 5 3' });
      svg.appendChild(polygon);
      break;
    }
    case 'gamepad': {
      const rect = createSvgElement('rect');
      setSvgAttributes(rect, { x: '2', y: '6', width: '20', height: '12', rx: '2' });
      const lines = [
        { x1: '6', y1: '12', x2: '10', y2: '12' },
        { x1: '8', y1: '10', x2: '8', y2: '14' },
        { x1: '15', y1: '13', x2: '15.01', y2: '13' },
        { x1: '18', y1: '11', x2: '18.01', y2: '11' }
      ];
      svg.appendChild(rect);
      lines.forEach(attrs => {
        const line = createSvgElement('line');
        setSvgAttributes(line, attrs);
        svg.appendChild(line);
      });
      break;
    }
    case 'compare': {
      const lines = [
        { x1: '18', y1: '20', x2: '18', y2: '10' },
        { x1: '12', y1: '20', x2: '12', y2: '4' },
        { x1: '6', y1: '20', x2: '6', y2: '14' }
      ];
      lines.forEach(attrs => {
        const line = createSvgElement('line');
        setSvgAttributes(line, attrs);
        svg.appendChild(line);
      });
      break;
    }
    case 'fire': {
      const path = createSvgElement('path');
      setSvgAttributes(path, { d: 'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z' });
      svg.appendChild(path);
      break;
    }
    case 'calendar': {
      const rect = createSvgElement('rect');
      setSvgAttributes(rect, { x: '3', y: '4', width: '18', height: '18', rx: '2', ry: '2' });
      const lines = [
        { x1: '16', y1: '2', x2: '16', y2: '6' },
        { x1: '8', y1: '2', x2: '8', y2: '6' },
        { x1: '3', y1: '10', x2: '21', y2: '10' }
      ];
      svg.appendChild(rect);
      lines.forEach(attrs => {
        const line = createSvgElement('line');
        setSvgAttributes(line, attrs);
        svg.appendChild(line);
      });
      break;
    }
    case 'check': {
      const polyline = createSvgElement('polyline');
      setSvgAttributes(polyline, { points: '20 6 9 17 4 12' });
      svg.appendChild(polyline);
      break;
    }
    case 'plus': {
      const lines = [
        { x1: '12', y1: '5', x2: '12', y2: '19' },
        { x1: '5', y1: '12', x2: '19', y2: '12' }
      ];
      lines.forEach(attrs => {
        const line = createSvgElement('line');
        setSvgAttributes(line, attrs);
        svg.appendChild(line);
      });
      break;
    }
    case 'minus': {
      const line = createSvgElement('line');
      setSvgAttributes(line, { x1: '5', y1: '12', x2: '19', y2: '12' });
      svg.appendChild(line);
      break;
    }
    case 'info': {
      const circle = createSvgElement('circle');
      setSvgAttributes(circle, { cx: '12', cy: '12', r: '10' });
      const lines = [
        { x1: '12', y1: '16', x2: '12', y2: '12' },
        { x1: '12', y1: '8', x2: '12.01', y2: '8' }
      ];
      svg.appendChild(circle);
      lines.forEach(attrs => {
        const line = createSvgElement('line');
        setSvgAttributes(line, attrs);
        svg.appendChild(line);
      });
      break;
    }
    case 'alert-triangle': {
      const path = createSvgElement('path');
      setSvgAttributes(path, { d: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z' });
      const lines = [
        { x1: '12', y1: '9', x2: '12', y2: '13' },
        { x1: '12', y1: '17', x2: '12.01', y2: '17' }
      ];
      svg.appendChild(path);
      lines.forEach(attrs => {
        const line = createSvgElement('line');
        setSvgAttributes(line, attrs);
        svg.appendChild(line);
      });
      break;
    }
    default:
      // Icône par défaut (point d'interrogation)
      const circle = createSvgElement('circle');
      setSvgAttributes(circle, { cx: '12', cy: '12', r: '10' });
      const path = createSvgElement('path');
      setSvgAttributes(path, { d: 'M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3' });
      const line = createSvgElement('line');
      setSvgAttributes(line, { x1: '12', y1: '17', x2: '12.01', y2: '17' });
      svg.appendChild(circle);
      svg.appendChild(path);
      svg.appendChild(line);
  }

  return svg;
}

/**
 * Debounce une fonction
 */
export function debounce<T extends (...args: Parameters<T>) => void>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return function (this: ThisParameterType<T>, ...args: Parameters<T>) {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      func.apply(this, args);
    }, wait);
  };
}

/**
 * Throttle une fonction
 */
export function throttle<T extends (...args: Parameters<T>) => void>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;

  return function (this: ThisParameterType<T>, ...args: Parameters<T>) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

/**
 * Copie du texte dans le presse-papier
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback pour les anciens navigateurs
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(textarea);
    }
  }
}
