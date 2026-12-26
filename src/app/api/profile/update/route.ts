import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { serverError } from '@/lib/api';
import { authOptions } from '@/lib/auth';
import prismadb from '@/lib/prismadb';

const TEXT_FIELDS = ['name', 'surname', 'phone', 'gender', 'address', 'city', 'country', 'postalCode', 'bio'] as const;
const MAX_TEXT_LENGTH = 2000;
const MAX_IMAGE_LENGTH = 7_100_000; // a 5MB file as base64

const publicUser = {
  id: true,
  email: true,
  name: true,
  surname: true,
  phone: true,
  dateOfBirth: true,
  gender: true,
  address: true,
  city: true,
  country: true,
  postalCode: true,
  profileImage: true,
  bio: true,
  profilePercent: true,
  createdAt: true,
  updatedAt: true,
} as const;

const badRequest = (error: string) => NextResponse.json({ error }, { status: 400 });

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Lütfen giriş yapın' }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') return badRequest('Geçersiz istek');

    const text = {} as Record<(typeof TEXT_FIELDS)[number], string | null>;
    for (const field of TEXT_FIELDS) {
      const value = body[field] ?? '';
      if (typeof value !== 'string' || value.length > MAX_TEXT_LENGTH) return badRequest(`Geçersiz alan: ${field}`);
      text[field] = value.trim() || null;
    }

    const dateOfBirth = body.dateOfBirth ? new Date(body.dateOfBirth) : null;
    if (dateOfBirth && (Number.isNaN(dateOfBirth.getTime()) || dateOfBirth > new Date())) {
      return badRequest('Geçersiz doğum tarihi');
    }

    const profileImage = body.profileImage || null;
    if (
      profileImage &&
      (typeof profileImage !== 'string' ||
        profileImage.length > MAX_IMAGE_LENGTH ||
        !/^(https:\/\/|data:image\/(jpeg|png|gif|webp);base64,)/.test(profileImage))
    ) {
      return badRequest('Geçersiz profil görseli');
    }

    const values = [...Object.values(text), dateOfBirth, profileImage];
    const profilePercent = Math.round((values.filter(Boolean).length / values.length) * 100);

    const user = await prismadb.user.update({
      where: { email: session.user.email },
      data: { ...text, dateOfBirth, profileImage, profilePercent },
      select: publicUser,
    });

    return NextResponse.json({ message: 'Profil güncellendi', user });
  } catch (error) {
    return serverError('Profile update error', error);
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Lütfen giriş yapın' }, { status: 401 });
    }

    const user = await prismadb.user.findUnique({
      where: { email: session.user.email },
      select: publicUser,
    });
    if (!user) {
      return NextResponse.json({ error: 'Kullanıcı bulunamadı' }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    return serverError('Profile get error', error);
  }
}
