import React, { useCallback, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Plus } from 'lucide-react';
import { UploadedImage } from '../types';

interface ImageUploaderProps {
  images: UploadedImage[];
  onImagesChange: (images: UploadedImage[]) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ images, onImagesChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newImages: UploadedImage[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      // Basic validation
      if (!file.type.startsWith('image/')) continue;

      try {
        const base64 = await readFileAsBase64(file);
        newImages.push({
          id: Math.random().toString(36).substring(7),
          file,
          previewUrl: URL.createObjectURL(file),
          base64,
          mimeType: file.type
        });
      } catch (error) {
        console.error("Error reading file:", error);
      }
    }

    onImagesChange([...images, ...newImages]);
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeImage = (id: string) => {
    const filtered = images.filter(img => img.id !== id);
    onImagesChange(filtered);
  };

  const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-500 dark:text-slate-300 uppercase tracking-wider">Images</h3>
        <span className="text-xs font-bold bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 px-2 py-0.5 rounded-full">{images.length}</span>
      </div>

      {images.length === 0 ? (
        <div 
          onClick={triggerUpload}
          className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-8 flex flex-col items-center justify-center text-slate-400 hover:border-pink-500 dark:hover:border-pink-500 hover:text-pink-500 dark:hover:text-pink-400 hover:bg-pink-50/30 dark:hover:bg-slate-800/50 transition-all cursor-pointer h-48 group bg-slate-50 dark:bg-slate-900/50"
        >
          <div className="p-4 bg-white dark:bg-slate-800 rounded-full mb-4 group-hover:scale-110 transition-transform shadow-md ring-4 ring-slate-100 dark:ring-slate-800 group-hover:ring-pink-50 dark:group-hover:ring-pink-900/20">
            <Upload className="w-8 h-8 text-pink-500" />
          </div>
          <p className="font-bold text-base text-slate-700 dark:text-slate-200">
            Click or drop images here
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 text-center max-w-[240px] leading-relaxed font-medium">
            Upload your photos to start editing. <br/>
            <span className="opacity-75">Supports high-quality JPG, PNG, & WEBP</span>
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {images.map((img) => (
            <div key={img.id} className="relative group aspect-square rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
              <img 
                src={img.previewUrl} 
                alt="Upload preview" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button 
                  onClick={() => removeImage(img.id)}
                  className="p-1.5 bg-red-500/80 hover:bg-red-600 text-white rounded-full backdrop-blur-sm transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          <button 
            onClick={triggerUpload}
            className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl aspect-square text-slate-400 dark:text-slate-500 hover:text-pink-500 dark:hover:text-pink-400 hover:border-pink-500 dark:hover:border-pink-500 hover:bg-pink-50/30 dark:hover:bg-slate-800/50 transition-all bg-slate-50 dark:bg-slate-900/50"
          >
            <Plus className="w-6 h-6 mb-1" />
            <span className="text-xs font-bold">Add</span>
          </button>
        </div>
      )}

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        multiple 
        accept="image/*"
      />
    </div>
  );
};