import React from 'react';

interface ProjectCardProps {
  title: string;
  category: string;
  description: string;
  links: { label: string; url: string }[];
  imageUrl?: string;
}

export default function ProjectCard({ title, category, description, links, imageUrl }: ProjectCardProps) {
  return (
    <div className="bg-[#111] border border-[#1e1e1e] p-8 hover:border-[#cc0000] transition-all duration-300 group relative">
      {/* Corner accent */}
      <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-transparent group-hover:border-[#ff1a1a] transition-colors duration-300"></div>
      
      {imageUrl && (
        <div className="w-full h-48 mb-6 overflow-hidden border border-[#1e1e1e] relative">
          <img src={imageUrl} alt={title} className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500" />
          <div className="absolute inset-0 bg-[#cc0000] mix-blend-overlay opacity-20 group-hover:opacity-0 transition-opacity duration-500"></div>
        </div>
      )}

      <div className="font-[family-name:var(--font-mono)] text-[#ff1a1a] text-xs tracking-widest mb-2 uppercase">
        {category}
      </div>
      <h3 className="font-[family-name:var(--font-display)] text-xl text-[#f0f0f0] mb-4 uppercase group-hover:text-[#cc0000] transition-colors duration-300">
        {title}
      </h3>
      <p className="text-[#aaaaaa] text-sm leading-relaxed mb-8 text-justify">
        {description}
      </p>
      
      <div className="flex gap-4 flex-wrap">
        {links.map((link, idx) => (
          <a 
            key={idx} 
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-[family-name:var(--font-display)] text-[10px] tracking-widest text-[#aaaaaa] border border-[#1e1e1e] px-4 py-2 uppercase transition-all duration-300 hover:bg-[#cc0000] hover:border-[#cc0000] hover:text-[#050505] hover:shadow-[0_0_15px_rgba(204,0,0,0.6)] font-bold"
          >
            {link.label}
          </a>
        ))}
      </div>
    </div>
  );
}
