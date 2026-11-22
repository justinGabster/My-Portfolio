"use server";

import { supabase } from '@/lib/supabase';
import { revalidatePath } from 'next/cache';

const UPLOAD_MAX_ATTEMPTS = 3;

// Network failures ("fetch failed") reach Supabase as a StorageUnknownError with no HTTP status.
// API errors (RLS, file size, bucket missing) always have a status and should not be retried.
function getNetworkErrorCode(error: unknown): string | null {
  const e = error as {
    name?: string;
    status?: number;
    statusCode?: string | number;
    originalError?: { status?: number; cause?: { code?: string } };
  };
  if (e.name !== 'StorageUnknownError') return null;
  if (e.status || e.statusCode || e.originalError?.status) return null;
  return e.originalError?.cause?.code || 'NETWORK_ERROR';
}

async function uploadImage(file: File | null): Promise<string | null> {
  if (!file || file.size === 0) return null;

  const fileExt = file.name.split('.').pop() || 'jpg';

  for (let attempt = 1; attempt <= UPLOAD_MAX_ATTEMPTS; attempt++) {
    // New name per attempt so a partially completed upload can't cause a "file exists" conflict.
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const { error } = await supabase.storage.from('images').upload(fileName, file);

    if (!error) {
      const { data } = supabase.storage.from('images').getPublicUrl(fileName);
      return data.publicUrl;
    }

    const networkCode = getNetworkErrorCode(error);
    if (!networkCode) {
      throw new Error(`Storage upload failed: ${error.message}. (Check the "images" bucket and its Storage RLS policy.)`);
    }

    if (attempt === UPLOAD_MAX_ATTEMPTS) {
      throw new Error(
        `Storage upload failed after ${UPLOAD_MAX_ATTEMPTS} attempts: network error (${networkCode}). ` +
        `The connection to Supabase was dropped. Check your internet connection or VPN and try again.`
      );
    }

    console.warn(`Upload of "${file.name}" failed (${networkCode}), retrying (${attempt}/${UPLOAD_MAX_ATTEMPTS - 1})...`);
    await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
  }

  return null;
}

// -- Milestones --

