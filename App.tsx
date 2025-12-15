import React, { useState, useEffect } from 'react';
import { UploadedImage, GeneratedImage, AspectRatio, Preset } from './types';
import { ImageUploader } from './components/ImageUploader';
import { ResultGallery } from './components/ResultGallery';
import { Button } from './components/Button';
import { Tools } from './components/Tools';
import { Editor } from './components/Editor';
import { AboutModal } from './components/AboutModal';
import { Footer } from './components/Footer';
import { generateOrEditImage, suggestPrompts } from './services/geminiService';
import { Wand2, RefreshCw, LayoutTemplate, AlertCircle, Sparkles, Save, Bookmark, Trash2, Sun, Moon, PenTool, LayoutGrid, Download, Menu, X, ArrowRight } from 'lucide-react';

const App: React.FC = () => {
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [prompt, setPrompt] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [results, setResults] = useState<GeneratedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("1:1");
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  
  // App Mode: 'studio' (Prompt) or 'toolkit' (Quick Tools)
  const [appMode, setAppMode] = useState<'studio' | 'toolkit'>('studio');

  // Editor State
  const [editingResult, setEditingResult] = useState<GeneratedImage | null>(null);

  // Theme State
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // About Modal State
  const [showAbout, setShowAbout] = useState(false);

  // Mobile Menu State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Presets State
  const [presets, setPresets] = useState<Preset[]>([]);
  const [showSavePreset, setShowSavePreset] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');

  // PWA Install State
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstall, setShowInstall] = useState(false);

  // Handle Theme
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Handle PWA Install Prompt
  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstall(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowInstall(false);
    }
    setDeferredPrompt(null);
  };

  // Load presets from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('ovobrianTechPresets');
    if (saved) {
      try {
        setPresets(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load presets", e);
      }
    }
  }, []);

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  const savePreset = () => {
    if (!newPresetName.trim()) return;
    const newPreset: Preset = {
      id: Date.now().toString(),
      name: newPresetName,
      prompt,
      aspectRatio
    };
    const updated = [...presets, newPreset];
    setPresets(updated);
    localStorage.setItem('ovobrianTechPresets', JSON.stringify(updated));
    setNewPresetName('');
    setShowSavePreset(false);
  };

  const loadPreset = (preset: Preset) => {
    setPrompt(preset.prompt);
    setAspectRatio(preset.aspectRatio);
    setAppMode('studio');
    // Scroll to studio if needed
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deletePreset = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = presets.filter(p => p.id !== id);
    setPresets(updated);
    localStorage.setItem('ovobrianTechPresets', JSON.stringify(updated));
  };

  const handleGenerate = async (overridePrompt?: string) => {
    const activePrompt = overridePrompt || prompt;

    if (!activePrompt.trim() && uploadedImages.length === 0) {
      setError("Please provide a prompt or upload an image.");
      return;
    }

    if (!process.env.API_KEY) {
      setError("Service configuration missing. Please check your settings.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    
    // Scroll to results on mobile/small screens if they might be off screen
    if (window.innerWidth < 1024) {
        setTimeout(() => {
            document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }

    try {
      const finalPrompt = activePrompt.trim() || "Describe this image"; 
      const { imageUrls, text } = await generateOrEditImage(finalPrompt, uploadedImages, aspectRatio);

      if (imageUrls.length > 0) {
        const newResults: GeneratedImage[] = imageUrls.map(url => ({
          id: Math.random().toString(36).substring(7),
          imageUrl: url,
          prompt: finalPrompt,
          timestamp: Date.now(),
          originalImage: uploadedImages.length > 0 ? uploadedImages[0].previewUrl : undefined
        }));
        
        setResults(prev => [...newResults, ...prev]);
      } else if (text) {
        setError(`The system returned text: "${text}". Try adjusting your prompt.`);
      } else {
        setError("No image generated. Please try again.");
      }
    } catch (err: any) {
      // Show generic error to user to avoid exposing internal API names
      console.error(err);
      setError("An error occurred while processing your request. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEditorGenerate = async (prompt: string, imagesData: string[]): Promise<string | null> => {
     if (!process.env.API_KEY) return null;
     try {
       const tempImages: UploadedImage[] = [];
       for(const imgUrl of imagesData) {
          const res = await fetch(imgUrl);
          const blob = await res.blob();
          const base64 = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(blob);
          });
          
          tempImages.push({
             id: 'temp',
             file: new File([blob], 'temp', { type: blob.type }),
             previewUrl: imgUrl,
             base64: base64,
             mimeType: blob.type
          });
       }

       const { imageUrls } = await generateOrEditImage(prompt, tempImages, aspectRatio);
       return imageUrls.length > 0 ? imageUrls[0] : null;

     } catch(e) {
       console.error("Editor gen failed", e);
       return null;
     }
  };

  const handleSuggestPrompts = async () => {
    if (uploadedImages.length === 0) return;
    setIsSuggesting(true);
    setSuggestions([]);
    try {
      const suggested = await suggestPrompts(uploadedImages[0]);
      setSuggestions(suggested);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleUseAsInput = async (generated: GeneratedImage) => {
    try {
      const response = await fetch(generated.imageUrl);
      const blob = await response.blob();
      const file = new File([blob], "generated.png", { type: "image/png" });
      const reader = new FileReader();
      
      reader.onloadend = () => {
        const base64 = reader.result as string;
        const newImage: UploadedImage = {
          id: Date.now().toString(),
          file,
          previewUrl: generated.imageUrl,
          base64,
          mimeType: file.type
        };
        setUploadedImages([newImage]);
        // Scroll back to input
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      reader.readAsDataURL(file);
    } catch (e) {
      setError("Failed to load image as input.");
    }
  };

  const handleOpenEditor = (result: GeneratedImage) => {
    setEditingResult(result);
  };

  const handleClear = () => {
    setUploadedImages([]);
    setPrompt('');
    setError(null);
    setSuggestions([]);
  };

  if (editingResult) {
    return (
      <Editor 
        initialImage={editingResult} 
        onClose={() => setEditingResult(null)}
        onGenerate={handleEditorGenerate}
      />
    );
  }

  // Helper for Section Headings with Green Background
  const SectionHeading = ({ children, icon: Icon }: { children: React.ReactNode, icon?: any }) => (
    <div className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-100 px-3 py-1.5 rounded-lg inline-flex items-center gap-2 mb-3 shadow-sm border border-emerald-200 dark:border-emerald-800/50">
       {Icon && <Icon className="w-4 h-4" />}
       <span className="text-sm font-bold uppercase tracking-wide">{children}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 font-sans flex flex-col selection:bg-pink-200 selection:text-pink-900">
      
      <AboutModal isOpen={showAbout} onClose={() => setShowAbout(false)} />

      {/* Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
         <div className="container mx-auto px-4 h-16 flex items-center justify-between">
           <div className="flex items-center gap-2">
             <span className="text-2xl filter drop-shadow-md" role="img" aria-label="smile">☺️</span>
             <span className="text-2xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-rose-600 dark:from-pink-400 dark:to-rose-500">
               Ovobrian Tech
             </span>
           </div>

           {/* Desktop Nav */}
           <nav className="hidden md:flex items-center gap-8 text-sm font-bold">
             <button onClick={() => setShowAbout(true)} className="text-slate-600 dark:text-slate-300 hover:text-pink-600 dark:hover:text-pink-400 transition-colors">About</button>
             <a href="mailto:tumusiimeryanpro@gmail.com" className="text-slate-600 dark:text-slate-300 hover:text-pink-600 dark:hover:text-pink-400 transition-colors">Contact</a>
             {showInstall && (
               <button onClick={handleInstallClick} className="flex items-center gap-2 text-pink-600 dark:text-pink-400 hover:underline bg-pink-50 dark:bg-pink-900/20 px-3 py-1.5 rounded-full transition-colors border border-pink-100 dark:border-pink-800">
                 <Download className="w-4 h-4" /> Install App
               </button>
             )}
             <div className="w-px h-4 bg-slate-200 dark:bg-slate-700 mx-2"></div>
             <button onClick={toggleTheme} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500">
               {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
             </button>
           </nav>

           {/* Mobile Menu Toggle */}
           <div className="flex items-center gap-4 md:hidden">
              <button onClick={toggleTheme} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
               {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
             </button>
             <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-slate-600 dark:text-slate-300">
               {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
             </button>
           </div>
         </div>

         {/* Mobile Nav Dropdown */}
         {mobileMenuOpen && (
           <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 space-y-4 shadow-xl animate-in slide-in-from-top-2">
             <button onClick={() => { setShowAbout(true); setMobileMenuOpen(false); }} className="block w-full text-left py-2 font-medium text-slate-600 dark:text-slate-300 hover:text-pink-600">About Developer</button>
             <a href="mailto:tumusiimeryanpro@gmail.com" className="block w-full text-left py-2 font-medium text-slate-600 dark:text-slate-300 hover:text-pink-600">Contact</a>
             {showInstall && (
               <button onClick={handleInstallClick} className="flex w-full items-center gap-2 py-2 font-medium text-pink-600 dark:text-pink-400">
                 <Download className="w-4 h-4" /> Install App
               </button>
             )}
           </div>
         )}
       </header>

       {/* Main Content */}
       <main className="flex-1 container mx-auto px-4 py-8 md:py-16">
          
          {/* Hero Section */}
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
             <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-50 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 text-xs font-bold mb-4 border border-pink-200 dark:border-pink-800/30 uppercase tracking-wide">
               <Sparkles className="w-3 h-3" /> Next-Gen Technology
             </div>
             <h1 className="text-4xl md:text-6xl font-black tracking-tight text-slate-900 dark:text-white">
               Imagine. <span className="bg-gradient-to-r from-pink-500 via-rose-500 to-orange-500 bg-clip-text text-transparent">Create.</span> Edit.
             </h1>
             <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto font-medium">
               Welcome to Ovobrian Tech Studio. Your all-in-one digital creative suite. 
               Upload images, describe your vision, and watch the magic happen instantly.
             </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-start">
             
             {/* Left Panel - Input Controls */}
             <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-24">
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl shadow-pink-100/50 dark:shadow-none overflow-hidden ring-1 ring-slate-900/5">
                   {/* Mode Toggle Tabs */}
                   <div className="flex border-b border-slate-200 dark:border-slate-800">
                      <button 
                        onClick={() => setAppMode('studio')} 
                        className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-all relative ${appMode === 'studio' ? 'text-pink-600 dark:text-white bg-pink-50/50 dark:bg-slate-800/50' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/30'}`}
                      >
                        <PenTool className="w-4 h-4" /> Studio
                        {appMode === 'studio' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-pink-600 rounded-t-full"></div>}
                      </button>
                      <button 
                        onClick={() => setAppMode('toolkit')} 
                        className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-all relative ${appMode === 'toolkit' ? 'text-pink-600 dark:text-white bg-pink-50/50 dark:bg-slate-800/50' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/30'}`}
                      >
                        <LayoutGrid className="w-4 h-4" /> Toolkit
                        {appMode === 'toolkit' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-pink-600 rounded-t-full"></div>}
                      </button>
                   </div>
                   
                   <div className="p-6 space-y-8 bg-slate-50/30 dark:bg-slate-900/50">
                      <div>
                        <SectionHeading>Input Images</SectionHeading>
                        <ImageUploader images={uploadedImages} onImagesChange={setUploadedImages} />
                      </div>

                      {appMode === 'studio' ? (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                           <div className="flex items-center justify-between">
                             <SectionHeading>Prompt</SectionHeading>
                             <div className="flex items-center gap-2 mb-3">
                                {uploadedImages.length > 0 && (
                                  <button onClick={handleSuggestPrompts} disabled={isSuggesting} className="text-xs text-pink-600 dark:text-pink-400 hover:underline flex items-center gap-1 font-semibold">
                                    <Sparkles className="w-3 h-3" /> {isSuggesting ? 'Analyzing...' : 'Suggestions'}
                                  </button>
                                )}
                                <button onClick={() => setPrompt('')} className="text-xs text-slate-400 hover:text-slate-600">Clear</button>
                             </div>
                           </div>
                           <textarea
                             value={prompt}
                             onChange={(e) => setPrompt(e.target.value)}
                             placeholder={uploadedImages.length > 0 ? "Describe how to edit these images..." : "Describe the image you want to create..."}
                             className="w-full h-32 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl p-4 text-slate-900 dark:text-slate-200 placeholder-slate-400 focus:border-pink-500 focus:ring-4 focus:ring-pink-500/10 outline-none resize-none transition-all text-sm font-medium"
                           />
                           {suggestions.length > 0 && (
                            <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-top-1">
                              {suggestions.map((s, i) => (
                                <button key={i} onClick={() => setPrompt(s)} className="px-3 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-xs text-slate-600 dark:text-slate-300 hover:border-pink-500 hover:text-pink-600 transition-colors text-left shadow-sm">
                                  {s}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : (
                         <div className="animate-in fade-in slide-in-from-right-4">
                           <SectionHeading>Quick Actions</SectionHeading>
                           <Tools onToolAction={(toolPrompt) => handleGenerate(toolPrompt)} imageCount={uploadedImages.length} disabled={isGenerating} />
                         </div>
                      )}

                      <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
                         <div className="flex items-center justify-between">
                            <SectionHeading>Settings</SectionHeading>
                            <button onClick={() => setShowSavePreset(!showSavePreset)} className="text-xs text-pink-600 dark:text-pink-400 hover:underline flex items-center gap-1 font-bold mb-3">
                              <Save className="w-3 h-3" /> Save Preset
                            </button>
                         </div>
                         
                         {showSavePreset && (
                            <div className="flex gap-2 animate-in fade-in slide-in-from-top-2">
                              <input type="text" value={newPresetName} onChange={(e) => setNewPresetName(e.target.value)} placeholder="Preset Name..." className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1 text-sm outline-none focus:border-pink-500 text-slate-900 dark:text-slate-200" />
                              <button onClick={savePreset} disabled={!newPresetName.trim()} className="px-3 py-1 bg-pink-600 text-white rounded-lg text-xs font-bold disabled:opacity-50">Save</button>
                            </div>
                         )}

                         {presets.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {presets.map(p => (
                                <div key={p.id} className="group relative flex items-center">
                                  <button onClick={() => loadPreset(p)} className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2 pr-7 hover:border-pink-500 hover:text-pink-600 transition-colors shadow-sm font-medium">
                                    <Bookmark className="w-3 h-3 text-pink-500" /> {p.name}
                                  </button>
                                  <button onClick={(e) => deletePreset(p.id, e)} className="absolute right-1 p-1 hover:text-red-500 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                         )}

                         <div className="space-y-2">
                           <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block ml-1">Aspect Ratio</label>
                           <div className="relative">
                              <LayoutTemplate className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                              <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as AspectRatio)} className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 pl-10 pr-3 text-sm text-slate-900 dark:text-slate-200 focus:ring-4 focus:ring-pink-500/10 focus:border-pink-500 outline-none appearance-none font-medium">
                                <option value="1:1">Square (1:1)</option>
                                <option value="16:9">Landscape (16:9)</option>
                                <option value="9:16">Portrait (9:16)</option>
                                <option value="4:3">Standard (4:3)</option>
                                <option value="3:4">Portrait (3:4)</option>
                              </select>
                           </div>
                         </div>
                      </div>

                      {error && (
                        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 rounded-xl flex items-start gap-3 text-red-600 dark:text-red-400 text-sm animate-in fade-in slide-in-from-top-2 font-medium">
                          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                          <p>{error}</p>
                        </div>
                      )}
                   </div>

                   {/* Generate Action Bar */}
                   <div className="p-6 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 space-y-3">
                      {appMode === 'studio' && (
                         <Button onClick={() => handleGenerate()} isLoading={isGenerating} className="w-full py-4 text-lg shadow-xl shadow-pink-500/20" icon={<Wand2 className="w-5 h-5"/>}>
                           {isGenerating ? 'Processing...' : uploadedImages.length > 0 ? 'Edit Image' : 'Generate'}
                         </Button>
                      )}
                      <Button variant="ghost" onClick={handleClear} className="w-full text-slate-500" disabled={isGenerating}>
                        <RefreshCw className="w-4 h-4 mr-2" /> Start Fresh
                      </Button>
                   </div>
                </div>
             </div>

             {/* Right Panel - Results Gallery */}
             <div className="lg:col-span-7 space-y-8">
                 <div id="results-section" className="bg-slate-50 dark:bg-slate-900/30 rounded-3xl border border-slate-200 dark:border-slate-800/50 p-6 md:p-8 min-h-[600px] flex flex-col shadow-inner">
                    <div className="mb-6 flex items-center justify-between">
                       <div className="flex items-center gap-3">
                         <div className="bg-white dark:bg-slate-800 p-2 rounded-lg shadow-sm">
                            <LayoutGrid className="w-6 h-6 text-pink-600 dark:text-pink-400" />
                         </div>
                         <h2 className="text-xl font-bold text-slate-900 dark:text-white">Gallery & History</h2>
                       </div>
                       <div className="px-3 py-1 bg-white dark:bg-slate-800 rounded-full text-sm font-bold text-pink-600 dark:text-pink-400 border border-slate-200 dark:border-slate-700 shadow-sm">
                         {results.length} items
                       </div>
                    </div>
                    <div className="flex-1">
                      <ResultGallery results={results} onUseAsInput={handleUseAsInput} onEdit={handleOpenEditor} />
                    </div>
                 </div>
             </div>
          </div>
       </main>

       <Footer onOpenAbout={() => setShowAbout(true)} />
    </div>
  );
};

export default App;