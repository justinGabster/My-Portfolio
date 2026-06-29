"use client";

import { useActionState } from 'react';
import { login } from '@/actions/auth';

const initialState = {
  error: '',
};

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(login, initialState);

  return (
    <main className="min-h-screen flex items-center justify-center p-8 relative overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(circle at 50% 50%, rgba(10,10,12,0.95) 0%, #0a0a0c 100%)',
        zIndex: 0
      }}></div>

      <div className="w-full max-w-md bg-[#111] border border-[#1e1e1e] p-8 md:p-12 relative z-10">
        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#cc0000]"></div>
        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#cc0000]"></div>
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#cc0000]"></div>
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#cc0000]"></div>

        <h1 className="font-[family-name:var(--font-display)] text-2xl text-[#f0f0f0] mb-2 uppercase text-center">
          Terminal Access
        </h1>
        <p className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-xs text-center mb-8 uppercase tracking-widest">
          Authentication Required
        </p>

        <form action={formAction} className="flex flex-col gap-6">
          <div>
            <label className="font-[family-name:var(--font-mono)] text-[#cc0000] text-xs uppercase tracking-widest block mb-2">Username</label>
            <input 
              type="text" 
              name="username" 
              required
              className="w-full bg-[#050505] border border-[#1e1e1e] text-[#f0f0f0] font-[family-name:var(--font-mono)] p-3 focus:outline-none focus:border-[#cc0000] transition-colors"
            />
          </div>

          <div>
            <label className="font-[family-name:var(--font-mono)] text-[#cc0000] text-xs uppercase tracking-widest block mb-2">Password</label>
            <input 
              type="password" 
              name="password" 
              required
              className="w-full bg-[#050505] border border-[#1e1e1e] text-[#f0f0f0] font-[family-name:var(--font-mono)] p-3 focus:outline-none focus:border-[#cc0000] transition-colors"
            />
          </div>

          {state?.error && (
            <div className="text-[#ff1a1a] font-[family-name:var(--font-mono)] text-xs text-center border border-[#ff1a1a]/30 bg-[#ff1a1a]/10 p-2">
              [ ERROR: {state.error} ]
            </div>
          )}

          <button 
            type="submit" 
            disabled={isPending}
            className="w-full mt-4 bg-[#cc0000] text-[#050505] font-[family-name:var(--font-display)] text-xs tracking-[0.2em] px-6 py-4 uppercase hover:bg-[#ff1a1a] hover:shadow-[0_0_20px_rgba(204,0,0,0.6)] font-bold transition-all duration-300 disabled:opacity-50"
          >
            {isPending ? 'Authenticating...' : '[ LOGIN ]'}
          </button>
        </form>
      </div>
    </main>
  );
}
