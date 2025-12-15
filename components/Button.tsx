import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  isLoading = false, 
  icon,
  className = '',
  disabled,
  ...props 
}) => {
  // Base styles: removed default focus rings for cleaner 3D effect, added transition
  const baseStyles = "inline-flex items-center justify-center px-4 py-2 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-[0.98]";
  
  const variants = {
    // 3D Pink Button
    primary: "bg-pink-600 text-white border-b-4 border-pink-800 hover:bg-pink-500 active:border-b-0 active:translate-y-1 mb-1 active:mb-0",
    
    // 3D White/Slate Button
    secondary: "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 border-b-4 hover:bg-slate-50 dark:hover:bg-slate-700 active:border-b active:translate-y-[3px] mb-1 active:mb-0",
    
    // 3D Red Button
    danger: "bg-red-600 text-white border-b-4 border-red-800 hover:bg-red-500 active:border-b-0 active:translate-y-1 mb-1 active:mb-0",
    
    // Ghost (Flat)
    ghost: "bg-transparent hover:bg-pink-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-pink-600 dark:hover:text-pink-400"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
      ) : icon ? (
        <span className="mr-2">{icon}</span>
      ) : null}
      {children}
    </button>
  );
};