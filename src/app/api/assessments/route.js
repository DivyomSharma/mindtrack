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
    const assessments = await prisma.assessment.findMany({
      where: { userId: session.userId },
      include: {
        responses: true,
      },
      orderBy: { completedAt: 'desc' },
    });

    return NextResponse.json({ assessments });
  } catch (error) {
    console.error('Fetch assessments error:', error);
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
    const { assessmentType, responses } = body; // responses is array: [{ questionId: string, response: number }]

    if (!assessmentType || !responses || !Array.isArray(responses) || responses.length === 0) {
      return NextResponse.json({ error: 'Assessment type and responses are required' }, { status: 400 });
    }

    // Calculate score
    const score = responses.reduce((acc, curr) => acc + parseInt(curr.response, 10), 0);
    let category = '';

    // Calculate category based on assessment type rules
    if (assessmentType === 'PHQ-9') {
      if (score <= 4) category = 'Minimal or no depression';
      else if (score <= 9) category = 'Mild depression';
      else if (score <= 14) category = 'Moderate depression';
      else if (score <= 19) category = 'Moderately severe depression';
      else category = 'Severe depression';
    } else if (assessmentType === 'GAD-7') {
      if (score <= 4) category = 'Minimal anxiety symptoms';
      else if (score <= 9) category = 'Mild anxiety symptoms';
      else if (score <= 14) category = 'Moderate anxiety symptoms';
      else category = 'Severe anxiety symptoms';
    } else if (assessmentType === 'WHO-5') {
      // WHO-5 raw score is sum (0 to 25).
      // Standard WHO-5 score is raw * 4 (0 to 100 percentage)
      const pctScore = score * 4;
      if (pctScore >= 50) category = 'Good wellbeing';
      else if (pctScore >= 28) category = 'Low wellbeing';
      else category = 'Very low wellbeing';
    } else {
      return NextResponse.json({ error: 'Unsupported assessment type' }, { status: 400 });
    }

    // Create assessment and its responses in a transaction
    const savedAssessment = await prisma.$transaction(async (tx) => {
      const ass = await tx.assessment.create({
        data: {
          userId: session.userId,
          assessmentType,
          score: assessmentType === 'WHO-5' ? score * 4 : score, // save percentage for WHO-5
          category,
        },
      });

      await tx.assessmentResponse.createMany({
        data: responses.map((r) => ({
          assessmentId: ass.id,
          questionId: r.questionId,
          response: parseInt(r.response, 10),
        })),
      });

      return ass;
    });

    // Update recommendation queue
    await generateRecommendations(session.userId);

    return NextResponse.json({
      success: true,
      assessment: savedAssessment,
    });
  } catch (error) {
    console.error('Submit assessment error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
