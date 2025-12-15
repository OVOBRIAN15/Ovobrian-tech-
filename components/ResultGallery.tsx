import React from 'react';
import { Maximize2 } from 'lucide-react';
import { GeneratedImage } from '../types';
import { ResultCard } from './ResultCard';

interface ResultGalleryProps {
  results: GeneratedImage[];
  onUseAsInput?: (image: GeneratedImage) => void;
  onEdit?: (image: GeneratedImage) => void;
}

export const ResultGallery: React.FC<ResultGalleryProps> = ({ results, onUseAsInput, onEdit }) => {
  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500 py-20">
        <div className="w-16 h-16 bg-slate-200 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-4 opacity-50">
          <Maximize2 className="w-8 h-8 text-slate-500 dark:text-slate-400" />
        </div>
        <p className="text-lg font-medium text-slate-600 dark:text-slate-400">No images generated yet</p>
        <p className="text-sm opacity-60 max-w-xs text-center mt-2">
          Upload images and provide a prompt to start editing or creating new visuals.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">History & Results</h3>
        <span className="px-2 py-1 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs rounded-full border border-indigo-200 dark:border-indigo-500/20">
          {results.length} Generated
        </span>
      </div>
      
      <div className="grid grid-cols-1 gap-12">
        {results.map((result) => (
          <ResultCard 
            key={result.id} 
            result={result} 
            onUseAsInput={onUseAsInput} 
            onEdit={onEdit}
          />
        ))}
      </div>
    </div>
  );
};