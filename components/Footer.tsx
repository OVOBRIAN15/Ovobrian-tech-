import React from 'react';
import { Mail, Phone, Heart } from 'lucide-react';

interface FooterProps {
    onOpenAbout: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAbout }) => {
  return (
    <footer className="mt-12 py-8 border-t border-slate-200 dark:border-slate-800 text-center">
      <div className="flex flex-col items-center gap-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Ovobrian Tech Studio</h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md">
          Built with advanced technology to bring your imagination to life.
        </p>
        
        <div className="flex flex-wrap justify-center gap-4 mt-2">
            <a 
                href="mailto:tumusiimeryanpro@gmail.com" 
                className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 hover:text-pink-600 dark:hover:text-pink-400 transition-colors font-medium"
            >
                <Mail className="w-4 h-4" />
                <span>tumusiimeryanpro@gmail.com</span>
            </a>
            <span className="text-slate-300 hidden sm:inline">•</span>
            <a 
                href="tel:+256704699385" 
                className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 hover:text-pink-600 dark:hover:text-pink-400 transition-colors font-medium"
            >
                <Phone className="w-4 h-4" />
                <span>+256 704 699 385</span>
            </a>
        </div>

        <button 
            onClick={onOpenAbout}
            className="text-xs font-bold text-pink-600 dark:text-pink-400 hover:underline mt-2 uppercase tracking-wide"
        >
            About the Developer
        </button>

        <div className="mt-6 text-xs text-slate-400 flex items-center gap-1 font-medium">
          <span>Developed by Tumusiime Ryan</span>
          <Heart className="w-3 h-3 text-red-500 fill-red-500" />
          <span>© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
};