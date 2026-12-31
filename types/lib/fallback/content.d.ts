import type { OgObjectInternal } from '../types';
import type { FallbackContext } from './context';
/**
 * Applies fallback values for site identity, title, author, and description.
 *
 * @param ogObject - Metadata object to update.
 * @param context - Page data, platform flags, and fallback settings.
 */
export declare const applyContentFallbacks: (ogObject: OgObjectInternal, context: FallbackContext) => void;
