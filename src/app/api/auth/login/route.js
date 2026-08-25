import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db.js';
import { verifyPassword } from '@/lib/crypto.js';
import { setSessionCookie } from '@/lib/auth.js';

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const sessionObj = {
      userId: user.id,
      email: user.email,
      name: user.name,
    };

    await setSessionCookie(sessionObj);

    return NextResponse.json({ success: true, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
