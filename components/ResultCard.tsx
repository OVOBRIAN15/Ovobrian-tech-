import React, { useState } from 'react';
import { Download, ExternalLink, SplitSquareHorizontal, RotateCcw, Sliders, Check, PenTool, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { GeneratedImage } from '../types';
import { ImageComparison } from './ImageComparison';
import { Button } from './Button';

interface ResultCardProps {
  result: GeneratedImage;
  onUseAsInput?: (image: GeneratedImage) => void;
  onEdit?: (image: GeneratedImage) => void;
}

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

export const ResultCard: React.FC<ResultCardProps> = ({ result, onUseAsInput, onEdit }) => {
  const [isComparing, setIsComparing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('none');
  const [showFilters, setShowFilters] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showMetadata, setShowMetadata] = useState(false);
  const [imgDimensions, setImgDimensions] = useState<{width: number, height: number} | null>(null);

  const toggleComparison = () => {
    setIsComparing(!isComparing);
  };

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    setImgDimensions({ width: naturalWidth, height: naturalHeight });
  };

  const getFileSize = (url: string) => {
    if (url.startsWith('data:')) {
      const base64Length = url.split(',')[1].length;
      const sizeInBytes = (base64Length * 3) / 4;
      return (sizeInBytes / 1024).toFixed(1) + ' KB';
    }
    return 'Unknown';
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      // Create a canvas to apply the filter
      const img = new Image();
      img.src = result.imageUrl;
      // Needed to avoid CORS issues if images are served from external domains
      img.crossOrigin = "anonymous"; 
      
      await new Promise((resolve) => {
        img.onload = resolve;
      });

      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');

      if (ctx) {
        // Apply filter
        ctx.filter = activeFilter;
        ctx.drawImage(img, 0, 0);

        // Convert to blob and download
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
        
        if (blob) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `ovobrian-tech-${result.id}-${activeFilter !== 'none' ? 'filtered' : 'raw'}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }
      }
    } catch (error) {
      console.error("Download failed", error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-xl transition-all hover:shadow-2xl hover:shadow-pink-100/50 dark:hover:shadow-none">
      {/* Header / Info */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-start bg-slate-50 dark:bg-slate-900/30">
        <div className="flex-1 mr-4">
          <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2 italic font-medium">
            "{result.prompt}"
          </p>
          <div className="flex items-center gap-3 mt-1.5">
            <p className="text-xs text-slate-500 font-bold">
              {new Date(result.timestamp).toLocaleTimeString()}
            </p>
            {/* Metadata Toggle */}
            <button 
                onClick={() => setShowMetadata(!showMetadata)} 
                className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-pink-600 transition-colors bg-slate-200/50 dark:bg-slate-800 rounded px-1.5 py-0.5 font-bold uppercase tracking-wider"
            >
                <Info className="w-3 h-3" />
                <span>Info</span>
                {showMetadata ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>
          
          {/* Expanded Metadata Section */}
          {showMetadata && (
            <div className="mt-3 grid grid-cols-2 gap-2 text-[10px] text-slate-500 bg-white dark:bg-slate-800 p-2 rounded border border-slate-200 dark:border-slate-700 animate-in fade-in slide-in-from-top-1">
                <div>
                    <span className="font-bold block text-slate-700 dark:text-slate-300 mb-0.5">Resolution</span>
                    {imgDimensions ? `${imgDimensions.width} x ${imgDimensions.height}px` : 'Loading...'}
                </div>
                <div>
                    <span className="font-bold block text-slate-700 dark:text-slate-300 mb-0.5">Size</span>
                    {getFileSize(result.imageUrl)}
                </div>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {result.originalImage && (
            <button 
              onClick={toggleComparison}
              className={`p-2 rounded-lg transition-colors border ${isComparing ? 'bg-pink-600 border-pink-700 text-white' : 'bg-white dark:bg-slate-700 border-slate-200 text-slate-600 dark:text-slate-300 hover:bg-slate-100'}`}
              title="Compare with Original"
            >
              <SplitSquareHorizontal className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Image Area */}
      <div className="relative aspect-auto min-h-[400px] h-[500px] bg-slate-100 dark:bg-slate-950 flex items-center justify-center p-4 overflow-hidden group">
        {isComparing && result.originalImage ? (
          <ImageComparison 
            beforeImage={result.originalImage} 
            afterImage={result.imageUrl} 
            afterFilter={activeFilter}
          />
        ) : (
          <img 
            src={result.imageUrl} 
            alt={result.prompt}
            onLoad={handleImageLoad}
            className="w-full h-full object-contain transition-all duration-300 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700/50"
            style={{ filter: activeFilter }}
          />
        )}
      </div>
      
      {/* Filter Strip */}
      {showFilters && (
        <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 overflow-x-auto custom-scrollbar">
          <div className="flex gap-3 pb-2">
            {FILTERS.map((filter) => (
              <button
                key={filter.name}
                onClick={() => setActiveFilter(filter.value)}
                className={`flex-shrink-0 group relative w-20 space-y-2 text-center rounded-lg p-2 transition-all border-2 ${
                  activeFilter === filter.value 
                    ? 'bg-pink-50 dark:bg-pink-500/20 border-pink-500' 
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-pink-300 dark:hover:border-slate-600'
                }`}
              >
                <div className="w-16 h-16 rounded-md overflow-hidden bg-slate-200 dark:bg-slate-900 mx-auto relative">
                   {/* Preview Thumbnail: We apply the filter to the small thumbnail */}
                   <img 
                    src={result.imageUrl} 
                    className="w-full h-full object-cover" 
                    style={{ filter: filter.value }}
                    alt={filter.name}
                   />
                   {activeFilter === filter.value && (
                     <div className="absolute inset-0 bg-pink-500/40 flex items-center justify-center">
                       <Check className="w-6 h-6 text-white drop-shadow-md" />
                     </div>
                   )}
                </div>
                <span className={`text-xs font-bold block truncate ${activeFilter === filter.value ? 'text-pink-600 dark:text-pink-400' : 'text-slate-600 dark:text-slate-400'}`}>
                  {filter.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Action Bar */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
        <div className="flex flex-wrap items-center gap-3">
           {onEdit && (
               <Button
                variant="primary"
                onClick={() => onEdit(result)}
                className="flex-1 min-w-[120px] text-sm"
                icon={<PenTool className="w-4 h-4"/>}
               >
                 Open Editor
               </Button>
           )}

          <Button 
            variant="secondary" 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex-1 min-w-[100px] text-sm ${showFilters ? 'bg-pink-100 border-pink-300 text-pink-700' : ''}`}
            icon={<Sliders className="w-4 h-4"/>}
          >
            Filters
          </Button>

          <Button 
            variant="secondary" 
            onClick={handleDownload}
            isLoading={isDownloading}
            className="flex-1 min-w-[120px] text-sm"
            icon={<Download className="w-4 h-4"/>}
          >
            Download
          </Button>
          
          {onUseAsInput && (
              <Button 
              variant="secondary" 
              className="flex-1 min-w-[140px] text-sm"
              onClick={() => onUseAsInput(result)}
              icon={<RotateCcw className="w-4 h-4"/>}
              >
                Use as Input
              </Button>
          )}

          <button 
            onClick={() => window.open(result.imageUrl, '_blank')}
            className="p-2.5 bg-slate-100 dark:bg-slate-700 hover:bg-pink-100 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-xl transition-colors border border-slate-200 dark:border-slate-600"
            title="Open in new tab"
          >
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};