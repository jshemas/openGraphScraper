import type { OgObjectInternal } from '../types';
import type { FallbackContext } from './context';
/**
 * Applies fallback locale, logo, URL, feed, date, favicon, article, and charset values.
 *
 * @param ogObject - Metadata object to update.
 * @param context - Page data, platform flags, and fallback settings.
 */
export declare const applyMetadataFallbacks: (ogObject: OgObjectInternal, context: FallbackContext) => void;
