import AdminClient from '@/components/AdminClient';
import { getMilestones, getProjects, getOrganizations, getStories } from '@/actions/admin';

export default async function AdminDashboard() {
  const milestones = await getMilestones();
  const projects = await getProjects();
  const organizations = await getOrganizations();
  const stories = await getStories();

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[#f0f0f0] mb-2 uppercase border-b border-[#1e1e1e] pb-4">
        <span className="text-[#cc0000] mr-4">/</span>System Overview
      </h1>
      <p className="font-[family-name:var(--font-mono)] text-[#aaaaaa] mb-12 tracking-widest text-sm uppercase mt-4">
        Welcome to the central command center.
      </p>

      <AdminClient 
        milestones={milestones || []} 
        projects={projects || []} 
        organizations={organizations || []}
        stories={stories || []}
      />
    </div>
  );
}
