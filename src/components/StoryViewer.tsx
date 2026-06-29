"use client";

import { useState } from "react";

const images = [
  "/images/story/portfolio-pics/IMG_3881.JPG",
  "/images/story/portfolio-pics/IMG_4533.JPG",
  "/images/story/portfolio-pics/IMG_4956.JPG",
  "/images/story/portfolio-pics/IMG_5292.JPG",
  "/images/story/portfolio-pics/IMG_5385.JPG",
];

export default function StoryViewer() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleCardClick = (idx: number) => {
    // If clicking the front card, cycle to the next one
    if (idx === currentIndex) {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    } else {
      // If clicking a card behind, bring it to the front
      setCurrentIndex(idx);
    }
  };

  const getCardStyle = (idx: number) => {
    const diff = (idx - currentIndex + images.length) % images.length;
    
    // We only display the first 4 cards visually, the rest are hidden behind
    const visualDiff = Math.min(diff, 4);
    
    // Fan out to the LEFT and UP to look like a deck spreading out
    const translateX = visualDiff * -35; 
    const translateY = visualDiff * -15;
    const scale = 1 - (visualDiff * 0.1); // 1, 0.9, 0.8, 0.7...
    const opacity = visualDiff === 4 ? 0 : 1 - (visualDiff * 0.15); 
    const zIndex = 50 - visualDiff;

    return {
      transform: `translate(${translateX}px, ${translateY}px) scale(${scale})`,
      zIndex,
      opacity,
      // If it's the 4th invisible card, remove pointer events
      pointerEvents: (visualDiff === 4 ? "none" : "auto") as any,
    };
  };

  return (
    <div className="relative w-[220px] md:w-[260px] shrink-0 aspect-[9/16] perspective-1000 mr-4 md:mr-0 mt-8 md:mt-0">
      <div className="relative w-full h-full preserve-3d">
        {images.map((src, idx) => {
          const isFront = idx === currentIndex;
          return (
            <div
              key={src}
              onClick={() => handleCardClick(idx)}
              className="absolute inset-0 w-full h-full bg-[#050505] rounded-xl overflow-hidden shadow-[0_0_25px_rgba(204,0,0,0.3)] cursor-pointer transition-all duration-500 ease-out border border-[#cc0000]/60 hover:border-[#ff1a1a]"
              style={{
                ...getCardStyle(idx),
                boxShadow: isFront ? '0 0 30px rgba(204,0,0,0.6)' : '0 0 10px rgba(0,0,0,0.8)'
              }}
            >
              <img 
                src={src} 
                alt={`Story ${idx + 1}`}
                className="w-full h-full object-cover select-none"
                draggable={false}
              />
              {/* Dark overlay for cards in the back */}
              <div 
                className={`absolute inset-0 bg-black transition-opacity duration-500 pointer-events-none ${isFront ? 'opacity-0' : 'opacity-40'}`}
              ></div>
              
              {/* Red tech grid overlay */}
              <div className="absolute inset-0 bg-[#cc0000] mix-blend-overlay opacity-10 pointer-events-none z-10"></div>
              
              {isFront && (
                <>
                  <div className="absolute bottom-4 right-4 z-20 font-[family-name:var(--font-mono)] text-[8px] text-[#ff1a1a] tracking-widest uppercase bg-black/80 px-2 py-1 rounded backdrop-blur-sm border border-[#ff1a1a]/30">
                    TAP_TO_CYCLE // {idx + 1}:{images.length}
                  </div>
                  <div className="absolute bottom-4 left-4 z-20 flex gap-1">
                    <div className="w-1 h-1 bg-[#ff1a1a] rounded-full animate-pulse"></div>
                    <div className="w-1 h-1 bg-[#ff1a1a]/50 rounded-full animate-pulse delay-75"></div>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
