import { redirect } from 'next/navigation';
import { AdminLoginForm } from '@/components/AdminLoginForm';
import { getSessionUser, isAgroVetAdmin } from '@/lib/auth-server';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  const user = await getSessionUser();
  if (user && isAgroVetAdmin(user)) redirect('/admin');
  return <AdminLoginForm />;
}
