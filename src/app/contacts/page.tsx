import type { ReactNode } from 'react';

type Contact = {
  label: string;
  value: string;
  href: string;
  external: boolean;
  icon: ReactNode;
};

const iconClass = 'w-6 h-6 shrink-0';

const contacts: Contact[] = [
  {
    label: 'Email',
    value: 'ajosejustingabriel@gmail.com',
    href: 'mailto:ajosejustingabriel@gmail.com',
    external: false,
    icon: (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="1" />
        <path d="M3 6l9 7 9-7" />
      </svg>
    ),
  },
  {
    label: 'Phone',
    value: '+63 932 529 8802',
    href: 'tel:+639325298802',
    external: false,
    icon: (
      <svg className={iconClass} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1z" />
      </svg>
    ),
  },
  {
    label: 'GitHub',
    value: 'justinGabster',
    href: 'https://github.com/justinGabster',
    external: true,
    icon: (
      <svg className={iconClass} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 00-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.5 9.5 0 015 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0012 2z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    value: 'justingabster',
    href: 'https://www.instagram.com/justingabster',
    external: true,
    icon: (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" />
      </svg>
    ),
  },
];

export default function ContactsPage() {
  return (
    <main className="min-h-screen pt-[120px] px-8 md:px-16 lg:px-24 max-w-7xl mx-auto pb-24">
      <div className="mb-12 animate-[fadeUp_0.6s_forwards]">
        <h1 className="font-[family-name:var(--font-display)] text-3xl md:text-5xl font-black text-[#f0f0f0] uppercase mb-4">
          <span className="text-[#cc0000] mr-4">/</span>Contacts
        </h1>
        <p className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-sm md:text-base tracking-widest uppercase">
          [ Open a channel ]
        </p>
      </div>

      <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl opacity-0 animate-[fadeUp_0.6s_0.2s_forwards]">
        {contacts.map((c) => (
          <li key={c.label}>
            <a
              href={c.href}
              {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="group flex items-center gap-5 bg-[#111]/90 border border-[#1e1e1e] p-5 backdrop-blur-sm transition-all duration-300 hover:border-[#cc0000] hover:shadow-[0_0_20px_rgba(204,0,0,0.25)]"
            >
              <span className="text-[#cc0000] group-hover:text-[#ff1a1a] transition-colors">{c.icon}</span>
              <span className="min-w-0">
                <span className="block font-[family-name:var(--font-mono)] text-[#444] text-[10px] uppercase tracking-widest mb-1">
                  {c.label}
                </span>
                <span className="block font-[family-name:var(--font-body)] text-[#f0f0f0] text-base md:text-lg font-medium truncate group-hover:text-white">
                  {c.value}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
