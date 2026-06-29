"use server";

import { SignJWT } from 'jose';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback_secret_for_development');

export async function login(prevState: any, formData: FormData) {
  const username = formData.get('username');
  const password = formData.get('password');

  if (username === 'justinGabster' && password === 'Gabster#27') {
    const token = await new SignJWT({ user: 'admin' })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('24h')
      .sign(SECRET);

    const cookieStore = await cookies();
    cookieStore.set('admin_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/'
    });

    redirect('/admin');
  }

  return { error: 'Invalid credentials. Access denied.' };
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete('admin_session');
  redirect('/');
}
