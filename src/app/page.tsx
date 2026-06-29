import MilestoneFeed from '@/components/MilestoneFeed';
import Link from 'next/link';
import StoryViewer from '@/components/StoryViewer';
import OrgMarquee from '@/components/OrgMarquee';

export default function Home() {
  return (
    <main className="min-h-screen pt-[60px]">
      {/* Hero Section */}
      <section className="relative min-h-[60vh] max-w-7xl mx-auto flex flex-col justify-center items-start px-8 md:px-16 lg:px-24 py-12 overflow-hidden">
        {/* Background Grid & Vignette */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'radial-gradient(circle at 50% 50%, transparent 20%, #0a0a0c 100%), radial-gradient(ellipse 60% 80% at 20% 50%, rgba(10,10,12,0.85) 0%, transparent 100%)',
          zIndex: 0
        }}></div>
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{
          backgroundImage: 'linear-gradient(#ff1a1a11 1px, transparent 1px), linear-gradient(90deg, #ff1a1a11 1px, transparent 1px)',
          backgroundSize: '50px 50px',
          zIndex: -1
        }}></div>

        <div className="w-full flex flex-col md:flex-row gap-12 items-center justify-between relative z-10">
          <div className="relative z-10 max-w-2xl flex-1">
            <div className="font-[family-name:var(--font-mono)] text-xs text-[#cc0000] tracking-[0.3em] uppercase mb-6 animate-[fadeUp_0.6s_0.2s_forwards]">
              // Information Technology Specialist
            </div>
            <h1 className="font-[family-name:var(--font-display)] text-4xl md:text-6xl font-black leading-[1.1] text-[#f0f0f0] mb-4 uppercase">
              <span>JUSTIN GABRIEL</span><br />
              <span>D. <span className="text-[#cc0000] drop-shadow-[0_0_15px_rgba(204,0,0,0.4)]">A JOSE</span></span>
            </h1>
            <div className="font-[family-name:var(--font-mono)] text-sm md:text-base font-bold text-[#aaaaaa] mb-8">
              <span>POLYTECHNIC UNIVERSITY OF THE PHILIPPINES</span>
            </div>
            <p className="font-[family-name:var(--font-body)] text-lg md:text-xl font-medium text-[#aaaaaa] leading-relaxed max-w-2xl text-justify mb-8">
              Welcome to my domain. I specialize in crafting robust digital infrastructures, securing sensitive systems, and exploring the frontiers of decentralized tech and AI. This terminal documents my operational milestones and ongoing projects.
            </p>
            
            <OrgMarquee />
          </div>
          
          <div className="w-full md:w-auto flex justify-center md:justify-end relative z-10">
            <StoryViewer />
          </div>
        </div>

        {/* Subtabs Menu (Moved outside max-w-3xl for full width) */}
        <div className="relative z-10 mt-12 pt-8 w-full border-t border-[#1e1e1e]">
          <div className="font-[family-name:var(--font-mono)] text-[#444] text-[10px] uppercase tracking-widest mb-4">Select Operations Domain:</div>
          <div className="flex flex-wrap md:flex-nowrap justify-between w-full overflow-x-auto pb-4 scrollbar-hide">
            <HeroNavLink href="/cybersecurity">Cybersecurity</HeroNavLink>
            <HeroNavLink href="/cloud">Cloud</HeroNavLink>
            <HeroNavLink href="/blockchain">Blockchain</HeroNavLink>
            <HeroNavLink href="/networking">Networking</HeroNavLink>
            <HeroNavLink href="/ui-ux">UI/UX</HeroNavLink>
            <HeroNavLink href="/ai-ml">AI/ML</HeroNavLink>
          </div>
        </div>


      </section>

      {/* Divider */}
      <hr className="border-none h-[1px] bg-gradient-to-r from-transparent via-[#ff1a1a] to-transparent opacity-40 mx-8 md:mx-24 my-8" />

      {/* Milestones / Terminal Feed Section */}
      <section className="max-w-7xl mx-auto px-8 md:px-16 lg:px-24 pb-24">
        <MilestoneFeed />
      </section>
    </main>
  );
}

function HeroNavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link 
      href={href} 
      className="font-[family-name:var(--font-display)] text-[13px] md:text-base font-black tracking-[0.2em] uppercase text-[#aaaaaa] no-underline transition-all duration-200 relative pb-1 hover:text-[#ff1a1a] hover:drop-shadow-[0_0_8px_rgba(255,26,26,0.8)] group"
    >
      {children}
      <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#ff1a1a] transition-all duration-300 group-hover:w-full drop-shadow-[0_0_5px_rgba(255,26,26,0.8)]"></span>
    </Link>
  );
}
