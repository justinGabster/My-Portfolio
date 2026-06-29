import Link from "next/link";
import { logout } from "@/actions/auth";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#0a0a0c] text-[#f0f0f0] overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 pointer-events-none opacity-20" style={{
        backgroundImage: 'linear-gradient(#ff1a1a11 1px, transparent 1px), linear-gradient(90deg, #ff1a1a11 1px, transparent 1px)',
        backgroundSize: '50px 50px',
        zIndex: 0
      }}></div>

      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-[#1e1e1e] bg-[#111] relative z-10 flex flex-col">
        <div className="p-6 border-b border-[#1e1e1e]">
          <h2 className="font-[family-name:var(--font-display)] text-[#cc0000] tracking-[0.2em] uppercase text-sm font-bold">
            [ ADMIN_PANEL ]
          </h2>
          <p className="font-[family-name:var(--font-mono)] text-[10px] text-[#aaaaaa] mt-2">v1.0 / AUTHENTICATED</p>
        </div>
        
        <nav className="flex-1 p-4 flex flex-col gap-2">
          <Link href="/admin" className="p-3 font-[family-name:var(--font-mono)] text-sm text-[#aaaaaa] hover:text-[#f0f0f0] hover:bg-[#1e1e1e] transition-colors uppercase tracking-widest border border-transparent hover:border-[#444]">
            Dashboard
          </Link>
        </nav>

        <div className="p-4 border-t border-[#1e1e1e]">
          <form action={logout}>
            <button type="submit" className="w-full p-3 font-[family-name:var(--font-mono)] text-sm text-[#ff1a1a] border border-[#ff1a1a]/30 bg-[#ff1a1a]/10 hover:bg-[#ff1a1a] hover:text-[#050505] transition-colors uppercase tracking-widest">
              [ LOGOUT ]
            </button>
          </form>
          <div className="mt-4 text-center">
            <Link href="/" className="font-[family-name:var(--font-mono)] text-[10px] text-[#aaaaaa] hover:text-[#cc0000] uppercase tracking-widest underline">
              Return to Site
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-12 relative z-10 overflow-y-auto max-h-screen">
        {children}
      </main>
    </div>
  );
}
