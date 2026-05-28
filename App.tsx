import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import UploadArea from './components/UploadArea';
import ImageGrid from './components/ImageGrid';
import { GeneratedImage, GenerationStyle, AnalysisResult, VisualPreferences } from './types';
import { analyzeProductImageOpenAI, generateOpenAIImage } from './services/openaiService';

const App: React.FC = () => {
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [currentProgress, setCurrentProgress] = useState(0);

  // Read OpenAI API Key from LocalStorage as custom override
  const [customApiKey, setCustomApiKey] = useState<string>(() => {
    return localStorage.getItem('cf_openai_api_key') || '';
  });
  const [needsApiKey, setNeedsApiKey] = useState(false);

  useEffect(() => {
    const hasEnvKey = !!process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'YOUR_OPENAI_KEY_HERE';
    const hasStoredKey = !!customApiKey;
    setNeedsApiKey(!hasEnvKey && !hasStoredKey);
  }, [customApiKey]);

  const handleSaveApiKey = (key: string) => {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem('cf_openai_api_key', trimmed);
      setCustomApiKey(trimmed);
      setNeedsApiKey(false);
    }
  };

  const [prefs, setPrefs] = useState<VisualPreferences>({
    primaryColor: '#8b5cf6',
    secondaryColor: '#3b82f6',
    theme: 'default',
    aspectRatio: '1:1',
    imageSize: '1K',
    mood: 75,
    propsDensity: 'moderate'
  });

  const handleImageSelected = (base64: string) => {
    setBase64Image(base64);
    setGeneratedImages([]);
    setError(null);
    setCurrentProgress(0);
  };

  const handleGenerate = async () => {
    if (!base64Image) return;

    const activeKey = customApiKey || process.env.OPENAI_API_KEY || '';
    if (!activeKey || activeKey === 'YOUR_OPENAI_KEY_HERE') {
      setNeedsApiKey(true);
      return;
    }

    try {
      setIsAnalyzing(true);
      setError(null);
      setGeneratedImages([]);
      setCurrentProgress(0);
      setStatusMessage('Analyzing product aesthetics...');
      
      const analysis = await analyzeProductImageOpenAI(base64Image, activeKey);

      setIsAnalyzing(false);
      setIsGenerating(true);
      setCurrentProgress(10);

      const styles = [
        GenerationStyle.LIFESTYLE,
        GenerationStyle.POV,
        GenerationStyle.IN_ACTION,
        GenerationStyle.FLAT_LAY
      ];

      // Fire all 4 generation requests in parallel for ~4x speedup
      setStatusMessage('Generating all styles...');

      const progressPerImage = 90 / styles.length; // Each image adds ~22.5% to the 90% generation phase

      const promises = styles.map((style) =>
        generateOpenAIImage(base64Image, analysis, style, prefs, activeKey)
          .then(url => {
            // Success: add image immediately when it resolves (progressive display)
            const newImg: GeneratedImage = {
              id: Math.random().toString(36).substr(2, 9),
              url,
              style,
              description: `Campaign asset for ${analysis.productType}`
            };
            setGeneratedImages(prev => [newImg, ...prev]);
            setCurrentProgress(prev => Math.min(100, prev + progressPerImage));
            return { status: 'fulfilled' as const, style };
          })
          .catch((err: any) => {
            // Failure: log error but don't block other images
            console.error(`Error generating ${style}:`, err);
            return { status: 'rejected' as const, style, error: err };
          })
      );

      await Promise.all(promises);
    } catch (err: any) {
      setError(err.message || "Generation failed. Please try again.");
    } finally {
      setIsGenerating(false);
      setIsAnalyzing(false);
      setStatusMessage('');
      setCurrentProgress(0);
    }
  };

  const sidebarItems = [
    { icon: 'dashboard', label: 'Dashboard', active: true },
    { icon: 'folder_open', label: 'Projects', active: false },
    { icon: 'history', label: 'History', active: false },
    { icon: 'settings', label: 'Settings', active: false },
  ];

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Background gradient mesh */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-void" />
        <motion.div
          animate={{
            background: [
              'radial-gradient(ellipse 80% 50% at 20% 20%, rgba(139, 92, 246, 0.15), transparent)',
              'radial-gradient(ellipse 80% 50% at 80% 80%, rgba(59, 130, 246, 0.15), transparent)',
              'radial-gradient(ellipse 80% 50% at 20% 20%, rgba(139, 92, 246, 0.15), transparent)',
            ]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_80%_60%,rgba(34,211,238,0.08),transparent)]" />

        {/* Geometric decorative overlays */}
        <div className="geometric-dots" />
        <div className="geometric-grid" />

        {/* Floating decorative orbs for asymmetric visual interest */}
        <div className="floating-orb orb-coral" style={{ top: '10%', left: '5%' }} />
        <div className="floating-orb orb-amber" style={{ bottom: '20%', right: '10%' }} />
        <div className="floating-orb orb-mint" style={{ top: '60%', left: '70%' }} />
      </div>

      {/* Floating Sidebar Dock */}
      <aside className="w-20 lg:w-24 flex-shrink-0 flex flex-col items-center py-6 z-20 hidden md:flex">
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="floating-dock flex flex-col items-center py-6 px-3 h-full"
        >
          {/* Logo */}
          <motion.div
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="w-12 h-12 rounded-2xl flex items-center justify-center mb-8 neon-button"
          >
            <span className="material-symbols-outlined text-2xl">auto_awesome</span>
          </motion.div>

          {/* Navigation */}
          <nav className="flex-1 flex flex-col gap-4 w-full">
            {sidebarItems.slice(0, 3).map((item, index) => (
              <motion.button
                key={item.icon}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className={`
                  w-12 h-12 rounded-2xl flex items-center justify-center mx-auto transition-all relative group
                  ${item.active
                    ? 'bg-neon-violet/20 text-neon-violet shadow-glow'
                    : 'text-slate-500 hover:text-neon-violet hover:bg-glass-white'
                  }
                `}
              >
                <span className="material-symbols-outlined">{item.icon}</span>

                {/* Tooltip */}
                <div className="absolute left-full ml-3 px-3 py-1.5 rounded-lg bg-obsidian border border-glass-border text-xs font-medium text-white opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap">
                  {item.label}
                </div>
              </motion.button>
            ))}
          </nav>

          {/* Settings at bottom */}
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300 }}
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-slate-500 hover:text-neon-violet hover:bg-glass-white transition-all"
          >
            <span className="material-symbols-outlined">settings</span>
          </motion.button>
        </motion.div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Header */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="h-20 flex items-center justify-between px-8 lg:px-12"
        >
          <div>
            <h1 className="text-2xl font-bold gradient-text tracking-tight font-display">
              Create Campaign
            </h1>
            <p className="text-slate-500 text-sm mt-0.5">
              Transform any product into stunning visuals
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* Search (decorative) */}
            <div className="hidden lg:flex items-center glass-card px-4 py-2.5 w-72">
              <span className="material-symbols-outlined text-slate-500 mr-2 text-lg">search</span>
              <input
                className="bg-transparent border-none focus:ring-0 text-sm w-full text-slate-300 placeholder-slate-500"
                placeholder="Search templates..."
                type="text"
              />
            </div>

            {/* User profile */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="flex items-center gap-3 glass-card pl-2 pr-4 py-1.5 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-neon-violet/50">
                <div className="w-full h-full bg-gradient-to-br from-neon-violet to-neon-blue" />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-xs font-bold text-white leading-tight">Moe Albosify</span>
                <span className="text-[10px] text-neon-green font-medium uppercase">Pro Plan</span>
              </div>
            </motion.div>
          </div>
        </motion.header>

        {/* Main Area */}
        <main className="flex-1 overflow-y-auto px-8 lg:px-12 pb-8">
          <AnimatePresence mode="wait">
            {needsApiKey ? (
              <motion.div
                key="apikey"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-md mx-auto mt-20 glass-card p-10 text-center space-y-6"
              >
                <motion.div
                  className="w-20 h-20 rounded-full bg-neon-violet/20 flex items-center justify-center mx-auto"
                >
                  <span className="material-symbols-outlined text-4xl text-neon-violet">key</span>
                </motion.div>
                <div>
                  <h2 className="text-2xl font-bold mb-2 gradient-text font-display">OpenAI API Key</h2>
                  <p className="text-slate-400 text-sm">
                    Enter your OpenAI API key to start creating ultra-premium marketing campaign assets.
                  </p>
                </div>
                <div className="space-y-4">
                  <input
                    type="password"
                    placeholder="sk-proj-..."
                    defaultValue={customApiKey}
                    className="glass-input w-full text-center"
                    id="openai-key-input"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleSaveApiKey((e.target as HTMLInputElement).value);
                      }
                    }}
                  />
                  <motion.button
                    onClick={() => {
                      const input = document.getElementById('openai-key-input') as HTMLInputElement;
                      if (input) handleSaveApiKey(input.value);
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full neon-button py-4 text-base font-bold"
                  >
                    Save & Continue
                  </motion.button>
                </div>
                <a
                  href="https://platform.openai.com/api-keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-neon-cyan text-xs font-bold block hover:underline"
                >
                  Get your OpenAI API key →
                </a>
              </motion.div>
            ) : (
              <motion.div
                key="main"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ staggerChildren: 0.15 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full"
              >
                {/* Left Column: Source Image */}
                <motion.div
                  initial={{ x: -30, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 100 }}
                  className="lg:col-span-5 flex flex-col"
                >
                  <div className="glass-card glass-card-decorated p-6 h-full flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-lg font-bold text-white flex items-center gap-2 font-display">
                        <span className="material-symbols-outlined text-neon-violet">image</span>
                        Product Source
                      </h2>
                      <span className={`
                        text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-2
                        ${base64Image
                          ? 'bg-neon-green/20 text-neon-green'
                          : 'bg-glass-white text-slate-400'
                        }
                      `}>
                        <span className={`w-2 h-2 rounded-full ${base64Image ? 'bg-neon-green animate-pulse' : 'bg-slate-500'}`} />
                        {base64Image ? 'Ready' : 'Pending'}
                      </span>
                    </div>

                    <div className="flex-grow">
                      <UploadArea onImageSelected={handleImageSelected} disabled={isAnalyzing || isGenerating} />
                    </div>
                  </div>
                </motion.div>

                {/* Right Column: Controls & Assets */}
                <motion.div
                  initial={{ x: 30, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.35, type: 'spring', stiffness: 100 }}
                  className="lg:col-span-7 flex flex-col gap-6"
                >
                  {/* Creative Controls */}
                  <div className={`glass-card glass-card-decorated p-6 transition-all duration-300 ${!base64Image ? 'opacity-40 pointer-events-none' : ''}`}>
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-neon-violet/20 text-neon-violet flex items-center justify-center">
                        <span className="material-symbols-outlined">tune</span>
                      </div>
                      <h2 className="text-lg font-bold text-white font-display">Creative Controls</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Theme */}
                      <div className="space-y-3">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Campaign Theme</label>
                        <select
                          value={prefs.theme}
                          onChange={e => setPrefs({ ...prefs, theme: e.target.value as any })}
                          className="glass-select w-full"
                        >
                          <option value="default">Auto-Detect Niche</option>
                          <option value="modern_tech">Modern Tech</option>
                          <option value="warm_lifestyle">Warm Lifestyle</option>
                          <option value="minimal_clean">Minimal Clean</option>
                          <option value="bold_vibrant">Bold Vibrant</option>
                          <option value="luxury_premium">Luxury Premium</option>
                        </select>
                      </div>

                      {/* Colors - with dynamic glow animation */}
                      <div className="space-y-3">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider interactive-label cursor-default">Palette Accents</label>
                        <div className="flex gap-3">
                          <motion.div
                            className="flex-1 color-picker-wrapper"
                            style={{ '--picker-color': prefs.primaryColor } as React.CSSProperties}
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <input
                              type="color"
                              value={prefs.primaryColor}
                              onChange={e => setPrefs({ ...prefs, primaryColor: e.target.value })}
                              className="w-full color-glow"
                              style={{
                                boxShadow: `0 0 20px ${prefs.primaryColor}50, 0 0 40px ${prefs.primaryColor}25`,
                                borderColor: `${prefs.primaryColor}60`
                              }}
                            />
                          </motion.div>
                          <motion.div
                            className="flex-1 color-picker-wrapper"
                            style={{ '--picker-color': prefs.secondaryColor } as React.CSSProperties}
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <input
                              type="color"
                              value={prefs.secondaryColor}
                              onChange={e => setPrefs({ ...prefs, secondaryColor: e.target.value })}
                              className="w-full color-glow"
                              style={{
                                boxShadow: `0 0 20px ${prefs.secondaryColor}50, 0 0 40px ${prefs.secondaryColor}25`,
                                borderColor: `${prefs.secondaryColor}60`
                              }}
                            />
                          </motion.div>
                        </div>
                      </div>

                      {/* Mood */}
                      <div className="col-span-1 md:col-span-2 space-y-4">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Mood / Energy</label>
                          <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-neon-green/20 text-neon-green">
                            {prefs.mood > 60 ? 'Energetic' : prefs.mood < 40 ? 'Calm' : 'Balanced'}
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={prefs.mood}
                          onChange={e => setPrefs({ ...prefs, mood: parseInt(e.target.value) })}
                        />
                      </div>

                      {/* Format */}
                      <div className="space-y-3">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Format</label>
                        <div className="toggle-group">
                          {['1:1', '4:5', '9:16', '16:9'].map(ratio => (
                            <button
                              key={ratio}
                              onClick={() => setPrefs({ ...prefs, aspectRatio: ratio as any })}
                              className={`toggle-btn ${prefs.aspectRatio === ratio ? 'active' : ''}`}
                            >
                              {ratio}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Resolution */}
                      <div className="space-y-3">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Resolution</label>
                        <div className="toggle-group">
                          {(['1K', '2K', '4K'] as const).map(size => (
                            <button
                              key={size}
                              onClick={() => setPrefs({ ...prefs, imageSize: size })}
                              className={`toggle-btn ${prefs.imageSize === size ? 'active' : ''}`}
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Density */}
                      <div className="space-y-3">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Prop Density</label>
                        <div className="toggle-group">
                          {['minimal', 'moderate', 'rich'].map(d => (
                            <button
                              key={d}
                              onClick={() => setPrefs({ ...prefs, propsDensity: d as any })}
                              className={`toggle-btn capitalize ${prefs.propsDensity === d ? 'active' : ''}`}
                            >
                              {d.substring(0, 3)}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Generate Button */}
                    <div className="mt-8">
                      <motion.button
                        onClick={handleGenerate}
                        disabled={!base64Image || isAnalyzing || isGenerating}
                        whileHover={base64Image && !isAnalyzing && !isGenerating ? { scale: 1.02, y: -2 } : {}}
                        whileTap={base64Image && !isAnalyzing && !isGenerating ? { scale: 0.98 } : {}}
                        className={`
                          w-full py-4 px-6 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all
                          ${!base64Image || isAnalyzing || isGenerating
                            ? 'bg-glass-white text-slate-500 cursor-not-allowed'
                            : 'neon-button'
                          }
                        `}
                      >
                        {isAnalyzing || isGenerating ? (
                          <>
                            <motion.span
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                              className="material-symbols-outlined"
                            >
                              sync
                            </motion.span>
                            {statusMessage || 'Processing...'}
                          </>
                        ) : (
                          <>
                            <span className="material-symbols-outlined">auto_awesome</span>
                            Generate Campaign Pack
                            <span className="material-symbols-outlined">arrow_forward</span>
                          </>
                        )}
                      </motion.button>

                      {/* Dramatic Progress bar */}
                      <AnimatePresence>
                        {(isAnalyzing || isGenerating) && (
                          <motion.div
                            initial={{ opacity: 0, scaleX: 0 }}
                            animate={{ opacity: 1, scaleX: 1 }}
                            exit={{ opacity: 0 }}
                            className="mt-4 progress-bar-dramatic"
                          >
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${currentProgress}%` }}
                              className="progress-fill"
                              style={{
                                background: 'linear-gradient(90deg, var(--color-neon-violet), var(--color-neon-cyan), var(--color-neon-lime))',
                              }}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {error && (
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-center text-neon-pink text-sm font-medium mt-4"
                        >
                          {error}
                        </motion.p>
                      )}

                      <div className="flex justify-center items-center gap-2 mt-4 text-xs text-slate-500 font-medium">
                        <span className="material-symbols-outlined text-sm text-neon-cyan">bolt</span>
                        Estimated: ~15s • OpenAI GPT Image Engine
                      </div>
                    </div>
                  </div>

                  {/* Campaign Assets */}
                  <div>
                    <div className="flex justify-between items-center mb-4 px-1">
                      <h3 className="text-sm font-bold text-white flex items-center gap-2 font-display">
                        <span className="material-symbols-outlined text-neon-violet text-lg">collections</span>
                        Campaign Assets
                      </h3>
                      {generatedImages.length > 0 && (
                        <motion.button
                          onClick={() => setGeneratedImages([])}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="text-xs text-slate-400 hover:text-neon-pink font-medium flex items-center gap-1 transition-colors"
                        >
                          Clear Gallery
                          <span className="material-symbols-outlined text-sm">close</span>
                        </motion.button>
                      )}
                    </div>
                    <ImageGrid images={generatedImages} isLoading={isAnalyzing || isGenerating} />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default App;
