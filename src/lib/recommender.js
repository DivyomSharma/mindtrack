import { prisma } from './db.js';

/**
 * Generates and saves the top 3 personalized recommendations for a user.
 * 
 * Recommendation Score = Assessment Relevance + Mood Relevance + Journal Relevance + User History Relevance
 * 
 * @param {number} userId 
 * @returns {Promise<any[]>} Saved recommendation records with exercises
 */
export async function generateRecommendations(userId) {
  // Get all exercises
  const exercises = await prisma.exercise.findMany();
  if (exercises.length === 0) return [];

  // Get user's latest assessments (up to 3)
  const assessments = await prisma.assessment.findMany({
    where: { userId },
    orderBy: { completedAt: 'desc' },
    take: 3,
  });

  // Get user's latest journal entries (up to 3)
  const journals = await prisma.journalEntry.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 3,
  });

  // Get user's recent exercise completions (up to 5)
  const completions = await prisma.exerciseCompletion.findMany({
    where: { userId },
    orderBy: { completedAt: 'desc' },
    take: 5,
  });

  const recommendationScores = exercises.map((ex) => {
    let score = 5.0; // Base score
    const reasons = [];

    // 1. Assessment Relevance
    assessments.forEach((ass) => {
      const type = ass.assessmentType;
      const assScore = ass.score;

      if (type === 'GAD-7') {
        if (assScore >= 10) {
          if (ex.category === 'Breathing') {
            score += 6.0;
            reasons.push('high anxiety assessment');
          }
          if (ex.category === 'Mindfulness') {
            score += 4.5;
            reasons.push('high anxiety assessment');
          }
        } else if (assScore >= 5) {
          if (ex.category === 'Breathing' || ex.category === 'Mindfulness') {
            score += 3.0;
            reasons.push('mild anxiety assessment');
          }
        }
      } else if (type === 'PHQ-9') {
        if (assScore >= 10) {
          if (ex.category === 'Lifestyle') {
            score += 6.0;
            reasons.push('elevated low mood assessment');
          }
          if (ex.category === 'Mindfulness') {
            score += 4.5;
            reasons.push('elevated low mood assessment');
          }
        } else if (assScore >= 5) {
          if (ex.category === 'Lifestyle' || ex.category === 'Mindfulness') {
            score += 3.0;
            reasons.push('mild low mood assessment');
          }
        }
      } else if (type === 'WHO-5') {
        // WHO-5 ranges from 0 to 25. High is better. If score < 13, it indicates low wellbeing.
        if (assScore < 13) {
          if (ex.category === 'Mindfulness' || ex.category === 'Lifestyle') {
            score += 4.0;
            reasons.push('low wellbeing assessment');
          }
        }
      }
    });

    // 2. Mood Relevance (from recent journals)
    journals.forEach((j) => {
      const mood = j.mood.toLowerCase();
      if (['stressed', 'anxious', 'overwhelmed', 'worried'].includes(mood)) {
        if (ex.category === 'Breathing' || ex.category === 'Mindfulness') {
          score += 3.5;
          reasons.push(`feeling ${mood}`);
        }
      } else if (['sad', 'lonely', 'unhappy', 'down'].includes(mood)) {
        if (ex.category === 'Lifestyle' || ex.category === 'Mindfulness') {
          score += 3.5;
          reasons.push(`feeling ${mood}`);
        }
      } else if (['calm', 'happy', 'good'].includes(mood)) {
        if (ex.category === 'Lifestyle' || ex.category === 'Study & Stress') {
          score += 1.0; // Small boost to keep up positive activity
        }
      }
    });

    // 3. Journal Content Signals Relevance (from AI analysis)
    journals.forEach((j) => {
      if (j.aiAnalysis) {
        try {
          const analysis = JSON.parse(j.aiAnalysis);
          const signals = analysis.signals || [];

          if (signals.includes('Academic Pressure')) {
            if (ex.category === 'Study & Stress') {
              score += 6.0;
              reasons.push('academic pressure noted in journal');
            }
          }
          if (signals.includes('Sleep Concerns')) {
            if (ex.title === 'Sleep Routine Exercise' || ex.category === 'Lifestyle') {
              score += 5.5;
              reasons.push('sleep concerns noted in journal');
            }
          }
          if (signals.includes('Stress') || signals.includes('Anxiety')) {
            if (ex.category === 'Breathing' || ex.category === 'Mindfulness') {
              score += 4.0;
              reasons.push('stress/anxiety signals in journal');
            }
          }
          if (signals.includes('Social Concerns')) {
            if (ex.title === 'Short Walk' || ex.category === 'Lifestyle') {
              score += 3.0;
              reasons.push('social concerns noted in journal');
            }
          }
        } catch (e) {
          // ignore invalid json in legacy database entries
        }
      }
    });

    // 4. User History Relevance (Variety / Recency penalty)
    const recentCompletions = completions.filter(c => c.exerciseId === ex.id);
    if (recentCompletions.length > 0) {
      // Penalty proportional to frequency of recent completions to ensure variety
      score -= (recentCompletions.length * 2.0);
    } else {
      // Uncompleted exercises get a minor bonus
      score += 1.5;
    }

    // Deduplicate and build clean reason text
    const uniqueReasons = [...new Set(reasons)];
    let reasonText = 'Suggested to maintain a healthy wellbeing routine.';
    if (uniqueReasons.length > 0) {
      reasonText = `Recommended because of your recent ${uniqueReasons.slice(0, 2).join(' and ')}.`;
    }

    return {
      exerciseId: ex.id,
      exercise: ex,
      score,
      reason: reasonText,
    };
  });

  // Sort exercises by score desc, pick top 3
  const topThree = recommendationScores
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  // Transactions to clear previous recommendations and save new ones
  await prisma.$transaction([
    prisma.recommendation.deleteMany({
      where: { userId },
    }),
    ...topThree.map((rec) =>
      prisma.recommendation.create({
        data: {
          userId,
          exerciseId: rec.exerciseId,
          reason: rec.reason,
          score: rec.score,
        },
      })
    ),
  ]);

  // Fetch and return the newly saved records with populated exercise relations
  return prisma.recommendation.findMany({
    where: { userId },
    include: { exercise: true },
    orderBy: { score: 'desc' },
  });
}
