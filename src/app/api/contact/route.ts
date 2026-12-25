import { NextRequest, NextResponse } from 'next/server';
import { isValidEmail, serverError } from '@/lib/api';
import prismadb from '@/lib/prismadb';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    if (!name || name.length > 100) return NextResponse.json({ error: 'Please enter your name' }, { status: 400 });
    if (!isValidEmail(email)) return NextResponse.json({ error: 'Please enter a valid email' }, { status: 400 });
    if (!message || message.length > 5000) {
      return NextResponse.json({ error: 'Message must be between 1 and 5000 characters' }, { status: 400 });
    }

    await prismadb.contactMessage.create({ data: { name, email, message } });
    return NextResponse.json({ message: 'Message received' }, { status: 201 });
  } catch (error) {
    return serverError('Contact error', error);
  }
}
