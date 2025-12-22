import React, { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GeneratedImage } from '../types';
import { downloadImage } from '../utils/downloadUtils';

interface ImageLightboxProps {
    images: GeneratedImage[];
    selectedIndex: number | null;
    onClose: () => void;
    onNavigate: (index: number) => void;
}

const ImageLightbox: React.FC<ImageLightboxProps> = ({
    images,
    selectedIndex,
    onClose,
    onNavigate,
}) => {
    const isOpen = selectedIndex !== null;
    const currentImage = selectedIndex !== null ? images[selectedIndex] : null;

    // Keyboard navigation
    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (!isOpen) return;

        switch (e.key) {
            case 'Escape':
                onClose();
                break;
            case 'ArrowLeft':
                if (selectedIndex !== null && selectedIndex > 0) {
                    onNavigate(selectedIndex - 1);
                }
                break;
            case 'ArrowRight':
                if (selectedIndex !== null && selectedIndex < images.length - 1) {
                    onNavigate(selectedIndex + 1);
                }
                break;
        }
    }, [isOpen, selectedIndex, images.length, onClose, onNavigate]);

    // Lock body scroll when open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    // Attach keyboard listener
    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    const handleDownload = () => {
        if (currentImage) {
            downloadImage(currentImage);
        }
    };

    const handlePrev = () => {
        if (selectedIndex !== null && selectedIndex > 0) {
            onNavigate(selectedIndex - 1);
        }
    };

    const handleNext = () => {
        if (selectedIndex !== null && selectedIndex < images.length - 1) {
            onNavigate(selectedIndex + 1);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && currentImage && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="fixed inset-0 z-50 flex items-center justify-center"
                    onClick={onClose}
                >
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-void/95 backdrop-blur-xl"
                    />

                    {/* Close button */}
                    <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ delay: 0.1 }}
                        onClick={onClose}
                        className="absolute top-6 right-6 z-10 w-12 h-12 rounded-full glass-card flex items-center justify-center text-slate-400 hover:text-white hover:bg-glass-white transition-all"
                    >
                        <span className="material-symbols-outlined text-2xl">close</span>
                    </motion.button>

                    {/* Navigation arrows */}
                    {images.length > 1 && (
                        <>
                            {/* Previous */}
                            <motion.button
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: selectedIndex === 0 ? 0.3 : 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ delay: 0.15 }}
                                onClick={(e) => { e.stopPropagation(); handlePrev(); }}
                                disabled={selectedIndex === 0}
                                className="absolute left-4 md:left-8 z-10 w-12 h-12 rounded-full glass-card flex items-center justify-center text-slate-400 hover:text-white hover:bg-glass-white transition-all disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-400"
                            >
                                <span className="material-symbols-outlined text-2xl">chevron_left</span>
                            </motion.button>

                            {/* Next */}
                            <motion.button
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: selectedIndex === images.length - 1 ? 0.3 : 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                transition={{ delay: 0.15 }}
                                onClick={(e) => { e.stopPropagation(); handleNext(); }}
                                disabled={selectedIndex === images.length - 1}
                                className="absolute right-4 md:right-8 z-10 w-12 h-12 rounded-full glass-card flex items-center justify-center text-slate-400 hover:text-white hover:bg-glass-white transition-all disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-400"
                            >
                                <span className="material-symbols-outlined text-2xl">chevron_right</span>
                            </motion.button>
                        </>
                    )}

                    {/* Main content container */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        onClick={(e) => e.stopPropagation()}
                        className="relative flex flex-col items-center max-w-[90vw] max-h-[85vh]"
                    >
                        {/* Image */}
                        <motion.img
                            key={currentImage.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.2 }}
                            src={currentImage.url}
                            alt={currentImage.style}
                            className="max-w-full max-h-[75vh] object-contain rounded-2xl shadow-2xl"
                        />

                        {/* Bottom bar with style name and download */}
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="mt-4 flex items-center gap-4"
                        >
                            {/* Style badge */}
                            <div className="glass-card px-4 py-2">
                                <span className="text-sm font-bold uppercase tracking-wider gradient-text">
                                    {currentImage.style}
                                </span>
                            </div>

                            {/* Download button */}
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={handleDownload}
                                className="neon-button px-4 py-2 flex items-center gap-2 text-sm font-bold"
                            >
                                <span className="material-symbols-outlined text-lg">download</span>
                                Download
                            </motion.button>
                        </motion.div>

                        {/* Image counter */}
                        {images.length > 1 && (
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.25 }}
                                className="mt-3 text-xs text-slate-500 font-medium"
                            >
                                {selectedIndex! + 1} of {images.length}
                            </motion.p>
                        )}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default ImageLightbox;
