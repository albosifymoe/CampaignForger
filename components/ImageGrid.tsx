import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { saveAs } from 'file-saver';
import { GeneratedImage } from '../types';

interface ImageGridProps {
  images: GeneratedImage[];
  isLoading: boolean;
}

const ImageGrid: React.FC<ImageGridProps> = ({ images, isLoading }) => {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Use File System Access API for Save As dialog (guaranteed correct filename)
  const handleDownload = async (img: GeneratedImage) => {
    const filename = `campaignforger-${img.style.toLowerCase().replace(/\s+/g, '-')}.png`;
    setDownloadingId(img.id);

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
      setTimeout(() => setDownloadingId(null), 500);
    }
  };
  // Shimmer skeleton loader
  if (isLoading && images.length === 0) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className="aspect-square rounded-2xl shimmer-skeleton flex items-center justify-center"
          >
            <motion.span
              animate={{
                opacity: [0.3, 0.6, 0.3],
                scale: [0.9, 1, 0.9]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.2
              }}
              className="material-symbols-outlined text-3xl text-neon-violet/30"
            >
              auto_awesome
            </motion.span>
          </motion.div>
        ))}
      </div>
    );
  }

  // Empty state
  if (images.length === 0 && !isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="aspect-square rounded-2xl border-2 border-dashed border-glass-border flex flex-col items-center justify-center text-slate-600 hover:border-neon-violet/30 transition-colors"
          >
            <span className="material-symbols-outlined text-2xl mb-1">add_photo_alternate</span>
            <span className="text-[10px] font-semibold uppercase tracking-wider">
              {['Lifestyle', 'POV', 'In-Action', 'Flat Lay'][i - 1]}
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <AnimatePresence mode="popLayout">
        {images.map((img, index) => (
          <motion.div
            key={img.id}
            layout
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 25,
              delay: index * 0.1
            }}
            whileHover={{ scale: 1.02 }}
            className={`aspect-square rounded-2xl overflow-hidden relative group cursor-pointer glass-card-hover stagger-offset`}
          >
            <img
              src={img.url}
              alt={img.style}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />

            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Content overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              whileHover={{ opacity: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center p-4"
            >
              {/* Style badge */}
              <motion.div
                initial={{ y: -10, opacity: 0 }}
                whileHover={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="glass-card px-3 py-1 mb-4"
              >
                <span className="text-xs font-bold uppercase tracking-wider gradient-text">
                  {img.style}
                </span>
              </motion.div>

              {/* Download button */}
              <motion.button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDownload(img);
                }}
                disabled={downloadingId === img.id}
                initial={{ y: 10, opacity: 0 }}
                whileHover={{ y: 0, opacity: 1, scale: 1.1 }}
                transition={{ delay: 0.15 }}
                className="w-12 h-12 rounded-full neon-button flex items-center justify-center disabled:opacity-50"
              >
                <span className={`material-symbols-outlined text-lg ${downloadingId === img.id ? 'animate-spin' : ''}`}>
                  {downloadingId === img.id ? 'sync' : 'download'}
                </span>
              </motion.button>
            </motion.div>

            {/* Glow border on hover */}
            <motion.div
              className="absolute inset-0 rounded-2xl pointer-events-none border-2 border-transparent"
              whileHover={{
                borderColor: 'rgba(139, 92, 246, 0.5)',
                boxShadow: '0 0 30px rgba(139, 92, 246, 0.3)'
              }}
            />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Show loading placeholders for remaining slots */}
      {isLoading && images.length > 0 && images.length < 4 && (
        [...Array(4 - images.length)].map((_, i) => (
          <motion.div
            key={`loading-${i}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="aspect-square rounded-2xl shimmer-skeleton flex items-center justify-center"
          >
            <motion.span
              animate={{
                opacity: [0.3, 0.6, 0.3],
                rotate: [0, 180, 360]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
              className="material-symbols-outlined text-2xl text-neon-violet/30"
            >
              sync
            </motion.span>
          </motion.div>
        ))
      )}
    </div>
  );
};

export default ImageGrid;
