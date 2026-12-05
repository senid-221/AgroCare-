import { redirect } from 'next/navigation';
import { AgroVetAdminPanel } from '@/components/AgroVetAdminPanel';
import { getSessionUser, isAgroVetAdmin } from '@/lib/auth-server';

export const dynamic = 'force-dynamic';

export default async function AgroVetAdminPage() {
  const user = await getSessionUser();
  if (!user) redirect('/admin/login');
  if (!isAgroVetAdmin(user)) redirect('/');
  return <AgroVetAdminPanel />;
}
