import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, isAgroVetAdmin } from '@/lib/auth-server';
import { query } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function requireAdmin() {
  const user = await getSessionUser();
  return user && isAgroVetAdmin(user) ? user : null;
}

const textField = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';
const validUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  try {
    const [projects, members, experiments, references, documents] = await Promise.all([
      query(`SELECT id, slug, title, research_area AS "researchArea", focus, objective, status,
        lead_organization AS "leadOrganization", start_date AS "startDate",
        target_end_date AS "targetEndDate", created_at AS "createdAt"
        FROM research_projects ORDER BY created_at DESC LIMIT 100`),
      query(`SELECT id, project_id AS "projectId", full_name AS "fullName", institution,
        expertise, email, role, status, created_at AS "createdAt"
        FROM research_team_members ORDER BY created_at DESC LIMIT 300`),
      query(`SELECT id, project_id AS "projectId", title, hypothesis, method_summary AS "methodSummary",
        status, outcome_summary AS "outcomeSummary", safety_reviewed AS "safetyReviewed",
        approval_reference AS "approvalReference", lead_researcher AS "leadResearcher",
        created_at AS "createdAt" FROM research_experiments ORDER BY created_at DESC LIMIT 300`),
      query(`SELECT id, project_id AS "projectId", title, authors, publication_year AS "publicationYear",
        source_url AS "sourceUrl", notes, created_at AS "createdAt"
        FROM research_references ORDER BY created_at DESC LIMIT 300`),
      query(`SELECT id, project_id AS "projectId", title, document_type AS "documentType",
        file_url AS "fileUrl", notes, created_at AS "createdAt"
        FROM research_documents ORDER BY created_at DESC LIMIT 300`),
    ]);
    return NextResponse.json({
      projects: projects.rows, members: members.rows, experiments: experiments.rows,
      references: references.rows, documents: documents.rows,
    }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Research Center load failed:', error);
    return NextResponse.json({ error: 'Research Center database is not ready. Apply migration 006 first.' }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
  const projectId = textField(body.projectId, 36);
  const type = textField(body.type, 30);

  try {
    if (type === 'project') {
      const title = textField(body.title, 220);
      const focus = textField(body.focus, 220);
      const objective = textField(body.objective, 4000);
      const researchArea = textField(body.researchArea, 30);
      if (!title || !focus || !objective || !['crop', 'livestock', 'cross_cutting'].includes(researchArea)) {
        return NextResponse.json({ error: 'Project title, focus, objective and valid research area are required.' }, { status: 400 });
      }
      const baseSlug = title.toLowerCase().normalize('NFKD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'research-project';
      const slug = `${baseSlug}-${Date.now().toString(36)}`;
      const result = await query(
        `INSERT INTO research_projects (slug, title, research_area, focus, objective, status, created_by)
         VALUES ($1,$2,$3,$4,$5,'planning',$6) RETURNING id`,
        [slug, title, researchArea, focus, objective, admin.id],
      );
      return NextResponse.json({ success: true, id: result.rows[0].id }, { status: 201 });
    }
    if (!validUuid(projectId)) return NextResponse.json({ error: 'Choose a valid research project.' }, { status: 400 });
    const project = await query('SELECT id FROM research_projects WHERE id = $1 LIMIT 1', [projectId]);
    if (!project.rowCount) return NextResponse.json({ error: 'Research project not found.' }, { status: 404 });

    if (type === 'member') {
      const fullName = textField(body.fullName, 160);
      const institution = textField(body.institution, 180);
      const expertise = textField(body.expertise, 180);
      const role = textField(body.role, 30);
      if (!fullName || !institution || !expertise) return NextResponse.json({ error: 'Name, institution and expertise are required.' }, { status: 400 });
      const allowed = ['principal_investigator', 'researcher', 'laboratory_partner', 'advisor', 'collaborator'];
      if (!allowed.includes(role)) return NextResponse.json({ error: 'Invalid team role.' }, { status: 400 });
      const result = await query(`INSERT INTO research_team_members
        (project_id, full_name, institution, expertise, email, role, status)
        VALUES ($1,$2,$3,$4,$5,$6,'proposed') RETURNING id`,
      [projectId, fullName, institution, expertise, textField(body.email, 190) || null, role]);
      return NextResponse.json({ success: true, id: result.rows[0].id }, { status: 201 });
    }

    if (type === 'experiment') {
      const title = textField(body.title, 220);
      const hypothesis = textField(body.hypothesis, 3000);
      const method = textField(body.methodSummary, 4000);
      const lead = textField(body.leadResearcher, 160);
      if (!title || !hypothesis || !method) return NextResponse.json({ error: 'Title, hypothesis and method summary are required.' }, { status: 400 });
      const result = await query(`INSERT INTO research_experiments
        (project_id, title, hypothesis, method_summary, status, lead_researcher)
        VALUES ($1,$2,$3,$4,'planned',$5) RETURNING id`,
      [projectId, title, hypothesis, method, lead || null]);
      return NextResponse.json({ success: true, id: result.rows[0].id }, { status: 201 });
    }

    if (type === 'reference') {
      const title = textField(body.title, 260);
      const url = textField(body.sourceUrl, 2000);
      if (!title || !/^https:\/\//i.test(url)) return NextResponse.json({ error: 'A title and secure HTTPS source URL are required.' }, { status: 400 });
      const year = Number(body.publicationYear);
      const validYear = Number.isInteger(year) && year >= 1900 && year <= new Date().getFullYear() + 1 ? year : null;
      const result = await query(`INSERT INTO research_references
        (project_id, title, authors, publication_year, source_url, notes)
        VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [projectId, title, textField(body.authors, 260) || null, validYear, url, textField(body.notes, 3000) || null]);
      return NextResponse.json({ success: true, id: result.rows[0].id }, { status: 201 });
    }

    if (type === 'document') {
      const title = textField(body.title, 220);
      const url = textField(body.fileUrl, 2000);
      const documentType = textField(body.documentType, 30);
      const allowed = ['concept_note', 'protocol', 'report', 'approval', 'dataset', 'other'];
      if (!title || !/^https:\/\//i.test(url) || !allowed.includes(documentType)) {
        return NextResponse.json({ error: 'Document title, HTTPS link and valid document type are required.' }, { status: 400 });
      }
      const result = await query(`INSERT INTO research_documents
        (project_id, title, document_type, file_url, notes, uploaded_by)
        VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [projectId, title, documentType, url, textField(body.notes, 2000) || null, admin.id]);
      return NextResponse.json({ success: true, id: result.rows[0].id }, { status: 201 });
    }

    return NextResponse.json({ error: 'Unsupported research record type.' }, { status: 400 });
  } catch (error) {
    console.error('Research Center save failed:', error);
    return NextResponse.json({ error: 'Unable to save research record. Check that migration 006 has been applied.' }, { status: 503 });
  }
}
