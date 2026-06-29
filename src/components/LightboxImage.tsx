"use client";

import { useState } from 'react';

export default function LightboxImage({ src, alt, className }: { src: string, alt: string, className?: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <img 
        src={src} 
        alt={alt} 
        className={`${className} cursor-pointer`} 
        onClick={() => setIsOpen(true)}
      />

      {isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/95 p-4 md:p-12 cursor-zoom-out backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        >
          <div className="relative w-full h-full flex items-center justify-center">
            <button 
              className="absolute top-4 right-4 text-[#aaaaaa] text-2xl font-mono hover:text-[#ff1a1a] z-[60] bg-[#111] w-12 h-12 flex items-center justify-center border border-[#1e1e1e] transition-colors"
              onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}
            >
              [X]
            </button>
            <img 
              src={src} 
              alt={alt} 
              className="max-w-full max-h-full object-contain border border-[#1e1e1e] shadow-[0_0_50px_rgba(204,0,0,0.15)] cursor-default" 
              onClick={(e) => e.stopPropagation()} 
            />
          </div>
        </div>
      )}
    </>
  );
}
