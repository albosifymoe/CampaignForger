import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface UploadAreaProps {
  onImageSelected: (base64: string) => void;
  disabled: boolean;
}

const UploadArea: React.FC<UploadAreaProps> = ({ onImageSelected, disabled }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setPreview(base64);
      onImageSelected(base64.split(',')[1]);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processFile(file);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current || !preview) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / 25;
    const y = (e.clientY - rect.top - rect.height / 2) / 25;
    setTilt({ x: -y, y: x });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div className="h-full flex flex-col">
      <motion.div
        ref={containerRef}
        onClick={() => !disabled && fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`
          flex-grow flex flex-col relative rounded-3xl overflow-hidden cursor-pointer group transition-all duration-300
          ${preview ? 'glass-card' : 'upload-portal'}
          ${isDragging ? 'border-neon-violet scale-[1.02] shadow-glow' : ''}
          ${disabled ? 'opacity-50 pointer-events-none' : ''}
        `}
        style={{
          transform: preview ? `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` : undefined,
          transformStyle: 'preserve-3d',
        }}
        whileHover={{ scale: preview ? 1 : 1.01 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <input
          type="file"
          className="hidden"
          ref={fileInputRef}
          accept="image/*"
          onChange={handleFileChange}
        />

        <AnimatePresence mode="wait">
          {preview ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className="relative w-full h-full"
            >
              <img
                alt="Product source"
                className="w-full h-full object-contain p-8 z-10"
                src={preview}
              />

              {/* Hover overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-10"
              >
                <span className="glass-card px-6 py-3 text-sm font-semibold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg">swap_horiz</span>
                  Change Image
                </span>
              </motion.div>

              {/* Action buttons */}
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3 px-4 z-20">
                <motion.button
                  disabled
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="glass-card px-4 py-2 text-xs font-semibold flex items-center gap-2 text-slate-400 cursor-not-allowed"
                >
                  <span className="material-symbols-outlined text-sm">crop_free</span>
                  Remove BG
                </motion.button>
                <motion.button
                  disabled
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="glass-card px-4 py-2 text-xs font-semibold flex items-center gap-2 text-slate-400 cursor-not-allowed"
                >
                  <span className="material-symbols-outlined text-sm">auto_fix</span>
                  Enhance
                </motion.button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full flex flex-col items-center justify-center p-8"
            >
              {/* Pulsing icon */}
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                  opacity: [0.5, 0.8, 0.5]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="w-20 h-20 rounded-full bg-neon-violet/10 flex items-center justify-center mb-4"
              >
                <span className="material-symbols-outlined text-4xl text-neon-violet">cloud_upload</span>
              </motion.div>

              <span className="text-base font-semibold text-slate-300 mb-2">
                Drop your product image here
              </span>
              <span className="text-sm text-slate-500">
                or click to browse
              </span>

              {/* Floating particles */}
              <div className="floating-particles">
                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="floating-particle"
                    style={{
                      left: `${15 + (i * 10)}%`,
                      top: `${50 + (i % 3) * 15}%`,
                      background: i % 2 === 0 ? 'var(--color-neon-violet)' : 'var(--color-neon-cyan)',
                      width: i % 3 === 0 ? '6px' : '4px',
                      height: i % 3 === 0 ? '6px' : '4px',
                    }}
                    animate={{
                      y: [0, -20 - (i * 5), 0],
                      x: [0, (i % 2 === 0 ? 10 : -10), 0],
                      opacity: [0.3, 0.7, 0.3],
                    }}
                    transition={{
                      duration: 3 + (i * 0.5),
                      repeat: Infinity,
                      delay: i * 0.3,
                      ease: 'easeInOut',
                    }}
                  />
                ))}
              </div>

              {/* Animated border glow */}
              <motion.div
                className="absolute inset-0 rounded-3xl pointer-events-none"
                animate={{
                  boxShadow: isDragging
                    ? '0 0 40px rgba(139, 92, 246, 0.4), inset 0 0 40px rgba(139, 92, 246, 0.1)'
                    : '0 0 0px rgba(139, 92, 246, 0)'
                }}
                transition={{ duration: 0.3 }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Status indicator */}
      <AnimatePresence>
        {!preview && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 p-4 rounded-2xl glass-card border-dashed text-center"
          >
            <div className="flex items-center justify-center gap-2">
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-2 h-2 rounded-full bg-neon-violet"
              />
              <p className="text-xs text-neon-violet font-semibold uppercase tracking-widest">
                Awaiting source image...
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UploadArea;
