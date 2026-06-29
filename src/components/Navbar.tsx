"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  if (pathname.startsWith('/admin') || pathname.startsWith('/login')) {
    return null;
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#050505]/95 border-b border-[#cc0000] backdrop-blur-md h-[60px] flex items-center justify-between px-8 md:px-16 lg:px-24">
      <div className="font-[family-name:var(--font-display)] text-xs font-bold text-[#cc0000] tracking-[0.2em] uppercase">
        <Link href="/">A JOSE<span className="text-[#f0f0f0]">.IT</span></Link>
      </div>

      {/* Hamburger */}
      <button 
        className="md:hidden flex flex-col gap-[5px] bg-transparent border-none p-1 cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={`block w-6 h-[2px] bg-[#f0f0f0] transition-transform ${isOpen ? 'rotate-45 translate-y-[7px]' : ''}`}></span>
        <span className={`block w-6 h-[2px] bg-[#f0f0f0] transition-opacity ${isOpen ? 'opacity-0' : ''}`}></span>
        <span className={`block w-6 h-[2px] bg-[#f0f0f0] transition-transform ${isOpen ? '-rotate-45 -translate-y-[7px]' : ''}`}></span>
      </button>

      {/* Nav Links */}
      <ul className={`md:flex gap-10 list-none ${isOpen ? 'flex flex-col absolute top-[60px] left-0 right-0 bg-[#050505]/98 border-b border-[#cc0000] p-6 gap-6' : 'hidden'}`}>
        <li><NavLink href="/">Home</NavLink></li>
        <li><NavLink href="/music">Music</NavLink></li>
        <li><NavLink href="/movies">Movies</NavLink></li>
        <li><NavLink href="/contacts">Contacts</NavLink></li>
        <li><NavLink href="/admin">Admin</NavLink></li>
      </ul>
    </nav>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link 
      href={href} 
      className="font-[family-name:var(--font-display)] text-[12px] md:text-sm font-bold tracking-[0.2em] uppercase text-[#aaaaaa] no-underline transition-all duration-200 relative pb-1 hover:text-[#ff1a1a] hover:drop-shadow-[0_0_8px_rgba(255,26,26,0.8)] group"
    >
      {children}
      <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#ff1a1a] transition-all duration-300 group-hover:w-full drop-shadow-[0_0_5px_rgba(255,26,26,0.8)]"></span>
    </Link>
  );
}
