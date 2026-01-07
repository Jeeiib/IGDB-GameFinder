/**
 * Utilitaires de formatage
 *
 * Fonctions pour formater les dates, notes, et autres données
 * pour l'affichage.
 */

/**
 * Formate un timestamp Unix en date lisible
 */
export function formatDate(timestamp: number, locale = 'fr-FR'): string {
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Formate un timestamp en date courte
 */
export function formatDateShort(timestamp: number, locale = 'fr-FR'): string {
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short'
  });
}

/**
 * Extrait l'année d'un timestamp Unix
 */
export function getYear(timestamp: number): number {
  return new Date(timestamp * 1000).getFullYear();
}

/**
 * Formate une note sur 100 en pourcentage
 */
export function formatRating(rating: number): string {
  return Math.round(rating).toString();
}

/**
 * Formate une note avec une étoile
 */
export function formatRatingWithStar(rating: number): string {
  return `★ ${Math.round(rating)}`;
}

/**
 * Formate un nombre avec séparateurs de milliers
 */
export function formatNumber(num: number, locale = 'fr-FR'): string {
  return num.toLocaleString(locale);
}

/**
 * Tronque un texte à une longueur maximale
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3).trim() + '...';
}

/**
 * Formate une durée relative (ex: "il y a 2 heures")
 */
export function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);

  if (months > 0) {
    return months === 1 ? 'il y a 1 mois' : `il y a ${months} mois`;
  }
  if (weeks > 0) {
    return weeks === 1 ? 'il y a 1 semaine' : `il y a ${weeks} semaines`;
  }
  if (days > 0) {
    return days === 1 ? 'il y a 1 jour' : `il y a ${days} jours`;
  }
  if (hours > 0) {
    return hours === 1 ? 'il y a 1 heure' : `il y a ${hours} heures`;
  }
  if (minutes > 0) {
    return minutes === 1 ? 'il y a 1 minute' : `il y a ${minutes} minutes`;
  }
  return 'à l\'instant';
}

/**
 * Génère une liste de plateformes formatée
 */
export function formatPlatforms(platforms: Array<{ name: string; abbreviation?: string }>): string[] {
  return platforms.map(p => p.abbreviation || p.name);
}

/**
 * Génère une liste de genres formatée
 */
export function formatGenres(genres: Array<{ name: string }>): string[] {
  return genres.map(g => g.name);
}

/**
 * Génère une plage d'années (ex: pour le filtre)
 */
export function generateYearRange(startYear: number, endYear: number): number[] {
  const years: number[] = [];
  for (let year = endYear; year >= startYear; year--) {
    years.push(year);
  }
  return years;
}

/**
 * Retourne l'année courante
 */
export function getCurrentYear(): number {
  return new Date().getFullYear();
}

/**
 * Formate la taille d'un fichier
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

/**
 * Convertit un slug en titre lisible
 */
export function slugToTitle(slug: string): string {
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Convertit un titre en slug
 */
export function titleToSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

/**
 * Génère un ID unique
 */
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Échappe les caractères HTML
 */
export function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, char => map[char]);
}

/**
 * Normalise une chaîne de recherche
 */
export function normalizeSearchQuery(query: string): string {
  return query
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Retire les accents
    .trim();
}

/**
 * Compare deux chaînes de manière insensible aux accents et à la casse
 */
export function compareStrings(a: string, b: string): boolean {
  return normalizeSearchQuery(a) === normalizeSearchQuery(b);
}

/**
 * Formate le nom d'un site web
 */
export function formatWebsiteName(category: number): string {
  const names: Record<number, string> = {
    1: 'Site officiel',
    2: 'Wikia',
    3: 'Wikipedia',
    4: 'Facebook',
    5: 'Twitter',
    6: 'Twitch',
    8: 'Instagram',
    9: 'YouTube',
    10: 'App Store',
    11: 'App Store',
    12: 'Google Play',
    13: 'Steam',
    14: 'Reddit',
    15: 'Itch.io',
    16: 'Epic Games',
    17: 'GOG',
    18: 'Discord'
  };
  return names[category] || 'Lien';
}

/**
 * Retourne l'icône appropriée pour un site web
 */
export function getWebsiteIcon(category: number): string {
  const icons: Record<number, string> = {
    1: 'external-link',
    13: 'gamepad', // Steam
    16: 'gamepad', // Epic
    17: 'gamepad', // GOG
    9: 'play',     // YouTube
    6: 'play'      // Twitch
  };
  return icons[category] || 'external-link';
}
