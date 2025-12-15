import React, { useState, useRef, useEffect } from 'react';
import { ZoomIn, ZoomOut, Move, Lock, Unlock } from 'lucide-react';

interface ImageViewerProps {
  src: string;
  overlaySrc?: string;
  overlayOpacity?: number;
  filter?: string;
  colorBalance?: { r: number; g: number; b: number };
  className?: string;
}

export const ImageViewer: React.FC<ImageViewerProps> = ({ 
  src, 
  overlaySrc, 
  overlayOpacity = 0.5, 
  filter = 'none',
  colorBalance = { r: 1, g: 1, b: 1 },
  className = ''
}) => {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isLocked, setIsLocked] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Unique ID for the SVG filter to avoid conflicts if multiple viewers exist
  const filterId = `color-balance-${Math.random().toString(36).substr(2, 9)}`;

  const handleWheel = (e: React.WheelEvent) => {
    if (isLocked) return;
    e.preventDefault(); // Prevent page scroll
    e.stopPropagation();
    
    const delta = e.deltaY * -0.001;
    const newScale = Math.min(Math.max(0.1, scale + delta), 5);
    
    setScale(newScale);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isLocked) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && !isLocked) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const resetView = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  // Center image on mount or src change
  useEffect(() => {
    resetView();
  }, [src]);

  // Combine CSS filters with SVG filter
  const combinedFilter = `${filter === 'none' ? '' : filter} url(#${filterId})`;

  return (
    <div className={`relative overflow-hidden bg-slate-100 dark:bg-slate-950/50 ${className}`}>
      {/* SVG Filter Definition */}
      <svg className="absolute w-0 h-0">
        <filter id={filterId}>
          <feColorMatrix
            type="matrix"
            values={`
              ${colorBalance.r} 0 0 0 0
              0 ${colorBalance.g} 0 0 0
              0 0 ${colorBalance.b} 0 0
              0 0 0 1 0
            `}
          />
        </filter>
      </svg>

      {/* Controls Overlay */}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 pointer-events-auto">
        <button 
          onClick={() => setIsLocked(!isLocked)}
          className={`p-2 rounded-lg shadow-sm transition-colors ${
            isLocked 
              ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
              : 'bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700'
          }`}
          title={isLocked ? "Unlock View" : "Lock View"}
        >
          {isLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
        </button>
        <div className="w-full h-px bg-slate-300 dark:bg-slate-700 my-1 opacity-50"></div>
        <button 
          onClick={() => !isLocked && setScale(s => Math.min(s + 0.5, 5))}
          disabled={isLocked}
          className="p-2 bg-white/90 dark:bg-slate-800/90 rounded-lg shadow-sm hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button 
          onClick={() => !isLocked && setScale(s => Math.max(s - 0.5, 0.1))}
          disabled={isLocked}
          className="p-2 bg-white/90 dark:bg-slate-800/90 rounded-lg shadow-sm hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button 
          onClick={() => !isLocked && resetView()}
          disabled={isLocked}
          className="p-2 bg-white/90 dark:bg-slate-800/90 rounded-lg shadow-sm hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Reset View"
        >
          <Move className="w-4 h-4" />
        </button>
      </div>

      <div 
        ref={containerRef}
        className={`w-full h-full flex items-center justify-center touch-none ${isLocked ? 'cursor-default' : 'cursor-move'}`}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div 
          style={{ 
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transition: isDragging ? 'none' : 'transform 0.1s ease-out'
          }}
          className="relative max-w-full max-h-full"
        >
          {/* Base Image */}
          <img 
            src={src} 
            alt="Edit target"
            className="max-w-[80vw] max-h-[80vh] object-contain shadow-2xl pointer-events-none"
            style={{ filter: combinedFilter }}
            draggable={false}
          />
          
          {/* Layer Overlay */}
          {overlaySrc && (
             <img 
             src={overlaySrc} 
             alt="Overlay layer"
             className="absolute top-0 left-0 w-full h-full object-contain pointer-events-none"
             style={{ opacity: overlayOpacity }}
             draggable={false}
           />
          )}
        </div>
      </div>
    </div>
  );
};