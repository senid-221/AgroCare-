import { NextRequest, NextResponse } from 'next/server';
import { hash } from 'bcryptjs';
import { query } from '@/lib/db';
import { NO_STORE, readJsonBody } from '@/lib/http';
import { createOnboardingSession, createSession, type AppRole, type SessionUser } from '@/lib/auth-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ROLES: AppRole[] = ['farmer', 'agronome', 'umworozi'];

function postgresCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) return String(error.code);
  return undefined;
}

export async function POST(request: NextRequest) {
  try {
    const body = await readJsonBody(request);
    if (!body) {
      return NextResponse.json({ error: 'We could not read your details. Please try again.' }, { status: 400, headers: NO_STORE });
    }
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 120) : '';
    const identifier = typeof body.identifier === 'string' ? body.identifier.trim().toLowerCase().slice(0, 190) : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const district = typeof body.district === 'string' ? body.district.trim().slice(0, 80) : '';
    const role = body.role as AppRole;

    if (fullName.length < 2 || identifier.length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$|^\+?[0-9]{9,15}$/.test(identifier)) {
      return NextResponse.json({ error: 'Enter your full name and a valid email address or phone number.' }, { status: 400, headers: NO_STORE });
    }
    if (password.length < 8 || password.length > 128) {
      return NextResponse.json({ error: 'Password must contain 8 to 128 characters.' }, { status: 400, headers: NO_STORE });
    }
    if (!ROLES.includes(role)) {
      return NextResponse.json({ error: 'Choose a valid AgroCare account type.' }, { status: 400, headers: NO_STORE });
    }

    const professionalType = body.professionalType === 'veterinarian' ? 'veterinarian'
      : body.professionalType === 'agronomist' ? 'agronomist' : null;
    const qualification = typeof body.qualification === 'string' ? body.qualification.trim().slice(0, 180) : '';
    const institution = typeof body.institution === 'string' ? body.institution.trim().slice(0, 180) : '';
    const registrationNumber = typeof body.registrationNumber === 'string' ? body.registrationNumber.trim().slice(0, 100) : '';
    const experienceYears = Number(body.experienceYears);
    const proofFileName = typeof body.proofFileName === 'string' ? body.proofFileName.trim().slice(0, 180) : '';
    const proofMimeType = body.proofMimeType;
    const proofBase64 = typeof body.proofBase64 === 'string' ? body.proofBase64 : '';
    let proofBytes: Buffer | null = null;
    if (role === 'agronome') {
      if (!professionalType || qualification.length < 2 || institution.length < 2 ||
          !Number.isInteger(experienceYears) || experienceYears < 0 || experienceYears > 60 ||
          !proofFileName || !['application/pdf', 'image/jpeg', 'image/png'].includes(proofMimeType) ||
          !proofBase64 || proofBase64.length > 5_600_000) {
        return NextResponse.json({ error: 'Complete the AgroVet professional details and attach a PDF, JPG or PNG proof file (maximum 4 MB).' }, { status: 400, headers: NO_STORE });
      }
      try {
        proofBytes = Buffer.from(proofBase64.replace(/^data:[^,]+,/, ''), 'base64');
      } catch {
        return NextResponse.json({ error: 'The professional proof file could not be read.' }, { status: 400, headers: NO_STORE });
      }
      if (!proofBytes.length || proofBytes.length > 4 * 1024 * 1024) {
        return NextResponse.json({ error: 'The proof file must be smaller than 4 MB.' }, { status: 413, headers: NO_STORE });
      }
      const validSignature =
        (proofMimeType === 'application/pdf' && proofBytes.subarray(0, 5).toString('ascii') === '%PDF-') ||
        (proofMimeType === 'image/jpeg' && proofBytes[0] === 0xff && proofBytes[1] === 0xd8 && proofBytes[2] === 0xff) ||
        (proofMimeType === 'image/png' && proofBytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])));
      if (!validSignature) {
        return NextResponse.json({ error: 'File content does not match the selected PDF, JPG or PNG format.' }, { status: 400, headers: NO_STORE });
      }
    }
    const sessionSecret = process.env.SESSION_SECRET;
    if (!sessionSecret || sessionSecret.length < 32) {
      console.error('Registration blocked: SESSION_SECRET is missing or too short.');
      return NextResponse.json({ error: 'AgroCare is not fully configured yet. Please try again later.' }, { status: 503, headers: NO_STORE });
    }

    await query('SELECT registration_status FROM users LIMIT 0');
    const passwordHash = await hash(password, 12);
    const result = role === 'agronome'
      ? await query<{
          id: string; full_name: string; identifier: string; role: AppRole; district: string;
        }>(
          `WITH new_user AS (
             INSERT INTO users (full_name, identifier, password_hash, role, district, registration_status)
             VALUES ($1, $2, $3, 'agronome', $4, 'pending_professional_review')
             RETURNING id, full_name, identifier, role, district
           ), new_application AS (
             INSERT INTO agrovet_applications
               (user_id, professional_type, qualification, institution, registration_number,
                experience_years, proof_file_name, proof_mime_type, proof_file)
             SELECT id, $5, $6, $7, $8, $9, $10, $11, $12
             FROM new_user
             RETURNING user_id
           )
           SELECT n.id, n.full_name, n.identifier, n.role, n.district
           FROM new_user n JOIN new_application a ON a.user_id = n.id`,
          [fullName, identifier, passwordHash, district, professionalType, qualification, institution,
            registrationNumber || null, experienceYears, proofFileName, proofMimeType, proofBytes],
        )
      : await query<{
          id: string; full_name: string; identifier: string; role: AppRole; district: string;
        }>(
          `INSERT INTO users (full_name, identifier, password_hash, role, district, registration_status)
           VALUES ($1, $2, $3, $4, $5, 'registered')
           RETURNING id, full_name, identifier, role, district`,
          [fullName, identifier, passwordHash, role, district],
        );
    const row = result.rows[0];
    const user: SessionUser = {
      id: row.id, fullName: row.full_name, identifier: row.identifier, role: row.role, district: row.district,
    };
    // Farmer and livestock accounts are active immediately; no extra onboarding step.
    if (role !== 'agronome') await createSession(user);
    else await createOnboardingSession(user);
    return NextResponse.json({
      user,
      onboardingRequired: false,
      approvalPending: role === 'agronome',
      message: role === 'agronome' ? 'Your AgroVet application is pending administrator review.' : undefined,
    }, { status: 201, headers: NO_STORE });
  } catch (error) {
    const code = postgresCode(error);
    if (code === '23505') return NextResponse.json({ error: 'An account with this email or phone number already exists.' }, { status: 409, headers: NO_STORE });
    if (code === '42P01' || code === '42703') {
      console.error('Registration database schema error:', error);
      return NextResponse.json({ error: 'AgroCare is still being set up and cannot save accounts yet. Please try again later.' }, { status: 503, headers: NO_STORE });
    }
    console.error('Registration failed:', error);
    return NextResponse.json({ error: 'Unable to create your account. Please try again.' }, { status: 500, headers: NO_STORE });
  }
}
