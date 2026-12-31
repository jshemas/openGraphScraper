import type { OgObjectInternal } from '../types';
import type { FallbackContext } from './context';
/**
 * Applies platform-specific and document-derived image fallbacks.
 *
 * @param ogObject - Metadata object to update.
 * @param context - Page data, platform flags, and fallback settings.
 */
export declare const applyImageFallbacks: (ogObject: OgObjectInternal, context: FallbackContext) => void;
