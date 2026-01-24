import { API_URL } from '../services/config';

/**
 * Optimizes an image URL for display.
 * - Resolves relative URLs to absolute backend URLs.
 * - Injects Cloudinary transformation parameters for resizing and optimization.
 * 
 * @param url - The image URL (relative or absolute)
 * @param options - Optimization options (width, height, quality)
 * @returns The optimized absolute URL
 */
export const getOptimizedImageUrl = (
    url: string | null | undefined,
    width: number = 300,
    height: number = 300
): string | null => {
    if (!url) return null;

    // 1. Resolve to Absolute URL
    let absoluteUrl = url;
    if (!url.startsWith('http')) {
        // Remove leading slash if present to avoid double slashes with API_URL
        const cleanPath = url.startsWith('/') ? url.substring(1) : url;
        absoluteUrl = `${API_URL}/${cleanPath}`;
    }

    // 2. Cloudinary Optimization
    // Check if it's a Cloudinary URL
    if (absoluteUrl.includes('res.cloudinary.com')) {
        // Pattern: .../upload/{transforms}/v{version}/{public_id}
        // or just .../upload/v{version}/{public_id}

        // We want to insert transforms after "upload/"
        const uploadToken = '/upload/';
        const uploadIndex = absoluteUrl.indexOf(uploadToken);

        if (uploadIndex !== -1) {
            const prefix = absoluteUrl.substring(0, uploadIndex + uploadToken.length);
            const suffix = absoluteUrl.substring(uploadIndex + uploadToken.length);

            // Construct transform string
            // w_{width},h_{height},c_fill,q_auto,f_auto
            // c_fill: Crop to fill dimensions (good for thumbnails)
            // q_auto: Automatic quality (reduces size)
            // f_auto: Automatic format (WebP/AVIF if supported)
            const transform = `w_${width},h_${height},c_fill,q_auto,f_auto`;

            return `${prefix}${transform}/${suffix}`;
        }
    }

    // Return original absolute URL if not Cloudinary or unexpected format
    return absoluteUrl;
};
