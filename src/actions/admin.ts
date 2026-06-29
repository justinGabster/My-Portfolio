"use server";

import { supabase } from '@/lib/supabase';
import { revalidatePath } from 'next/cache';

async function uploadImage(file: File | null): Promise<string | null> {
  if (!file || file.size === 0) return null;
  
  const fileExt = file.name.split('.').pop() || 'jpg';
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
  
  const { error } = await supabase.storage
    .from('images')
    .upload(fileName, file);

  if (error) {
    throw new Error(`Storage upload failed: ${error.message}. (Did you set up the Storage RLS policy?)`);
  }

  const { data } = supabase.storage.from('images').getPublicUrl(fileName);
  return data.publicUrl;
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
  revalidatePath('/admin/milestones');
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
  revalidatePath('/admin/projects');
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

