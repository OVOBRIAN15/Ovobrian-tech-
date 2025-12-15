import React, { useState, useRef, useEffect } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface ImageComparisonProps {
  beforeImage: string;
  afterImage: string;
  afterFilter?: string;
}

export const ImageComparison: React.FC<ImageComparisonProps> = ({ beforeImage, afterImage, afterFilter = 'none' }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = () => setIsResizing(true);
  const handleMouseUp = () => setIsResizing(false);
  
  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isResizing || !containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = ('touches' in e ? e.touches[0].clientX : e.clientX) - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    
    setSliderPosition(percentage);
  };

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchend', handleMouseUp);
    } else {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchend', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isResizing]);

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full select-none cursor-col-resize overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-900"
      onMouseMove={handleMouseMove}
      onTouchMove={handleMouseMove}
      onMouseDown={handleMouseDown}
      onTouchStart={handleMouseDown}
    >
      {/* After Image (Background) - The Generated Image with Filter */}
      <img 
        src={afterImage} 
        alt="After" 
        className="absolute top-0 left-0 w-full h-full object-contain pointer-events-none" 
        style={{ filter: afterFilter }}
      />
      
      {/* Before Image (Foreground - Clipped) - The Original Image (No Filter) */}
      <div 
        className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none border-r-2 border-indigo-500 bg-white/10 dark:bg-slate-900/10"
        style={{ width: `${sliderPosition}%` }}
      >
        <img 
          src={beforeImage} 
          alt="Before" 
          className="absolute top-0 left-0 w-full h-full object-contain max-w-none"
          // We need to force the inner image to be the full width of the container
          // to align correctly with the background image
          style={{ width: containerRef.current ? `${containerRef.current.offsetWidth}px` : '100%' }}
        />
      </div>

      {/* Slider Handle */}
      <div 
        className="absolute top-0 bottom-0 w-1 bg-indigo-500 cursor-col-resize flex items-center justify-center z-10"
        style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
      >
        <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center shadow-lg shadow-black/20">
          <MoveHorizontal className="w-4 h-4 text-white" />
        </div>
      </div>
      
      {/* Labels */}
      <div className="absolute top-4 left-4 bg-white/50 dark:bg-black/50 backdrop-blur-md text-slate-900 dark:text-white text-xs px-2 py-1 rounded pointer-events-none shadow-sm">
        Original
      </div>
      <div className="absolute top-4 right-4 bg-indigo-100/50 dark:bg-indigo-600/50 backdrop-blur-md text-indigo-900 dark:text-white text-xs px-2 py-1 rounded pointer-events-none shadow-sm">
        Generated
      </div>
    </div>
  );
};