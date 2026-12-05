import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth-server';
import { RABLaboratoryReports } from '@/components/RABLaboratoryReports';

export const dynamic = 'force-dynamic';

export default async function RABLaboratoryReportsPage() {
  const admin = await getAdminSession();
  if (!admin) redirect('/admin/login');
  return <RABLaboratoryReports />;
}
