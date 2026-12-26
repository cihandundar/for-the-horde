import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { serverError } from '@/lib/api';
import { authOptions } from '@/lib/auth';
import { readImageUpload } from '@/lib/upload';

// Profile images are returned as a data URL and saved on the user record.
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Lütfen giriş yapın' }, { status: 401 });
    }

    const upload = await readImageUpload(req);
    if ('error' in upload) return NextResponse.json({ error: upload.error }, { status: 400 });

    const base64 = Buffer.from(await upload.file.arrayBuffer()).toString('base64');
    return NextResponse.json({ imageUrl: `data:${upload.file.type};base64,${base64}` });
  } catch (error) {
    return serverError('Upload error', error);
  }
}
