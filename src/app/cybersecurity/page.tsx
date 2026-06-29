import ProjectCard from "@/components/ProjectCard";
import { supabase } from '@/lib/supabase';

export const revalidate = 0;

export default async function CybersecurityPage() {
  const { data: projects } = await supabase.from('projects').select('*').eq('domain', 'cybersecurity').order('created_at', { ascending: false });

  return (
    <main className="min-h-screen pt-[100px] px-8 md:px-16 lg:px-24 pb-24 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse 80% 80% at 50% 30%, rgba(10,10,12,0.9) 0%, transparent 100%)',
        zIndex: 0
      }}></div>
      <div className="max-w-7xl mx-auto relative z-10">
        <h1 className="font-[family-name:var(--font-display)] text-3xl md:text-5xl text-[#f0f0f0] mb-4 uppercase border-b border-[#1e1e1e] pb-6">
          <span className="text-[#cc0000] mr-4">/</span>Cybersecurity
        </h1>
        <p className="font-[family-name:var(--font-mono)] text-[#aaaaaa] mb-12 tracking-widest text-sm uppercase">
          Pentesting reports, CTF writeups, and TryHackMe badges.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {projects?.map(p => (
            <ProjectCard 
              key={p.id}
              title={p.title}
              category={p.category}
              description={p.description}
              imageUrl={p.image_url}
              links={p.links || []}
            />
          ))}
          {(!projects || projects.length === 0) && (
            <p className="text-[#aaaaaa] font-[family-name:var(--font-mono)] text-sm">NO PROJECTS FOUND IN THIS DOMAIN.</p>
          )}
        </div>
      </div>
    </main>
  );
}