export async function getMilestones() {
  const { data, error } = await supabase.from('milestones').select('*').order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function addMilestone(formData: FormData) {
  const date = formData.get('date') as string;
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const imageFiles = formData.getAll('image_file') as File[];

  const validFiles = imageFiles.filter(f => f && f.size > 0);
  const imageUrls = await Promise.all(validFiles.map(f => uploadImage(f)));
  const combinedImageUrls = imageUrls.filter(Boolean).join(',') || null;

  const { error } = await supabase.from('milestones').insert([{ 
    date, 
    title, 
    description,
    image_url: combinedImageUrls
  }]);
  if (error) throw new Error(error.message);
  
  revalidatePath('/');
  revalidatePath('/admin');
}

export async function deleteMilestone(id: string) {
  const { error } = await supabase.from('milestones').delete().match({ id });
  if (error) throw new Error(error.message);
  
  revalidatePath('/');
  revalidatePath('/admin');
}

export async function updateMilestone(formData: FormData) {
  const id = formData.get('id') as string;
  const date = formData.get('date') as string;
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const imageFiles = formData.getAll('image_file') as File[];
  const existingImages = formData.get('existing_images') as string;

  let finalImageUrls = existingImages || null;
  const validFiles = imageFiles.filter(f => f && f.size > 0);
  
  if (validFiles.length > 0) {
    const imageUrls = await Promise.all(validFiles.map(f => uploadImage(f)));
    const newUrls = imageUrls.filter(Boolean).join(',');
    if (newUrls) {
      finalImageUrls = finalImageUrls ? `${finalImageUrls},${newUrls}` : newUrls;
    }
  }

  const { error } = await supabase.from('milestones').update({ 
    date, 
    title, 
    description,
    image_url: finalImageUrls
  }).eq('id', id);
  if (error) throw new Error(error.message);
  
  revalidatePath('/');
  revalidatePath('/admin');
}

// -- Projects --

export async function getProjects(domain?: string) {
  let query = supabase.from('projects').select('*').order('created_at', { ascending: false });
  if (domain) {
    query = query.eq('domain', domain);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}

export async function addProject(formData: FormData) {
  const domain = formData.get('domain') as string;
  const title = formData.get('title') as string;
  const date = formData.get('date') as string;
  const category = formData.get('category') as string;
  const description = formData.get('description') as string;
  const imageFiles = formData.getAll('image_file') as File[];
  const linkUrl = formData.get('link_url') as string;
  
  let links = [];
  if (linkUrl) {
    links.push({ label: "View Project", url: linkUrl });
  }

  const validFiles = imageFiles.filter(f => f && f.size > 0);
  const imageUrls = await Promise.all(validFiles.map(f => uploadImage(f)));
  const combinedImageUrls = imageUrls.filter(Boolean).join(',') || null;

  const { error } = await supabase.from('projects').insert([{ 
    domain, 
    title, 
    date,
    category, 
    description, 
    image_url: combinedImageUrls,
    links 
  }]);
  
  if (error) throw new Error(error.message);
  
  revalidatePath(`/${domain}`);
  revalidatePath('/admin');
}

export async function deleteProject(id: string, domain: string) {
  const { error } = await supabase.from('projects').delete().match({ id });
  if (error) throw new Error(error.message);
  
  revalidatePath(`/${domain}`);
  revalidatePath('/admin');
}

export async function updateProject(formData: FormData) {
  const id = formData.get('id') as string;
  const domain = formData.get('domain') as string;
  const title = formData.get('title') as string;
  const date = formData.get('date') as string;
  const category = formData.get('category') as string;
  const description = formData.get('description') as string;
  const linkUrl = formData.get('link_url') as string;
  const imageFiles = formData.getAll('image_file') as File[];
  const existingImages = formData.get('existing_images') as string;
  
  let links = [];
  if (linkUrl) {
    links.push({ label: "View Project", url: linkUrl });
  }

  let finalImageUrls = existingImages || null;
  const validFiles = imageFiles.filter(f => f && f.size > 0);
  
  if (validFiles.length > 0) {
    const imageUrls = await Promise.all(validFiles.map(f => uploadImage(f)));
    const newUrls = imageUrls.filter(Boolean).join(',');
    if (newUrls) {
      finalImageUrls = finalImageUrls ? `${finalImageUrls},${newUrls}` : newUrls;
    }
  }

  const { error } = await supabase.from('projects').update({ 
    domain, 
    title, 
    date,
    category, 
    description, 
    image_url: finalImageUrls,
    links 
  }).eq('id', id);
  
  if (error) throw new Error(error.message);
  
  revalidatePath(`/${domain}`);
  revalidatePath('/admin');
}

// -- Organizations --

export async function getOrganizations() {
  const { data, error } = await supabase.from('organizations').select('*').order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return data;
}

export async function addOrganizations(formData: FormData) {
  const imageFiles = formData.getAll('image_file') as File[];
  const validFiles = imageFiles.filter(f => f && f.size > 0);
  if (validFiles.length === 0) throw new Error("No images provided");

  const imageUrls = await Promise.all(validFiles.map(f => uploadImage(f)));
  const records = imageUrls.filter(Boolean).map(url => ({ image_url: url }));
  
  const { error } = await supabase.from('organizations').insert(records);
  if (error) throw new Error(error.message);
  
  revalidatePath('/');
  revalidatePath('/admin');
}

export async function deleteOrganization(id: string) {
  const { error } = await supabase.from('organizations').delete().match({ id });
  if (error) throw new Error(error.message);
  
  revalidatePath('/');
  revalidatePath('/admin');
}

// -- Stories --

export async function getStories() {
  const { data, error } = await supabase.from('stories').select('*').order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return data;
}

export async function addStories(formData: FormData) {
  const imageFiles = formData.getAll('image_file') as File[];
  const validFiles = imageFiles.filter(f => f && f.size > 0);
  if (validFiles.length === 0) throw new Error("No images provided");

  const imageUrls = await Promise.all(validFiles.map(f => uploadImage(f)));
  const records = imageUrls.filter(Boolean).map(url => ({ image_url: url }));
  
  const { error } = await supabase.from('stories').insert(records);
  if (error) throw new Error(error.message);
  
  revalidatePath('/');
  revalidatePath('/admin');
}

export async function deleteStory(id: string) {
  const { error } = await supabase.from('stories').delete().match({ id });
  if (error) throw new Error(error.message);
  
  revalidatePath('/');
  revalidatePath('/admin');
}

