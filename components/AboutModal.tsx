import React from 'react';
import { X, Mail, Phone, Globe, Code, Terminal, Monitor } from 'lucide-react';
import { Button } from './Button';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white dark:bg-slate-900 z-10">
           <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
             <div className="bg-pink-100 dark:bg-pink-900/30 p-1.5 rounded-lg">
                <Terminal className="w-6 h-6 text-pink-600 dark:text-pink-400" />
             </div>
             About the Developer
           </h2>
           <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
             <X className="w-5 h-5 text-slate-500" />
           </button>
        </div>

        <div className="p-6 space-y-8">
           {/* Intro */}
           <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
              <div className="w-24 h-24 bg-gradient-to-br from-pink-500 to-rose-600 rounded-full flex items-center justify-center shadow-lg shrink-0 border-4 border-white dark:border-slate-800">
                 <span className="text-3xl font-black text-white">TR</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Tumusiime Ryan</h3>
                <p className="text-pink-600 dark:text-pink-400 font-bold uppercase text-sm tracking-wide">Full Stack Developer & Software Engineer</p>
                <p className="mt-3 text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                   I am a passionate programmer dedicated to building robust applications and stunning websites. 
                   My mission is to solve complex problems through elegant code and intuitive design.
                </p>
              </div>
           </div>

           {/* What I do */}
           <div>
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-md inline-block">What I Do</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-pink-200 dark:hover:border-pink-900/30 transition-colors">
                    <Monitor className="w-6 h-6 text-blue-500 mb-2" />
                    <h5 className="font-bold text-slate-900 dark:text-white">Web Development</h5>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      Custom websites, responsive designs, and powerful web applications like this one.
                    </p>
                 </div>
                 <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-pink-200 dark:hover:border-pink-900/30 transition-colors">
                    <Code className="w-6 h-6 text-green-500 mb-2" />
                    <h5 className="font-bold text-slate-900 dark:text-white">Software Engineering</h5>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                       Backend systems, API integration, and algorithm optimization.
                    </p>
                 </div>
                 <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-pink-200 dark:hover:border-pink-900/30 transition-colors">
                    <Globe className="w-6 h-6 text-purple-500 mb-2" />
                    <h5 className="font-bold text-slate-900 dark:text-white">Digital Solutions</h5>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                       Helping businesses transform their ideas into digital reality.
                    </p>
                 </div>
                 <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-pink-200 dark:hover:border-pink-900/30 transition-colors">
                    <Terminal className="w-6 h-6 text-orange-500 mb-2" />
                    <h5 className="font-bold text-slate-900 dark:text-white">Consultation</h5>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                       Technical guidance and programming assistance for your projects.
                    </p>
                 </div>
              </div>
           </div>

           {/* Contact */}
           <div className="bg-pink-50 dark:bg-pink-900/10 rounded-xl p-6 border border-pink-100 dark:border-pink-800/30">
              <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Let's Work Together</h4>
              <p className="text-slate-600 dark:text-slate-300 mb-6 text-sm">
                 Need a developer for your next project? Whether it's a mobile app, a website, or a custom software solution, I'm here to help. I am available 24/7.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                 <a 
                   href="mailto:tumusiimeryanpro@gmail.com"
                   className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm hover:border-pink-500 hover:text-pink-600 transition-all group font-medium"
                 >
                    <Mail className="w-5 h-5 text-slate-400 group-hover:text-pink-500" />
                    <span className="text-slate-700 dark:text-slate-200">tumusiimeryanpro@gmail.com</span>
                 </a>
                 <a 
                   href="tel:+256704699385"
                   className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm hover:border-pink-500 hover:text-pink-600 transition-all group font-medium"
                 >
                    <Phone className="w-5 h-5 text-slate-400 group-hover:text-pink-500" />
                    <span className="text-slate-700 dark:text-slate-200">+256 704 699 385</span>
                 </a>
              </div>
           </div>
        </div>
        
        <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end">
           <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
};