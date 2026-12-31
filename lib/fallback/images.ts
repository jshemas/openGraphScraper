import type { CheerioAPI } from 'cheerio';
import type { Element } from 'domhandler';

import { normalizeMediaUrl } from './shared';

/**
 * Extracts image URLs from common JSON-LD image shapes.
 */
export const getJsonLdImageUrls = (objects: unknown[], pageUrl: string | undefined): string[] => {
  const urls = new Set<string>();

  /** Adds a valid, absolute image URL to the deduplicated result set. */
  const addUrl = (value: unknown): void => {
    if (typeof value !== 'string') return;
    const normalized = normalizeMediaUrl(value.trim(), pageUrl);
    if (normalized && /^https?:\/\//i.test(normalized)) urls.add(normalized);
  };

  /** Recursively visits JSON-LD values for image-related properties. */
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== 'object') return;

    const object = value as Record<string, unknown>;
    for (const key of ['image', 'thumbnailUrl', 'contentUrl']) {
      const candidate = object[key];
      if (Array.isArray(candidate)) {
        candidate.forEach((item) => {
          if (typeof item === 'string') addUrl(item);
          else if (item && typeof item === 'object') {
            const image = item as Record<string, unknown>;
            addUrl(image.url);
            addUrl(image.contentUrl);
          }
        });
      } else if (typeof candidate === 'string') {
        addUrl(candidate);
      } else if (candidate && typeof candidate === 'object') {
        const image = candidate as Record<string, unknown>;
        addUrl(image.url);
        addUrl(image.contentUrl);
      }
    }

    Object.values(object).forEach(visit);
  };

  objects.forEach(visit);
  return [...urls].slice(0, 10);
};

/**
 * Selects the URL with the largest descriptor from a srcset value.
 *
 * @param value - Raw srcset or data-srcset value.
 * @returns The selected image URL, or undefined.
 */
export const getSrcsetCandidate = (value: string | undefined): string | undefined => {
  if (!value) return undefined;
  let selectedUrl: string | undefined;
  let selectedSize = -1;

  value.split(',').forEach((candidate) => {
    const parts = candidate.trim().split(/\s+/);
    const url = parts[0];
    const descriptor = parts[1] ?? '';
    if (!url) return;
    let size = 1;
    if (/^\d+(?:\.\d+)?w$/i.test(descriptor)) {
      size = Number.parseFloat(descriptor);
    } else if (/^\d+(?:\.\d+)?x$/i.test(descriptor)) {
      size = Number.parseFloat(descriptor) * 1000;
    }
    if (size > selectedSize) {
      selectedSize = size;
      selectedUrl = url;
    }
  });
  return selectedUrl;
};

/**
 * Finds the best source URL across an image's srcset and lazy-load attributes.
 *
 * @param $ - Loaded Cheerio document.
 * @param element - Image element to inspect.
 * @returns The preferred source URL, or undefined.
 */
export const getImageElementSource = ($: CheerioAPI, element: Element): string | undefined => {
  const $element = $(element);
  const srcset = getSrcsetCandidate(
    $element.attr('srcset')?.trim() ?? $element.attr('data-srcset')?.trim(),
  );
  if (srcset) return srcset;

  const attributes = ['data-src', 'data-original', 'data-lazy-src', 'src'];
  for (const attribute of attributes) {
    const value = $element.attr(attribute)?.trim();
    if (value) return value;
  }
  return undefined;
};

/**
 * Checks whether an image is explicitly hidden from display.
 *
 * @param $ - Loaded Cheerio document.
 * @param element - Image element to inspect.
 * @returns True when the image is marked hidden.
 */
export const isInvisibleImage = ($: CheerioAPI, element: Element): boolean => {
  const $element = $(element);
  if (($element.attr('aria-hidden') ?? '').toLowerCase() === 'true') return true;
  const style = ($element.attr('style') ?? '').replace(/\s+/g, '').toLowerCase();
  return style.includes('display:none') || style.includes('visibility:hidden');
};

/**
 * Extracts square-logo URLs from JSON-LD objects.
 *
 * JSON-LD logo values must describe a square image with both dimensions.
 */
export const getJsonLdLogoUrl = (objects: unknown[], pageUrl: string | undefined): string | undefined => {
  /** Converts a supported JSON-LD dimension into a positive integer. */
  const normalizedDimension = (value: unknown): number | undefined => {
    if (typeof value !== 'number' && typeof value !== 'string') return undefined;
    const dimension = Number(value);
    return Number.isInteger(dimension) && dimension > 0 ? dimension : undefined;
  };

  /** Accepts a JSON-LD logo only when it declares square dimensions. */
  const getLogoUrl = (value: unknown): string | undefined => {
    if (!value || typeof value !== 'object') return undefined;
    const logo = value as Record<string, unknown>;
    const width = normalizedDimension(logo.width);
    const height = normalizedDimension(logo.height);
    if (!width || !height || width !== height) return undefined;
    if (typeof logo.url !== 'string') return undefined;

    const normalized = normalizeMediaUrl(logo.url.trim(), pageUrl);
    return normalized && /^https?:\/\//i.test(normalized) ? normalized : undefined;
  };

  /** Recursively searches JSON-LD entities for a suitable logo. */
  const visit = (value: unknown): string | undefined => {
    if (Array.isArray(value)) {
      for (const item of value) {
        const found = visit(item);
        if (found) return found;
      }
      return undefined;
    }
    if (!value || typeof value !== 'object') return undefined;

    const object = value as Record<string, unknown>;
    for (const parentName of ['brand', 'organization', 'place', 'product', 'service', 'publisher']) {
      const parent = object[parentName];
      if (parent && typeof parent === 'object') {
        const logo = (parent as Record<string, unknown>).logo;
        const found = getLogoUrl(logo);
        if (found) return found;
      }
    }

    const logo = getLogoUrl(object.logo);
    if (logo) return logo;
    if (object.logo && typeof object.logo === 'object') {
      const nestedLogoUrl = (object.logo as Record<string, unknown>).url;
      if (typeof nestedLogoUrl === 'string') {
        const normalized = normalizeMediaUrl(nestedLogoUrl.trim(), pageUrl);
        if (normalized && /^https?:\/\//i.test(normalized)) {
          const logoObject = object.logo as Record<string, unknown>;
          if (normalizedDimension(logoObject.width) === normalizedDimension(logoObject.height)
            && normalizedDimension(logoObject.width)) {
            return normalized;
          }
        }
      }
    }

    for (const nested of Object.values(object)) {
      const found = visit(nested);
      if (found) return found;
    }
    return undefined;
  };

  for (const object of objects) {
    const found = visit(object);
    if (found) return found;
  }
  return undefined;
};
