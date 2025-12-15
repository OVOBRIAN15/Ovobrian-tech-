import React, { useState, useRef } from 'react';
import { 
  Undo2, Redo2, X, Download, Layers, Eraser, Zap, Wand2, 
  ImagePlus, Sliders, History, Activity, Droplet, SunMedium, 
  ScanLine, Aperture, Settings2, Wallpaper, Upload, Palette
} from 'lucide-react';
import { GeneratedImage } from '../types';
import { ImageViewer } from './ImageViewer';
import { Button } from './Button';

interface EditorProps {
  initialImage: GeneratedImage;
  onClose: () => void;
  onGenerate: (prompt: string, images?: string[]) => Promise<string | null>;
}

interface HistoryItem {
  url: string;
  action: string;
  timestamp: number;
}

// Reuse filters
const FILTERS = [
  { name: 'Normal', value: 'none' },
  { name: 'Vivid', value: 'saturate(1.5) contrast(1.1)' },
  { name: 'Noir', value: 'grayscale(100%) contrast(1.2)' },
  { name: 'Sepia', value: 'sepia(100%)' },
  { name: 'Warm', value: 'sepia(0.3) saturate(1.4)' },
  { name: 'Cool', value: 'saturate(0.8) hue-rotate(15deg)' },
  { name: 'Vintage', value: 'sepia(0.4) contrast(1.2) brightness(0.9)' },
  { name: 'Polaroid', value: 'contrast(1.2) brightness(1.1) saturate(1.1) sepia(0.2)' },
  { name: 'Dramatic', value: 'contrast(1.4) brightness(0.9) saturate(1.2)' },
  { name: 'Cyber', value: 'saturate(2.0) contrast(1.2) hue-rotate(10deg)' },
  { name: 'Soft', value: 'contrast(0.9) brightness(1.1) saturate(0.8)' },
  { name: 'Golden', value: 'sepia(0.3) saturate(1.6) contrast(1.1)' },
  { name: 'Fade', value: 'brightness(1.1) contrast(0.8) sepia(0.1)' },
  { name: 'Cinematic', value: 'contrast(1.2) saturate(1.1) sepia(0.15)' },
  { name: 'Mono High', value: 'grayscale(100%) contrast(1.5)' },
];

const PRESET_BACKGROUNDS = [
  { name: 'Studio Grey', prompt: 'Change the background to a professional clean grey studio backdrop. Keep the subject unchanged.' },
  { name: 'Office', prompt: 'Change the background to a modern blurred office environment. Keep the subject unchanged.' },
  { name: 'White', prompt: 'Change the background to a solid white background. Keep the subject unchanged.' },
  { name: 'Black', prompt: 'Change the background to a solid black background. Keep the subject unchanged.' },
  { name: 'Nature', prompt: 'Change the background to a beautiful sunny nature landscape with trees. Keep the subject unchanged.' },
  { name: 'City', prompt: 'Change the background to a bustling city street with shallow depth of field. Keep the subject unchanged.' },
  { name: 'Beach', prompt: 'Change the background to a tropical beach at sunset. Keep the subject unchanged.' },
  { name: 'Cyberpunk', prompt: 'Change the background to a futuristic cyberpunk neon city. Keep the subject unchanged.' },
];

