"use client";

const orgLogos = [
  "/images/org-logos/logos/IMG_5489.JPG",
  "/images/org-logos/logos/IMG_5490.JPG",
  "/images/org-logos/logos/IMG_5491.JPG",
  "/images/org-logos/logos/IMG_5492.JPG",
  "/images/org-logos/logos/IMG_5493.JPG",
  "/images/org-logos/logos/IMG_5494.JPG",
];

export default function OrgMarquee() {
  return (
    <div className="w-full mt-6 pt-4 border-t border-[#1e1e1e] overflow-hidden">
      <div className="font-[family-name:var(--font-mono)] text-[#444] text-[8px] md:text-[10px] uppercase tracking-widest mb-3">
        Affiliated Organizations:
      </div>
      
      {/* Marquee Container with fade masks on edges */}
      <div 
        className="relative flex overflow-hidden group"
        style={{ maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)' }}
      >
        <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
          {/* First Set */}
          <div className="flex shrink-0 items-center gap-8 px-4">
            {orgLogos.map((logo, idx) => (
              <img 
                key={`set1-${idx}`} 
                src={logo} 
                alt={`Org Logo ${idx + 1}`} 
                className="h-10 md:h-12 w-auto object-contain shrink-0 opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-300" 
              />
            ))}
          </div>
          {/* Duplicated Set for Infinite Loop */}
          <div className="flex shrink-0 items-center gap-8 px-4">
            {orgLogos.map((logo, idx) => (
              <img 
                key={`set2-${idx}`} 
                src={logo} 
                alt={`Org Logo ${idx + 1}`} 
                className="h-10 md:h-12 w-auto object-contain shrink-0 opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-300" 
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
