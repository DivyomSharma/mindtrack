import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db.js';
import { getSession } from '@/lib/auth.js';
import { generateRecommendations } from '@/lib/recommender.js';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const exercises = await prisma.exercise.findMany({
      orderBy: { category: 'asc' },
    });

    const completions = await prisma.exerciseCompletion.findMany({
      where: { userId: session.userId },
      orderBy: { completedAt: 'desc' },
    });

    return NextResponse.json({ exercises, completions });
  } catch (error) {
    console.error('Fetch exercises error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { exerciseId } = body;

    if (!exerciseId) {
      return NextResponse.json({ error: 'Exercise ID is required' }, { status: 400 });
    }

    const exercise = await prisma.exercise.findUnique({
      where: { id: parseInt(exerciseId, 10) },
    });

    if (!exercise) {
      return NextResponse.json({ error: 'Exercise not found' }, { status: 404 });
    }

    const completion = await prisma.exerciseCompletion.create({
      data: {
        userId: session.userId,
        exerciseId: parseInt(exerciseId, 10),
      },
    });

    // Update recommendation queue so this exercise's recency score adjusts
    await generateRecommendations(session.userId);

    return NextResponse.json({ success: true, completion });
  } catch (error) {
    console.error('Log exercise completion error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
