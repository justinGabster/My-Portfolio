export default function MusicPage() {
  return (
    <main className="min-h-screen pt-[120px] px-8 md:px-16 lg:px-24 max-w-7xl mx-auto pb-24">
      <div className="mb-12 animate-[fadeUp_0.6s_forwards]">
        <h1 className="font-[family-name:var(--font-display)] text-3xl md:text-5xl font-black text-[#f0f0f0] uppercase mb-4">
          <span className="text-[#cc0000] mr-4">/</span>Audio Frequencies
        </h1>
        <p className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-sm md:text-base tracking-widest uppercase">
          [ Curated operational playlists and system tracks ]
        </p>
      </div>

      <div className="w-full mx-auto border border-[#1e1e1e] bg-[#050505] p-2 md:p-4 rounded-xl shadow-[0_0_30px_rgba(204,0,0,0.05)] animate-[fadeUp_0.6s_0.2s_forwards] opacity-0 hover:border-[#cc0000]/50 transition-colors duration-500">
        {/* Spotify Embed */}
        <iframe 
          style={{ borderRadius: '12px' }} 
          src="https://open.spotify.com/embed/playlist/2gW3ecCjVOekgaWFhMz2ci?utm_source=generator&theme=0" 
          width="100%" 
          height="600" 
          frameBorder="0" 
          allowFullScreen 
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" 
          loading="lazy"
          className="bg-transparent"
        ></iframe>
      </div>
    </main>
  );
}
