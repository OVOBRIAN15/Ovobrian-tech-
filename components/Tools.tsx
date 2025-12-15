import React, { useState } from 'react';
import { Eraser, ImagePlus, Zap, Layers, Palette, Wand2, ArrowRight } from 'lucide-react';
import { Button } from './Button';

interface ToolsProps {
  onToolAction: (prompt: string) => void;
  imageCount: number;
  disabled?: boolean;
}

export const Tools: React.FC<ToolsProps> = ({ onToolAction, imageCount, disabled }) => {
  const [activeInputTool, setActiveInputTool] = useState<string | null>(null);
  const [paramInput, setParamInput] = useState('');

  const tools = [
    {
      id: 'remove-bg',
      label: 'Remove BG',
      icon: <Eraser className="w-5 h-5" />,
      prompt: "Remove the background from the main subject. Place the subject on a clean, solid white background.",
      requiresInput: false,
      minImages: 1
    },
    {
      id: 'enhance',
      label: 'Enhance',
      icon: <Zap className="w-5 h-5" />,
      prompt: "Enhance this image. Improve resolution, sharpen details, fix lighting balance, and color grade for a high-quality professional look.",
      requiresInput: false,
      minImages: 1
    },
    {
      id: 'replace-bg',
      label: 'Replace BG',
      icon: <ImagePlus className="w-5 h-5" />,
      prompt: "Change the background of the image to: ", // Suffix added from input
      requiresInput: true,
      inputPlaceholder: "E.g., A futuristic city, a beach at sunset...",
      minImages: 1
    },
    {
      id: 'combine',
      label: 'Combine',
      icon: <Layers className="w-5 h-5" />,
      prompt: "Combine these uploaded images into a single cohesive composition. Merge them artistically side-by-side or as a collage.",
      requiresInput: false,
      minImages: 2
    },
    {
      id: 'style',
      label: 'Stylize',
      icon: <Palette className="w-5 h-5" />,
      prompt: "Restyle this image to look like: ", // Suffix from input
      requiresInput: true,
      inputPlaceholder: "E.g., Oil painting, Cyberpunk, Pencil sketch...",
      minImages: 1
    },
    {
      id: 'smart-fix',
      label: 'Smart Fix',
      icon: <Wand2 className="w-5 h-5" />,
      prompt: "Fix artifacts, improve clarity, and balance the colors of this image.",
      requiresInput: false,
      minImages: 1
    }
  ];

  const handleToolClick = (tool: typeof tools[0]) => {
    if (disabled) return;
    
    if (tool.requiresInput) {
      if (activeInputTool === tool.id) {
        // Submit
        if (paramInput.trim()) {
          onToolAction(`${tool.prompt} ${paramInput}`);
          setParamInput('');
          setActiveInputTool(null);
        }
      } else {
        // Open input
        setActiveInputTool(tool.id);
        setParamInput('');
      }
    } else {
      onToolAction(tool.prompt);
      setActiveInputTool(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {tools.map((tool) => {
          const isDisabled = disabled || imageCount < tool.minImages;
          const isActive = activeInputTool === tool.id;

          return (
            <div key={tool.id} className={isActive ? 'col-span-2' : 'col-span-1'}>
              <button
                onClick={() => handleToolClick(tool)}
                disabled={isDisabled}
                className={`w-full p-4 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-2 relative overflow-hidden group
                  ${isActive 
                    ? 'bg-pink-50 dark:bg-pink-900/20 border-pink-500' 
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-pink-300 dark:hover:border-slate-600 hover:bg-pink-50/50 dark:hover:bg-slate-700'
                  }
                  ${isDisabled ? 'opacity-50 cursor-not-allowed grayscale' : ''}
                `}
              >
                <div className={`p-2 rounded-full transition-colors ${isActive ? 'bg-pink-100 dark:bg-pink-500/20 text-pink-600 dark:text-pink-400' : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 group-hover:text-pink-500 group-hover:bg-white'}`}>
                  {tool.icon}
                </div>
                <span className={`text-xs font-bold ${isActive ? 'text-pink-700 dark:text-pink-300' : 'text-slate-600 dark:text-slate-300 group-hover:text-pink-600'}`}>
                  {tool.label}
                </span>
              </button>
              
              {isActive && (
                <div className="mt-3 flex gap-2 w-full animate-in fade-in slide-in-from-top-1">
                  <input
                    type="text"
                    value={paramInput}
                    onChange={(e) => setParamInput(e.target.value)}
                    placeholder={tool.inputPlaceholder}
                    className="flex-1 bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-pink-500 text-slate-900 dark:text-slate-100 font-medium"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleToolClick(tool);
                    }}
                  />
                  <Button 
                    variant="primary" 
                    className="!px-3 !rounded-xl"
                    onClick={() => handleToolClick(tool)}
                    disabled={!paramInput.trim()}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {imageCount === 0 && (
         <p className="text-xs text-center text-slate-400 dark:text-slate-500 mt-2 font-medium">
           Upload images to enable editing tools
         </p>
      )}
    </div>
  );
};