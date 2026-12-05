import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { getAdminSession } from '@/lib/auth-server';
import { query } from '@/lib/db';
import { DISEASE_LIBRARY } from '@/lib/disease-library';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const text = (value: unknown, max: number) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const allowedUrgency = ['routine', 'urgent', 'report'];
const allowedCategory = ['crop', 'livestock'];

async function authorized() {
  return Boolean(await getAdminSession());
}

export async function GET() {
  if (!await authorized()) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  try {
    // Seed the reviewed starter references once; never overwrite Admin edits.
    for (const item of DISEASE_LIBRARY) {
      await query(`INSERT INTO disease_library
        (id, category, name, scientific_name, hosts, signs, management, medicines, prevention, urgency, sources, updated_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12::date)
        ON CONFLICT (id) DO NOTHING`,
      [item.id,item.category,item.name,item.scientificName || null,item.hosts,item.signs,item.management,item.medicines,item.prevention,item.urgency,JSON.stringify(item.source),item.updated]);
    }
    const result = await query(`SELECT id, category, name, scientific_name AS "scientificName",
      hosts, signs, management, medicines, prevention, urgency, sources AS source,
      TO_CHAR(updated_at, 'YYYY-MM-DD') AS updated
      FROM disease_library ORDER BY category, name`);
    return NextResponse.json({ diseases: result.rows }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Disease library load failed:', error);
    return NextResponse.json({ error: 'Disease library database is not ready. Apply migration 009 first.' }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  if (!await authorized()) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });

  const category = text(body.category, 20);
  const name = text(body.name, 220);
  const hosts = text(body.hosts, 500);
  const signs = text(body.signs, 5000);
  const management = text(body.management, 7000);
  const medicines = text(body.medicines, 5000);
  const prevention = text(body.prevention, 5000);
  const urgency = text(body.urgency, 20) || 'routine';
  const sources = Array.isArray(body.source) ? body.source.slice(0, 10).map((item: unknown) => {
    if (!item || typeof item !== 'object') return null;
    const value = item as Record<string, unknown>;
    const label = text(value.label, 220);
    const url = text(value.url, 1000);
    return label && /^https:\/\//i.test(url) ? { label, url } : null;
  }).filter(Boolean) : [];

  if (!allowedCategory.includes(category) || !name || !hosts || !signs || !management || !medicines || !prevention || !allowedUrgency.includes(urgency)) {
    return NextResponse.json({ error: 'Category, name, host, symptoms, management, medicine guidance and prevention are required.' }, { status: 400 });
  }
  if (sources.length === 0) return NextResponse.json({ error: 'Add at least one verified HTTPS research source.' }, { status: 400 });

  try {
    const id = `admin-${randomUUID()}`;
    const result = await query(`INSERT INTO disease_library
      (id, category, name, scientific_name, hosts, signs, management, medicines, prevention, urgency, sources)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb)
      RETURNING id, category, name, scientific_name AS "scientificName", hosts, signs,
        management, medicines, prevention, urgency, sources AS source,
        TO_CHAR(updated_at, 'YYYY-MM-DD') AS updated`,
    [id,category,name,text(body.scientificName,220)||null,hosts,signs,management,medicines,prevention,urgency,JSON.stringify(sources)]);
    return NextResponse.json({ success: true, disease: result.rows[0] }, { status: 201 });
  } catch (error) {
    console.error('Disease library create failed:', error);
    return NextResponse.json({ error: 'Unable to save this disease. Check database migration 009.' }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!await authorized()) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  const id = text(request.nextUrl.searchParams.get('id'), 120);
  if (!id || !id.startsWith('admin-')) return NextResponse.json({ error: 'Only Admin-added records can be deleted here.' }, { status: 400 });
  try {
    const result = await query('DELETE FROM disease_library WHERE id = $1 RETURNING id', [id]);
    if (!result.rowCount) return NextResponse.json({ error: 'Record not found.' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Disease library delete failed:', error);
    return NextResponse.json({ error: 'Unable to delete this record.' }, { status: 503 });
  }
}
