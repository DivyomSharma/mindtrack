import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db.js';
import { hashPassword } from '@/lib/crypto.js';
import { setSessionCookie } from '@/lib/auth.js';

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password, name, age, course, college, year } = body;

    if (!email || !password || !name || !age || !course || !college || !year) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    const passwordHash = hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        passwordHash,
        name,
        age: parseInt(age, 10),
        course,
        college,
        year,
      },
    });

    const sessionObj = {
      userId: user.id,
      email: user.email,
      name: user.name,
    };

    await setSessionCookie(sessionObj);

    return NextResponse.json({ success: true, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
