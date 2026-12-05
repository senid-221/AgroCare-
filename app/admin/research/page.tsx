import { redirect } from 'next/navigation';
import { getSessionUser, isAgroVetAdmin } from '@/lib/auth-server';
import { ResearchCenter } from '@/components/ResearchCenter';

export const dynamic = 'force-dynamic';

export default async function ResearchCenterPage() {
  const user = await getSessionUser();
  if (!user) redirect('/admin/login');
  if (!isAgroVetAdmin(user)) redirect('/');
  return <ResearchCenter />;
}
