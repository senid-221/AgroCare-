import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth-server';
import { DiseaseLibrary } from '@/components/DiseaseLibrary';

export const dynamic = 'force-dynamic';

export default async function AdminDiseaseLibraryPage() {
  const admin = await getAdminSession();
  if (!admin) redirect('/admin/login');
  return <DiseaseLibrary />;
}
