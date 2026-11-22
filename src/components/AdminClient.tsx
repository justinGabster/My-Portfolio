"use client";

import { useState, useRef, useEffect } from 'react';
import ImageUploader from '@/components/ImageUploader';
import { 
  addMilestone, updateMilestone, deleteMilestone,
  addProject, updateProject, deleteProject
} from '@/actions/admin';

function formatDateForInput(dateStr: string) {
  if (!dateStr) return '';

  // Already YYYY-MM-DD (how <input type="date"> saves it), possibly with a time part.
  const iso = dateStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) return `${iso[1]}-${iso[2].padStart(2, '0')}-${iso[3].padStart(2, '0')}`;

  // Older formats like DD-MM-YYYY, DD/MM/YY or YYYY.MM.DD.
  const parts = dateStr.replace(/[,/.]/g, '-').split('-');
  if (parts.length === 3) {
    const [p1, p2, p3] = parts;
    if (p1.length === 4) {
      return `${p1}-${p2.padStart(2, '0')}-${p3.padStart(2, '0')}`;
    }
    // Year is last: expand a 2-digit year (only here, never the day).
    const year = p3.length === 2 ? '20' + p3 : p3;
    if (year.length === 4) {
      return `${year}-${p2.padStart(2, '0')}-${p1.padStart(2, '0')}`;
    }
  }

  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  return '';
}

