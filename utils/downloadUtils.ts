import { GeneratedImage } from '../types';

/**
 * Download an image using the File System Access API (with Save As dialog)
 * or fallback to anchor-based download.
 * 
 * @param img - The generated image to download
 * @param onStart - Optional callback when download starts
 * @param onComplete - Optional callback when download completes
 */
export async function downloadImage(
    img: GeneratedImage,
    onStart?: () => void,
    onComplete?: () => void
): Promise<void> {
    const filename = `campaignforger-${img.style.toLowerCase().replace(/\s+/g, '-')}.png`;

    onStart?.();

    try {
        // Extract base64 data and convert to Blob
        const base64Data = img.url.split(',')[1];
        if (!base64Data) {
            throw new Error('Invalid image data URL');
        }

        const binaryString = atob(base64Data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: 'image/png' });

        // Try File System Access API first (opens native Save As dialog)
        if ('showSaveFilePicker' in window) {
            try {
                const handle = await (window as any).showSaveFilePicker({
                    suggestedName: filename,
                    types: [{
                        description: 'PNG Image',
                        accept: { 'image/png': ['.png'] },
                    }],
                });
                const writable = await handle.createWritable();
                await writable.write(blob);
                await writable.close();
                console.log(`File saved: ${filename} (${(blob.size / 1024).toFixed(1)} KB)`);
                return;
            } catch (pickerError: any) {
                // User cancelled the dialog - that's fine
                if (pickerError.name === 'AbortError') {
                    console.log('Save cancelled by user');
                    return;
                }
                // For other errors, fall through to backup method
                console.warn('showSaveFilePicker failed, using fallback:', pickerError);
            }
        }

        // Fallback: Use anchor-based download (may still have filename issues)
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        console.log(`Download triggered: ${filename} (${(blob.size / 1024).toFixed(1)} KB)`);
    } catch (error) {
        console.error('Download failed:', error);
        window.open(img.url, '_blank');
    } finally {
        // Small delay before signaling complete for UI feedback
        setTimeout(() => onComplete?.(), 500);
    }
}
