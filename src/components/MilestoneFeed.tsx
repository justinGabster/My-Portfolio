import { supabase } from '@/lib/supabase';
import LightboxImage from '@/components/LightboxImage';

function formatCyberpunkDate(dateStr: string) {
  if (!dateStr) return '';
  // Replace commas with hyphens for parsing
  let cleanStr = dateStr.replace(/,/g, '-').replace(/\//g, '-').replace(/\./g, '-');
  
  const parts = cleanStr.split('-');
  if (parts.length === 3) {
    let [p1, p2, p3] = parts;
    
    if (p1.length === 4) {
      return `${p1}.${p2.padStart(2, '0')}.${p3.padStart(2, '0')}`;
    } else if (p3.length === 4) {
      return `${p3}.${p2.padStart(2, '0')}.${p1.padStart(2, '0')}`;
    }

    if (p3.length === 2) p3 = '20' + p3;
    if (p1.length === 2 && parseInt(p1) > 20) p1 = '20' + p1;
    
    if (p1.length === 4) {
      return `${p1}.${p2.padStart(2, '0')}.${p3.padStart(2, '0')}`;
    } else if (p3.length === 4) {
      return `${p3}.${p2.padStart(2, '0')}.${p1.padStart(2, '0')}`;
    }
  }

  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) {
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  }
  
  return dateStr.replace(/,/g, '.');
}

export default async function MilestoneFeed() {
  const { data: milestones } = await supabase.from('milestones').select('*');
  const { data: projects } = await supabase.from('projects').select('*');

  const feedItems = [
    ...(milestones || []).map(m => ({
      id: `m-${m.id}`,
      type: 'MILESTONE',
      date: m.date,
      title: m.title,
      description: m.description,
      image_url: m.image_url,
      links: [],
      timestamp: new Date(m.created_at).getTime()
    })),
    ...(projects || []).map(p => ({
      id: `p-${p.id}`,
      type: `PROJECT [${p.domain.toUpperCase()}]`,
      date: p.date || new Date(p.created_at).toISOString().split('T')[0],
      title: p.title,
      description: p.description,
      image_url: p.image_url,
      links: p.links || [],
      timestamp: new Date(p.created_at).getTime()
    }))
  ].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="w-full mt-12 bg-[#111] border border-[#1e1e1e] p-8 md:p-12 relative">
      {/* Decorative corner accents */}
      <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#cc0000]"></div>
      <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#cc0000]"></div>
      <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#cc0000]"></div>
      <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#cc0000]"></div>

      <h2 className="font-[family-name:var(--font-display)] text-xl text-[#cc0000] mb-8 tracking-widest uppercase border-b border-[#1e1e1e] pb-4">
        <span className="text-[#ff1a1a] mr-2">_</span>Recent Milestones
      </h2>

      <div className="flex flex-col gap-8">
        {feedItems.map((item) => (
          <div key={item.id} className="flex flex-col md:flex-row gap-6 group">
            <div className="md:w-40 flex-shrink-0 pt-1">
              <span className="font-[family-name:var(--font-mono)] text-[#ff1a1a] text-sm tracking-wider font-bold">
                {formatCyberpunkDate(item.date)}
              </span>
              <div className="text-[#444] text-[10px] mt-1 font-mono uppercase tracking-widest">{item.type}</div>
            </div>
            
            <div className="relative flex-1 min-w-0 pl-6 md:pl-10 border-l border-[#1e1e1e] group-hover:border-[#cc0000] transition-colors duration-300">
              {/* Timeline dot */}
              <div className="absolute left-[-5px] top-2 w-[9px] h-[9px] bg-[#050505] border border-[#ff1a1a] group-hover:bg-[#ff1a1a] transition-colors duration-300"></div>
              <div className="pb-10 relative">
                <div className="font-[family-name:var(--font-display)] text-[#f0f0f0] text-lg uppercase mb-3 tracking-wide">
                  {item.title}
                </div>
                
                {item.image_url && (
                  <div className="w-full mb-4 flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                    {item.image_url.split(',').map((url: string, idx: number) => {
                      const isMultiple = item.image_url.split(',').length > 1;
                      return (
                        <div key={idx} className={`shrink-0 border border-[#1e1e1e] overflow-hidden ${isMultiple ? 'w-72 h-48 sm:h-56' : 'w-full max-w-lg'}`}>
                          <LightboxImage 
                            src={url} 
                            alt={`${item.title} - Image ${idx + 1}`} 
                            className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity hover:scale-105 duration-300" 
                          />
                        </div>
                      );
                    })}
                  </div>
                )}

                <p className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-sm leading-relaxed text-justify mb-4">
                  {item.description}
                </p>

                {item.links && item.links.length > 0 && (
                  <div className="flex gap-4 flex-wrap">
                    {item.links.map((link: any, idx: number) => (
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
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
