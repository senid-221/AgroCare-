import { redirect } from 'next/navigation';
import { AgroVetAdminPanel } from '@/components/AgroVetAdminPanel';
import { getAdminSession } from '@/lib/auth-server';

export const dynamic = 'force-dynamic';

export default async function AgroVetAdminPage() {
  const admin = await getAdminSession();
  if (!admin) redirect('/admin/login');
  return <AgroVetAdminPanel />;
}
