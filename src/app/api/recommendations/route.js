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
    let recommendations = await prisma.recommendation.findMany({
      where: { userId: session.userId },
      include: {
        exercise: true,
      },
      orderBy: { score: 'desc' },
    });

    // If none exist, generate them on the fly
    if (recommendations.length === 0) {
      recommendations = await generateRecommendations(session.userId);
    }

    return NextResponse.json({ recommendations });
  } catch (error) {
    console.error('Fetch recommendations error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const recommendations = await generateRecommendations(session.userId);
    return NextResponse.json({ success: true, recommendations });
  } catch (error) {
    console.error('Regenerate recommendations error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
