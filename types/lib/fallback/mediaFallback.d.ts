import type { OgObjectInternal } from '../types';
import type { FallbackContext } from './context';
/**
 * Applies fallback audio and video metadata from JSON-LD and document elements.
 *
 * @param ogObject - Metadata object to update.
 * @param context - Page data and fallback settings.
 */
export declare const applyMediaFallbacks: (ogObject: OgObjectInternal, context: FallbackContext) => void;