export default function AdminClient({ milestones, projects, organizations, stories }: { milestones: any[], projects: any[], organizations: any[], stories: any[] }) {
  const [activeTab, setActiveTab] = useState<'milestones' | 'projects' | 'organizations' | 'stories'>('milestones');
  const [editingMilestone, setEditingMilestone] = useState<any | null>(null);
  const [editingProject, setEditingProject] = useState<any | null>(null);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  // Bumping this remounts the forms, clearing inputs and image previews and
  // re-applying defaultValue (e.g. the date) when switching into edit mode.
  const [formKey, setFormKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (notice?.type !== 'success') return;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  // Submits via onSubmit (not the form action prop) so React doesn't auto-reset
  // the inputs when a save fails; the user keeps what they typed.
  const submitWith = (save: (formData: FormData) => Promise<void>, successText: string) =>
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (submitting) return;
      const formData = new FormData(e.currentTarget);
      setSubmitting(true);
      setNotice(null);
      try {
        await save(formData);
        resetForm();
        setNotice({ type: 'success', text: successText });
      } catch (err) {
        setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Something went wrong. Please try again.' });
      } finally {
        setSubmitting(false);
      }
    };

  const moveImage = (index: number, dir: number) => {
    const newImages = [...existingImages];
    const temp = newImages[index];
    newImages[index] = newImages[index + dir];
    newImages[index + dir] = temp;
    setExistingImages(newImages);
  };

  const removeImage = (index: number) => {
    const newImages = [...existingImages];
    newImages.splice(index, 1);
    setExistingImages(newImages);
  };

  const handleEditMilestone = (m: any) => {
    setEditingMilestone(m);
    setExistingImages(m.image_url ? m.image_url.split(',') : []);
    // Scroll to form smoothly
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleEditProject = (p: any) => {
    setEditingProject(p);
    setExistingImages(p.image_url ? p.image_url.split(',') : []);
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingMilestone(null);
    setEditingProject(null);
    setExistingImages([]);
    setFormKey(k => k + 1);
  };

  const submitLabel = (idle: string) => (submitting ? 'Saving...' : idle);

  // Same feedback as saves: disables the clicked button, shows "Deleting...",
  // then a success or error message.
  const deleteWith = (id: string, remove: () => Promise<void>, successText: string) =>
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (deletingId) return;
      setDeletingId(id);
      setNotice(null);
      try {
        await remove();
        // Deleting the record currently being edited would leave a stale edit form.
        if (editingMilestone?.id === id || editingProject?.id === id) resetForm();
        setNotice({ type: 'success', text: successText });
      } catch (err) {
        setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Something went wrong. Please try again.' });
      } finally {
        setDeletingId(null);
      }
    };

  return (
    <div>
      {notice && (
        <div
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`fixed top-6 right-6 z-50 max-w-md flex items-start gap-4 border px-5 py-4 font-[family-name:var(--font-mono)] text-xs tracking-widest uppercase shadow-lg ${notice.type === 'success' ? 'bg-[#050505] border-[#00cc66] text-[#00cc66]' : 'bg-[#050505] border-[#ff1a1a] text-[#ff1a1a]'}`}
        >
          <span className="normal-case tracking-normal text-sm">{notice.type === 'success' ? '✓ ' : '✗ '}{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} className="text-[#aaaaaa] hover:text-[#f0f0f0]">X</button>
        </div>
      )}
      {/* Tabs */}
      <div className="flex gap-4 mb-8 border-b border-[#1e1e1e] pb-4">
        <button 
          onClick={() => { setActiveTab('milestones'); resetForm(); }}
          className={`font-[family-name:var(--font-mono)] text-sm tracking-widest uppercase px-6 py-2 transition-colors ${activeTab === 'milestones' ? 'bg-[#cc0000] text-[#050505] font-bold' : 'text-[#aaaaaa] hover:text-[#f0f0f0]'}`}
        >
          [ Milestones ]
        </button>
        <button 
          onClick={() => { setActiveTab('projects'); resetForm(); }}
          className={`font-[family-name:var(--font-mono)] text-sm tracking-widest uppercase px-6 py-2 transition-colors ${activeTab === 'projects' ? 'bg-[#cc0000] text-[#050505] font-bold' : 'text-[#aaaaaa] hover:text-[#f0f0f0]'}`}
        >
          [ Projects ]
        </button>
        <button 
          onClick={() => { setActiveTab('organizations'); resetForm(); }}
          className={`font-[family-name:var(--font-mono)] text-sm tracking-widest uppercase px-6 py-2 transition-colors ${activeTab === 'organizations' ? 'bg-[#cc0000] text-[#050505] font-bold' : 'text-[#aaaaaa] hover:text-[#f0f0f0]'}`}
        >
          [ Organizations ]
        </button>
        <button 
          onClick={() => { setActiveTab('stories'); resetForm(); }}
          className={`font-[family-name:var(--font-mono)] text-sm tracking-widest uppercase px-6 py-2 transition-colors ${activeTab === 'stories' ? 'bg-[#cc0000] text-[#050505] font-bold' : 'text-[#aaaaaa] hover:text-[#f0f0f0]'}`}
        >
          [ Stories ]
        </button>
      </div>

      {activeTab === 'milestones' && (
        <>
          <div className="bg-[#111] border border-[#1e1e1e] p-6 mb-12">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-[family-name:var(--font-mono)] text-[#ff1a1a] text-sm tracking-widest uppercase">
                {editingMilestone ? '[ Edit Milestone ]' : '[ Add New Milestone ]'}
              </h2>
              {editingMilestone && (
                <button onClick={resetForm} className="text-[#aaaaaa] text-xs font-mono uppercase hover:text-[#f0f0f0] underline">
                  Cancel Edit
                </button>
              )}
            </div>
            
            <form key={`milestone-${editingMilestone?.id ?? 'new'}-${formKey}`} ref={formRef} onSubmit={submitWith(async (formData) => {
              if (editingMilestone) {
                formData.append('id', editingMilestone.id);
                formData.append('existing_images', existingImages.join(','));
                await updateMilestone(formData);
              } else {
                await addMilestone(formData);
              }
            }, editingMilestone ? 'Milestone updated successfully.' : 'Milestone added successfully.')} className="flex flex-col gap-4">
              <div>
                <label className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-xs uppercase tracking-widest block mb-2">Date / Timestamp</label>
                <input type="date" name="date" defaultValue={editingMilestone ? formatDateForInput(editingMilestone.date) : ''} required className="w-full bg-[#050505] border border-[#1e1e1e] text-[#f0f0f0] p-3 focus:outline-none focus:border-[#cc0000] [color-scheme:dark]" />
              </div>
              <div>
                <label className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-xs uppercase tracking-widest block mb-2">Title</label>
                <input type="text" name="title" defaultValue={editingMilestone?.title || ''} placeholder="e.g. COMPLETED AWS CERTIFICATION" required className="w-full bg-[#050505] border border-[#1e1e1e] text-[#f0f0f0] p-3 focus:outline-none focus:border-[#cc0000]" />
              </div>
              <div>
                <label className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-xs uppercase tracking-widest block mb-2">Description</label>
                <textarea name="description" defaultValue={editingMilestone?.description || ''} rows={4} placeholder="Description of the milestone..." required className="w-full bg-[#050505] border border-[#1e1e1e] text-[#f0f0f0] p-3 focus:outline-none focus:border-[#cc0000]"></textarea>
              </div>
              <div>
                {editingMilestone && (
                  <div className="mb-4">
                    <label className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-xs uppercase tracking-widest block mb-2">Existing Images</label>
                    {existingImages.length > 0 ? (
                      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                        {existingImages.map((url, idx) => (
                          <div key={idx} className="relative shrink-0 w-32 h-32 border border-[#1e1e1e] group overflow-hidden">
                            <img src={url} alt="existing" className="w-full h-full object-cover" />
                            <div className="absolute top-0 right-0 left-0 bg-[#050505]/90 p-1 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="flex gap-1">
                                <button type="button" onClick={() => moveImage(idx, -1)} disabled={idx === 0} className="text-[#aaaaaa] hover:text-[#f0f0f0] disabled:opacity-30 px-2 border border-[#1e1e1e]">&lt;</button>
                                <button type="button" onClick={() => moveImage(idx, 1)} disabled={idx === existingImages.length - 1} className="text-[#aaaaaa] hover:text-[#f0f0f0] disabled:opacity-30 px-2 border border-[#1e1e1e]">&gt;</button>
                              </div>
                              <button type="button" onClick={() => removeImage(idx)} className="text-[#ff1a1a] hover:text-[#cc0000] px-2 font-bold font-mono">X</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[#444] text-xs font-mono">No existing images.</p>
                    )}
                  </div>
                )}
                
                <label className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-xs uppercase tracking-widest block mb-2">{editingMilestone ? 'Upload Additional Images' : 'Milestone Image (Optional)'}</label>
                {editingMilestone && <p className="text-[#444] text-xs mb-2">Note: Uploading new images will ADD them to the list above.</p>}
                <ImageUploader name="image_file" />
              </div>
              <button type="submit" disabled={submitting} className="self-start mt-2 bg-[#cc0000] text-[#050505] font-[family-name:var(--font-display)] text-xs tracking-widest px-6 py-3 uppercase hover:bg-[#ff1a1a] font-bold transition-all disabled:opacity-50 disabled:cursor-wait">
                {submitLabel(editingMilestone ? 'Update Record' : '+ Insert Record')}
              </button>
            </form>
          </div>

          <h2 className="font-[family-name:var(--font-mono)] text-[#ff1a1a] text-sm tracking-widest mb-6 uppercase">
            [ Existing Milestones ]
          </h2>
          
          <div className="flex flex-col gap-4">
            {milestones?.map((m: any) => (
              <div key={m.id} className="bg-[#111] border border-[#1e1e1e] p-4 flex flex-col md:flex-row justify-between gap-4 group hover:border-[#cc0000] transition-colors">
                <div>
                  <div className="font-[family-name:var(--font-mono)] text-[#cc0000] text-xs mb-1">{m.date}</div>
                  <div className="font-[family-name:var(--font-display)] text-sm text-[#f0f0f0] uppercase mb-2">{m.title}</div>
                  <p className="text-[#aaaaaa] text-sm text-justify mb-2">{m.description}</p>
                </div>
                <div className="md:self-center flex gap-2">
                  <button onClick={() => handleEditMilestone(m)} className="border border-[#1e1e1e] text-[#aaaaaa] px-4 py-2 font-[family-name:var(--font-mono)] text-xs tracking-widest uppercase hover:border-[#cc0000] hover:text-[#f0f0f0] transition-colors whitespace-nowrap">
                    [ EDIT ]
                  </button>
                  <form onSubmit={deleteWith(m.id, () => deleteMilestone(m.id), 'Milestone deleted successfully.')}>
                    <button type="submit" disabled={deletingId !== null} className="border border-[#ff1a1a]/30 text-[#ff1a1a] px-4 py-2 font-[family-name:var(--font-mono)] text-xs tracking-widest uppercase hover:bg-[#ff1a1a] hover:text-[#050505] transition-colors whitespace-nowrap disabled:opacity-50 disabled:cursor-wait">
                      {deletingId === m.id ? '[ DELETING... ]' : '[ DELETE ]'}
                    </button>
                  </form>
                </div>
              </div>
            ))}
            {(!milestones || milestones.length === 0) && (
              <p className="text-[#aaaaaa] font-[family-name:var(--font-mono)] text-sm">NO RECORDS FOUND.</p>
            )}
          </div>
        </>
      )}

      {activeTab === 'projects' && (
        <>
          <div className="bg-[#111] border border-[#1e1e1e] p-6 mb-12">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-[family-name:var(--font-mono)] text-[#ff1a1a] text-sm tracking-widest uppercase">
                {editingProject ? '[ Edit Project ]' : '[ Add New Project ]'}
              </h2>
              {editingProject && (
                <button onClick={resetForm} className="text-[#aaaaaa] text-xs font-mono uppercase hover:text-[#f0f0f0] underline">
                  Cancel Edit
                </button>
              )}
            </div>

            <form key={`project-${editingProject?.id ?? 'new'}-${formKey}`} ref={formRef} onSubmit={submitWith(async (formData) => {
              if (editingProject) {
                formData.append('id', editingProject.id);
                formData.append('existing_images', existingImages.join(','));
                await updateProject(formData);
              } else {
                await addProject(formData);
              }
            }, editingProject ? 'Project updated successfully.' : 'Project added successfully.')} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-xs uppercase tracking-widest block mb-2">Domain (Tab)</label>
                  <select name="domain" defaultValue={editingProject?.domain || 'cybersecurity'} required className="w-full bg-[#050505] border border-[#1e1e1e] text-[#f0f0f0] p-3 focus:outline-none focus:border-[#cc0000]">
                    <option value="cybersecurity">Cybersecurity</option>
                    <option value="cloud">Cloud Architecture</option>
                    <option value="blockchain">Blockchain</option>
                    <option value="networking">Networking</option>
                    <option value="ui-ux">UI/UX Design</option>
                    <option value="ai-ml">AI & Machine Learning</option>
                  </select>
                </div>
                <div>
                  <label className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-xs uppercase tracking-widest block mb-2">Category (Sub-label)</label>
                  <input type="text" name="category" defaultValue={editingProject?.category || ''} placeholder="e.g. Vulnerability Assessment" required className="w-full bg-[#050505] border border-[#1e1e1e] text-[#f0f0f0] p-3 focus:outline-none focus:border-[#cc0000]" />
                </div>
              </div>
              <div>
                <label className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-xs uppercase tracking-widest block mb-2">Date / Timestamp</label>
                <input type="date" name="date" defaultValue={editingProject ? formatDateForInput(editingProject.date) : ''} required className="w-full bg-[#050505] border border-[#1e1e1e] text-[#f0f0f0] p-3 focus:outline-none focus:border-[#cc0000] [color-scheme:dark]" />
              </div>
              <div>
                <label className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-xs uppercase tracking-widest block mb-2">Project Title</label>
                <input type="text" name="title" defaultValue={editingProject?.title || ''} placeholder="e.g. Local Network Pentest" required className="w-full bg-[#050505] border border-[#1e1e1e] text-[#f0f0f0] p-3 focus:outline-none focus:border-[#cc0000]" />
              </div>
              <div>
                {editingProject && (
                  <div className="mb-4">
                    <label className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-xs uppercase tracking-widest block mb-2">Existing Images</label>
                    {existingImages.length > 0 ? (
                      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                        {existingImages.map((url, idx) => (
                          <div key={idx} className="relative shrink-0 w-32 h-32 border border-[#1e1e1e] group overflow-hidden">
                            <img src={url} alt="existing" className="w-full h-full object-cover" />
                            <div className="absolute top-0 right-0 left-0 bg-[#050505]/90 p-1 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="flex gap-1">
                                <button type="button" onClick={() => moveImage(idx, -1)} disabled={idx === 0} className="text-[#aaaaaa] hover:text-[#f0f0f0] disabled:opacity-30 px-2 border border-[#1e1e1e]">&lt;</button>
                                <button type="button" onClick={() => moveImage(idx, 1)} disabled={idx === existingImages.length - 1} className="text-[#aaaaaa] hover:text-[#f0f0f0] disabled:opacity-30 px-2 border border-[#1e1e1e]">&gt;</button>
                              </div>
                              <button type="button" onClick={() => removeImage(idx)} className="text-[#ff1a1a] hover:text-[#cc0000] px-2 font-bold font-mono">X</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[#444] text-xs font-mono">No existing images.</p>
                    )}
                  </div>
                )}

                <label className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-xs uppercase tracking-widest block mb-2">{editingProject ? 'Upload Additional Images' : 'Project Image (Optional)'}</label>
                {editingProject && <p className="text-[#444] text-xs mb-2">Note: Uploading new images will ADD them to the list above.</p>}
                <ImageUploader name="image_file" />
              </div>
              <div>
                <label className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-xs uppercase tracking-widest block mb-2">Description / Caption</label>
                <textarea name="description" defaultValue={editingProject?.description || ''} rows={4} placeholder="Project description..." required className="w-full bg-[#050505] border border-[#1e1e1e] text-[#f0f0f0] p-3 focus:outline-none focus:border-[#cc0000]"></textarea>
              </div>
              <div>
                <label className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-xs uppercase tracking-widest block mb-2">Project Link URL (Optional)</label>
                <input type="text" name="link_url" defaultValue={editingProject?.links?.[0]?.url || ''} placeholder="e.g. https://github.com/..." className="w-full bg-[#050505] border border-[#1e1e1e] text-[#f0f0f0] p-3 focus:outline-none focus:border-[#cc0000]" />
              </div>
              <button type="submit" disabled={submitting} className="self-start mt-2 bg-[#cc0000] text-[#050505] font-[family-name:var(--font-display)] text-xs tracking-widest px-6 py-3 uppercase hover:bg-[#ff1a1a] font-bold transition-all disabled:opacity-50 disabled:cursor-wait">
                {submitLabel(editingProject ? 'Update Record' : '+ Insert Record')}
              </button>
            </form>
          </div>

          <h2 className="font-[family-name:var(--font-mono)] text-[#ff1a1a] text-sm tracking-widest mb-6 uppercase">
            [ Existing Projects ]
          </h2>
          
          <div className="flex flex-col gap-4">
            {projects?.map((p: any) => (
              <div key={p.id} className="bg-[#111] border border-[#1e1e1e] p-4 flex flex-col md:flex-row justify-between gap-4 group hover:border-[#cc0000] transition-colors">
                <div>
                  <div className="flex gap-4 items-center mb-1">
                    <span className="font-[family-name:var(--font-mono)] text-[#cc0000] text-xs px-2 py-1 bg-[#cc0000]/10 border border-[#cc0000]/30 uppercase">{p.domain}</span>
                    <span className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-xs uppercase">{p.category}</span>
                  </div>
                  <div className="font-[family-name:var(--font-display)] text-sm text-[#f0f0f0] uppercase mb-2 mt-2">{p.title}</div>
                  <p className="text-[#aaaaaa] text-sm text-justify mb-2">{p.description}</p>
                </div>
                <div className="md:self-center flex gap-2">
                  <button onClick={() => handleEditProject(p)} className="border border-[#1e1e1e] text-[#aaaaaa] px-4 py-2 font-[family-name:var(--font-mono)] text-xs tracking-widest uppercase hover:border-[#cc0000] hover:text-[#f0f0f0] transition-colors whitespace-nowrap">
                    [ EDIT ]
                  </button>
                  <form onSubmit={deleteWith(p.id, () => deleteProject(p.id, p.domain), 'Project deleted successfully.')}>
                    <button type="submit" disabled={deletingId !== null} className="border border-[#ff1a1a]/30 text-[#ff1a1a] px-4 py-2 font-[family-name:var(--font-mono)] text-xs tracking-widest uppercase hover:bg-[#ff1a1a] hover:text-[#050505] transition-colors whitespace-nowrap disabled:opacity-50 disabled:cursor-wait">
                      {deletingId === p.id ? '[ DELETING... ]' : '[ DELETE ]'}
                    </button>
                  </form>
                </div>
              </div>
            ))}
            {(!projects || projects.length === 0) && (
              <p className="text-[#aaaaaa] font-[family-name:var(--font-mono)] text-sm">NO RECORDS FOUND.</p>
            )}
          </div>
        </>
      )}

      {activeTab === 'organizations' && (
        <>
          <div className="bg-[#111] border border-[#1e1e1e] p-6 mb-12">
            <h2 className="font-[family-name:var(--font-mono)] text-[#ff1a1a] text-sm tracking-widest uppercase mb-6">
              [ Add New Organization Logos ]
            </h2>
            <form key={`orgs-${formKey}`} onSubmit={submitWith(async (formData) => {
              const { addOrganizations } = await import('@/actions/admin');
              await addOrganizations(formData);
            }, 'Organization logos added successfully.')} className="flex flex-col gap-4">
              <div>
                <label className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-xs uppercase tracking-widest block mb-2">Upload Organization Logos</label>
                <ImageUploader name="image_file" />
              </div>
              <button type="submit" disabled={submitting} className="self-start mt-2 bg-[#cc0000] text-[#050505] font-[family-name:var(--font-display)] text-xs tracking-widest px-6 py-3 uppercase hover:bg-[#ff1a1a] font-bold transition-all disabled:opacity-50 disabled:cursor-wait">
                {submitLabel('+ Insert Logos')}
              </button>
            </form>
          </div>

          <h2 className="font-[family-name:var(--font-mono)] text-[#ff1a1a] text-sm tracking-widest mb-6 uppercase">
            [ Existing Organizations ]
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {organizations?.map((org: any) => (
              <div key={org.id} className="relative group border border-[#1e1e1e] bg-[#050505] aspect-square flex items-center justify-center p-4">
                <img src={org.image_url} alt="Organization Logo" className="max-w-full max-h-full object-contain grayscale group-hover:grayscale-0 transition-all duration-300" />
                <form onSubmit={deleteWith(org.id, async () => {
                  const { deleteOrganization } = await import('@/actions/admin');
                  await deleteOrganization(org.id);
                }, 'Organization logo deleted successfully.')}>
                  <button type="submit" disabled={deletingId !== null} className={`absolute top-2 right-2 bg-black/80 text-[#ff1a1a] font-mono text-xs px-2 py-1 border border-[#ff1a1a] group-hover:opacity-100 hover:bg-[#ff1a1a] hover:text-black transition-all disabled:cursor-wait ${deletingId === org.id ? 'opacity-100' : 'opacity-0'}`}>
                    {deletingId === org.id ? '...' : 'X'}
                  </button>
                </form>
              </div>
            ))}
            {(!organizations || organizations.length === 0) && (
              <p className="text-[#aaaaaa] font-[family-name:var(--font-mono)] text-sm col-span-full">NO RECORDS FOUND.</p>
            )}
          </div>
        </>
      )}

      {activeTab === 'stories' && (
        <>
          <div className="bg-[#111] border border-[#1e1e1e] p-6 mb-12">
            <h2 className="font-[family-name:var(--font-mono)] text-[#ff1a1a] text-sm tracking-widest uppercase mb-6">
              [ Add New Story Pictures ]
            </h2>
            <form key={`stories-${formKey}`} onSubmit={submitWith(async (formData) => {
              const { addStories } = await import('@/actions/admin');
              await addStories(formData);
            }, 'Story pictures added successfully.')} className="flex flex-col gap-4">
              <div>
                <label className="font-[family-name:var(--font-mono)] text-[#aaaaaa] text-xs uppercase tracking-widest block mb-2">Upload Story Pictures</label>
                <ImageUploader name="image_file" />
              </div>
              <button type="submit" disabled={submitting} className="self-start mt-2 bg-[#cc0000] text-[#050505] font-[family-name:var(--font-display)] text-xs tracking-widest px-6 py-3 uppercase hover:bg-[#ff1a1a] font-bold transition-all disabled:opacity-50 disabled:cursor-wait">
                {submitLabel('+ Insert Pictures')}
              </button>
            </form>
          </div>

          <h2 className="font-[family-name:var(--font-mono)] text-[#ff1a1a] text-sm tracking-widest mb-6 uppercase">
            [ Existing Stories ]
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {stories?.map((story: any) => (
              <div key={story.id} className="relative group border border-[#1e1e1e] bg-[#050505] aspect-[9/16] flex items-center justify-center overflow-hidden">
                <img src={story.image_url} alt="Story Picture" className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300" />
                <form onSubmit={deleteWith(story.id, async () => {
                  const { deleteStory } = await import('@/actions/admin');
                  await deleteStory(story.id);
                }, 'Story picture deleted successfully.')}>
                  <button type="submit" disabled={deletingId !== null} className={`absolute top-2 right-2 bg-black/80 text-[#ff1a1a] font-mono text-xs px-2 py-1 border border-[#ff1a1a] group-hover:opacity-100 hover:bg-[#ff1a1a] hover:text-black transition-all disabled:cursor-wait ${deletingId === story.id ? 'opacity-100' : 'opacity-0'}`}>
                    {deletingId === story.id ? '...' : 'X'}
                  </button>
                </form>
              </div>
            ))}
            {(!stories || stories.length === 0) && (
              <p className="text-[#aaaaaa] font-[family-name:var(--font-mono)] text-sm col-span-full">NO RECORDS FOUND.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