export const Editor: React.FC<EditorProps> = ({ initialImage, onClose, onGenerate }) => {
  // History State
  const [history, setHistory] = useState<HistoryItem[]>([
    { url: initialImage.imageUrl, action: 'Original', timestamp: Date.now() }
  ]);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Layer State
  const [overlayImage, setOverlayImage] = useState<string | null>(null);
  const [overlayOpacity, setOverlayOpacity] = useState(0.5);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);

  // UI State
  const [activeFilter, setActiveFilter] = useState('none');
  const [colorBalance, setColorBalance] = useState({ r: 1, g: 1, b: 1 });
  const [isProcessing, setIsProcessing] = useState(false);
  const [activePanel, setActivePanel] = useState<'tools' | 'filters' | 'layers' | 'adjust' | 'background'>('tools');

  const currentImage = history[currentIndex].url;

  const handleUndo = () => {
    if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
  };

  const handleRedo = () => {
    if (currentIndex < history.length - 1) setCurrentIndex(prev => prev + 1);
  };

  const pushHistory = (newImageUrl: string, actionLabel: string) => {
    const newHistory = history.slice(0, currentIndex + 1);
    newHistory.push({
      url: newImageUrl,
      action: actionLabel,
      timestamp: Date.now()
    });
    setHistory(newHistory);
    setCurrentIndex(newHistory.length - 1);
  };

  // --- Image Processing Action ---
  const handleAction = async (prompt: string, label: string, extraImages: string[] = []) => {
    setIsProcessing(true);
    try {
      // imagesToSend always starts with currentImage, then any overlays/backgrounds
      const imagesToSend = [currentImage, ...extraImages];

      const resultUrl = await onGenerate(prompt, imagesToSend);
      if (resultUrl) {
        pushHistory(resultUrl, label);
        if (extraImages.length > 0 && overlayImage) setOverlayImage(null); // Clear overlay if used
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  // --- Layering ---
  const handleAddLayer = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        setOverlayImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // --- Background Upload ---
  const handleBackgroundUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        const bgData = reader.result as string;
        handleAction(
          "Replace the background of the first image with the content of the second image. Ensure the subject from the first image fits naturally into the new background.",
          "New Background",
          [bgData]
        );
      };
      reader.readAsDataURL(file);
    }
  };

  // --- Download ---
  const handleDownload = async () => {
    // We need to bake the filter and overlay into the download
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const baseImg = new Image();
    baseImg.crossOrigin = "anonymous";
    baseImg.src = currentImage;
    await new Promise(r => { baseImg.onload = r });

    canvas.width = baseImg.naturalWidth;
    canvas.height = baseImg.naturalHeight;
    
    // Draw Base with CSS filters
    ctx.filter = activeFilter;
    ctx.drawImage(baseImg, 0, 0);
    ctx.filter = 'none'; // Reset filter for manual operations

    // Apply Color Balance manually (since Canvas context filter doesn't support complex SVG matrices easily cross-browser without SVG DOM)
    if (colorBalance.r !== 1 || colorBalance.g !== 1 || colorBalance.b !== 1) {
       const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
       const data = imageData.data;
       const { r, g, b } = colorBalance;
       
       for (let i = 0; i < data.length; i += 4) {
           data[i] = Math.min(255, data[i] * r);     // Red
           data[i + 1] = Math.min(255, data[i + 1] * g); // Green
           data[i + 2] = Math.min(255, data[i + 2] * b); // Blue
       }
       ctx.putImageData(imageData, 0, 0);
    }

    // Draw Overlay if exists
    if (overlayImage) {
      const overlayImg = new Image();
      overlayImg.crossOrigin = "anonymous";
      overlayImg.src = overlayImage;
      await new Promise(r => { overlayImg.onload = r; overlayImg.onerror = r; });
      
      ctx.globalAlpha = overlayOpacity;
      ctx.drawImage(overlayImg, 0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1.0;
    }

    // Download
    const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/png'));
    if (blob) {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ovobrian-edited-${Date.now()}.png`;
      link.click();
    }
  };

  const navItems = [
    { id: 'tools', icon: <Wand2 className="w-6 h-6" />, label: 'Tools' },
    { id: 'filters', icon: <Sliders className="w-6 h-6" />, label: 'Filters' },
    { id: 'adjust', icon: <Settings2 className="w-6 h-6" />, label: 'Adjust' },
    { id: 'background', icon: <Wallpaper className="w-6 h-6" />, label: 'Backdrop' },
    { id: 'layers', icon: <Layers className="w-6 h-6" />, label: 'Layers' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col text-slate-200 font-sans">
      {/* Top Toolbar */}
      <div className="h-14 border-b border-slate-800 bg-slate-900 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-2">
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-1">
             <button 
              onClick={handleUndo} 
              disabled={currentIndex === 0}
              className="p-2 hover:bg-slate-800 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <Undo2 className="w-5 h-5" />
            </button>
            <button 
              onClick={handleRedo} 
              disabled={currentIndex === history.length - 1}
              className="p-2 hover:bg-slate-800 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <Redo2 className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 mr-2 hidden sm:block font-medium">
                {isProcessing ? 'Processing...' : 'Ready'}
            </span>
            <Button variant="primary" onClick={handleDownload} className="py-1.5 px-3 text-sm h-8">
                <Download className="w-4 h-4 sm:mr-2" /> <span className="hidden sm:inline">Export</span>
            </Button>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Navigation & Panels */}
        <div className="order-3 md:order-1 w-full md:w-auto flex flex-row md:flex-col border-t md:border-t-0 md:border-r border-slate-800 bg-slate-900 z-10 shrink-0 overflow-x-auto md:overflow-visible">
           {navItems.map((item) => (
             <button 
              key={item.id}
              onClick={() => setActivePanel(item.id as any)}
              className={`flex-1 md:flex-none p-4 md:p-3 flex flex-col md:flex-row items-center justify-center gap-1 md:gap-0 rounded-none md:rounded-xl transition-all
                 ${activePanel === item.id 
                   ? 'bg-pink-600/10 text-pink-400 md:bg-pink-600 md:text-white font-bold' 
                   : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                 }
                 md:mx-2 md:my-2
              `}
              title={item.label}
             >
               {item.icon}
               <span className="text-[10px] md:hidden">{item.label}</span>
             </button>
           ))}
        </div>

        {/* Control Panel Content */}
        <div className={`
            order-2 md:order-2 
            w-full md:w-72 
            h-64 md:h-auto 
            border-t md:border-t-0 md:border-r border-slate-800 
            bg-slate-900/95 md:bg-slate-900/50 
            flex flex-col 
            overflow-y-auto custom-scrollbar
        `}>
            {activePanel === 'tools' && (
                <div className="p-4 space-y-6">
                    <div>
                      <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 tracking-wider">Essentials</h3>
                      <div className="grid grid-cols-2 gap-2">
                        <Button 
                            variant="secondary" 
                            onClick={() => handleAction("Enhance this image. Improve sharpness, lighting, and detail significantly.", "Auto Enhance")}
                            disabled={isProcessing}
                            className="w-full justify-start text-xs px-2"
                            icon={<Zap className="w-3 h-3 text-amber-400" />}
                        >
                            Enhance
                        </Button>
                        <Button 
                            variant="secondary" 
                            onClick={() => handleAction("Remove the background and leave it white or transparent.", "Remove BG")}
                            disabled={isProcessing}
                            className="w-full justify-start text-xs px-2"
                            icon={<Eraser className="w-3 h-3 text-rose-400" />}
                        >
                            Remove BG
                        </Button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 tracking-wider">Corrections</h3>
                      <div className="grid grid-cols-2 gap-2">
                        <Button 
                            variant="secondary" 
                            onClick={() => handleAction("Adjust the contrast of this image to be perfectly balanced.", "Auto Contrast")}
                            disabled={isProcessing}
                            className="w-full justify-start text-xs px-2"
                            icon={<Activity className="w-3 h-3 text-blue-400" />}
                        >
                            Contrast
                        </Button>
                         <Button 
                            variant="secondary" 
                            onClick={() => handleAction("Color correct this image for natural, balanced, and vibrant tones.", "Color Fix")}
                            disabled={isProcessing}
                            className="w-full justify-start text-xs px-2"
                            icon={<Droplet className="w-3 h-3 text-emerald-400" />}
                        >
                            Color Fix
                        </Button>
                         <Button 
                            variant="secondary" 
                            onClick={() => setActivePanel('adjust')}
                            disabled={isProcessing}
                            className="w-full justify-start text-xs px-2"
                            icon={<Palette className="w-3 h-3 text-fuchsia-400" />}
                        >
                            Color Balance
                        </Button>
                        <Button 
                            variant="secondary" 
                            onClick={() => handleAction("Sharpen this image to enhance fine details and edges clearly.", "Sharpen")}
                            disabled={isProcessing}
                            className="w-full justify-start text-xs px-2"
                            icon={<Aperture className="w-3 h-3 text-cyan-400" />}
                        >
                            Sharpen
                        </Button>
                        <Button 
                            variant="secondary" 
                            onClick={() => handleAction("Denoise this image to remove grain.", "Denoise")}
                            disabled={isProcessing}
                            className="w-full justify-start text-xs px-2"
                            icon={<ScanLine className="w-3 h-3 text-violet-400" />}
                        >
                            Denoise
                        </Button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 tracking-wider">Creative</h3>
                      <Button 
                          variant="secondary" 
                          onClick={() => handleAction("Fix image artifacts, improve composition and quality magically.", "Smart Fix")}
                          disabled={isProcessing}
                          className="w-full justify-start text-sm"
                          icon={<Wand2 className="w-4 h-4 text-pink-400" />}
                      >
                          Smart Fix
                      </Button>
                    </div>
                </div>
            )}

            {activePanel === 'filters' && (
                <div className="p-4 grid grid-cols-3 md:grid-cols-2 gap-2">
                    {FILTERS.map(f => (
                        <button
                            key={f.name}
                            onClick={() => setActiveFilter(f.value)}
                            className={`p-2 rounded-lg border text-xs text-center md:text-left transition-all ${
                                activeFilter === f.value 
                                ? 'border-pink-500 bg-pink-500/20 text-pink-300 font-bold' 
                                : 'border-slate-700 hover:border-slate-600 text-slate-400'
                            }`}
                        >
                            {f.name}
                        </button>
                    ))}
                </div>
            )}

            {activePanel === 'adjust' && (
                <div className="p-4 space-y-6">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Color Balance</h3>
                    <div className="space-y-4">
                        <div className="space-y-1">
                            <div className="flex justify-between text-xs text-slate-400 font-medium">
                                <span className="text-red-400">Red</span>
                                <span>{Math.round(colorBalance.r * 100)}%</span>
                            </div>
                            <input 
                                type="range" 
                                min="0" max="2" step="0.1"
                                value={colorBalance.r}
                                onChange={(e) => setColorBalance(p => ({ ...p, r: parseFloat(e.target.value) }))}
                                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-red-500"
                            />
                        </div>
                        <div className="space-y-1">
                            <div className="flex justify-between text-xs text-slate-400 font-medium">
                                <span className="text-green-400">Green</span>
                                <span>{Math.round(colorBalance.g * 100)}%</span>
                            </div>
                            <input 
                                type="range" 
                                min="0" max="2" step="0.1"
                                value={colorBalance.g}
                                onChange={(e) => setColorBalance(p => ({ ...p, g: parseFloat(e.target.value) }))}
                                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-green-500"
                            />
                        </div>
                        <div className="space-y-1">
                            <div className="flex justify-between text-xs text-slate-400 font-medium">
                                <span className="text-blue-400">Blue</span>
                                <span>{Math.round(colorBalance.b * 100)}%</span>
                            </div>
                            <input 
                                type="range" 
                                min="0" max="2" step="0.1"
                                value={colorBalance.b}
                                onChange={(e) => setColorBalance(p => ({ ...p, b: parseFloat(e.target.value) }))}
                                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-blue-500"
                            />
                        </div>
                        <Button 
                            variant="secondary" 
                            className="w-full text-xs mt-4"
                            onClick={() => setColorBalance({ r: 1, g: 1, b: 1 })}
                        >
                            Reset Colors
                        </Button>
                    </div>
                </div>
            )}

            {activePanel === 'background' && (
                <div className="p-4 space-y-6">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Background Tools</h3>
                  
                  <div className="space-y-3">
                     <Button 
                        variant="secondary" 
                        onClick={() => handleAction("Remove the background and leave it white or transparent.", "Remove BG")}
                        disabled={isProcessing}
                        className="w-full justify-start text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/20"
                        icon={<Eraser className="w-4 h-4" />}
                    >
                        Remove Background (Auto)
                    </Button>

                    <div className="relative py-2">
                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-800"></div></div>
                        <div className="relative flex justify-center text-xs uppercase font-bold"><span className="bg-slate-900 px-2 text-slate-500">Or Replace With</span></div>
                    </div>

                    <button 
                      onClick={() => bgInputRef.current?.click()}
                      disabled={isProcessing}
                      className="w-full py-6 border-2 border-dashed border-slate-700 rounded-xl text-slate-500 hover:text-pink-400 hover:border-pink-500/50 hover:bg-slate-800/50 transition-all flex flex-col items-center gap-2 group"
                    >
                      <div className="p-2 rounded-full bg-slate-800 group-hover:bg-pink-500/20 transition-colors">
                         <Upload className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold">Upload Custom Background</span>
                    </button>
                    <input 
                        type="file" 
                        ref={bgInputRef} 
                        onChange={handleBackgroundUpload} 
                        className="hidden" 
                        accept="image/*"
                    />

                    <div className="mt-4">
                      <label className="text-[10px] text-slate-500 uppercase font-bold mb-2 block">Preset Backgrounds</label>
                      <div className="grid grid-cols-2 gap-2">
                        {PRESET_BACKGROUNDS.map((bg) => (
                          <button
                            key={bg.name}
                            onClick={() => handleAction(bg.prompt, `BG: ${bg.name}`)}
                            disabled={isProcessing}
                            className="p-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 rounded-lg text-xs text-left text-slate-300 transition-all disabled:opacity-50 font-medium"
                          >
                            {bg.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
            )}

            {activePanel === 'layers' && (
                <div className="p-4 space-y-4">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Layer Stack</h3>
                    
                    {/* Base Layer */}
                    <div className="p-3 bg-slate-800 rounded-lg flex items-center gap-3 border border-pink-500/50">
                        <img src={currentImage} className="w-10 h-10 rounded object-cover bg-black" alt="base" />
                        <span className="text-sm text-slate-300 font-medium">Base Image</span>
                    </div>

                    {/* Overlay Layer */}
                    {overlayImage ? (
                        <div className="p-3 bg-slate-800 rounded-lg space-y-3 border border-slate-700">
                             <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <img src={overlayImage} className="w-10 h-10 rounded object-cover bg-black" alt="overlay" />
                                    <span className="text-sm text-slate-300 font-medium">Overlay</span>
                                </div>
                                <button onClick={() => setOverlayImage(null)} className="text-slate-500 hover:text-red-400">
                                    <X className="w-4 h-4" />
                                </button>
                             </div>
                             <div className="space-y-1">
                                <label className="text-xs text-slate-500 flex justify-between font-medium">
                                    Opacity <span>{Math.round(overlayOpacity * 100)}%</span>
                                </label>
                                <input 
                                    type="range" 
                                    min="0" max="1" step="0.1"
                                    value={overlayOpacity}
                                    onChange={(e) => setOverlayOpacity(parseFloat(e.target.value))}
                                    className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-pink-500"
                                />
                             </div>
                             
                             <Button 
                                variant="primary" 
                                onClick={() => handleAction("Combine these two images into a cohesive composition. Blend them naturally.", "Merged Layer", [overlayImage])}
                                disabled={isProcessing}
                                className="w-full justify-start text-xs mt-2"
                                icon={<Layers className="w-3 h-3" />}
                            >
                                Merge Overlay
                            </Button>
                        </div>
                    ) : (
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full py-4 border-2 border-dashed border-slate-700 rounded-lg text-slate-500 hover:text-pink-400 hover:border-pink-500/50 hover:bg-slate-800/50 transition-all flex flex-col items-center gap-2"
                        >
                            <ImagePlus className="w-6 h-6" />
                            <span className="text-xs font-bold">Add Overlay Image</span>
                        </button>
                    )}
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleAddLayer} 
                        className="hidden" 
                        accept="image/*"
                    />
                </div>
            )}
        </div>

        {/* Main Canvas Area */}
        <div className="order-1 md:order-3 flex-1 bg-slate-950 relative overflow-hidden flex flex-col h-full">
            <ImageViewer 
                src={currentImage} 
                overlaySrc={overlayImage || undefined}
                overlayOpacity={overlayOpacity}
                filter={activeFilter}
                colorBalance={colorBalance}
                className="flex-1 w-full h-full"
            />
            
            {/* History Strip - Always visible at bottom of canvas area */}
            <div className="h-24 md:h-28 bg-slate-900 border-t border-slate-800 flex flex-col justify-center px-4 shrink-0">
                <div className="flex items-center gap-2 mb-2">
                    <History className="w-3 h-3 text-slate-500" />
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Edit History</span>
                </div>
                <div className="flex gap-4 overflow-x-auto custom-scrollbar pb-2">
                    {history.map((item, idx) => (
                        <button
                            key={idx}
                            onClick={() => setCurrentIndex(idx)}
                            className="group flex flex-col items-center gap-2 min-w-[50px] md:min-w-[60px]"
                        >
                            <div className={`relative w-12 h-12 md:w-14 md:h-14 rounded-lg overflow-hidden border-2 transition-all ${
                                idx === currentIndex ? 'border-pink-500 ring-2 ring-pink-500/20' : 'border-slate-700 opacity-60 hover:opacity-100 hover:border-slate-500'
                            }`}>
                                <img src={item.url} className="w-full h-full object-cover" alt={item.action} />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                <span className="absolute bottom-1 right-1 text-[8px] font-bold text-white/90">
                                    {idx + 1}
                                </span>
                            </div>
                            <span className={`text-[9px] md:text-[10px] whitespace-nowrap px-2 py-0.5 rounded-full font-bold ${
                                idx === currentIndex ? 'bg-pink-500/20 text-pink-300' : 'text-slate-500'
                            }`}>
                                {item.action}
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};