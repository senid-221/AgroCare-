import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth-server';
import { ResearchCenter } from '@/components/ResearchCenter';

export const dynamic = 'force-dynamic';

export default async function ResearchCenterPage() {
  const admin = await getAdminSession();
  if (!admin) redirect('/admin/login');
  return <ResearchCenter />;
}
