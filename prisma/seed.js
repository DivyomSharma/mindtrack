const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const exercises = [
  {
    title: "4-4 Breathing",
    category: "Breathing",
    description: "A simple, calming breathing technique to slow down your heart rate and settle your mind.",
    duration: 3,
    difficulty: "Beginner",
    instructions: "Inhale slowly through your nose for 4 seconds.\nPause and hold your breath for 1 second.\nExhale gently through your mouth for 4 seconds.\nRepeat this cycle for 3 minutes."
  },
  {
    title: "Box Breathing",
    category: "Breathing",
    description: "Used by professionals to manage high-stress situations. Resets your nervous system.",
    duration: 5,
    difficulty: "Beginner",
    instructions: "Inhale slowly for 4 seconds.\nHold your breath for 4 seconds.\nExhale gently for 4 seconds.\nHold empty for 4 seconds.\nRepeat for 5 minutes."
  },
  {
    title: "5-Minute Mindfulness",
    category: "Mindfulness",
    description: "Sit quietly, focus on your breath, and observe your thoughts without judgment.",
    duration: 5,
    difficulty: "Beginner",
    instructions: "Find a comfortable, quiet seated position.\nClose your eyes and focus your attention on your breathing.\nNotice the physical sensation of air moving in and out of your body.\nWhen your mind wanders, gently bring your focus back to your breath without frustration."
  },
  {
    title: "5-4-3-2-1 Grounding",
    category: "Mindfulness",
    description: "A sensory awareness technique to bring you back to the present moment when feeling overwhelmed.",
    duration: 5,
    difficulty: "Beginner",
    instructions: "Look around you and name 5 things you can see.\nName 4 things you can physically feel (e.g. your feet on the floor).\nName 3 things you can hear (e.g. traffic, air conditioner).\nName 2 things you can smell.\nName 1 thing you can taste."
  },
  {
    title: "Short Study Break",
    category: "Study & Stress",
    description: "A quick mental reset between study sessions to boost focus and reduce fatigue.",
    duration: 5,
    difficulty: "Beginner",
    instructions: "Stand up and walk away from your screen or study area.\nDo light stretching: reach for the sky, roll your shoulders, stretch your neck.\nDrink a glass of water.\nTake three deep breaths before returning to work."
  },
  {
    title: "Pomodoro-style Break",
    category: "Study & Stress",
    description: "A longer break after deep work sessions to refresh your brain.",
    duration: 15,
    difficulty: "Beginner",
    instructions: "Step completely away from your workspace.\nEngage in a completely non-academic activity (e.g. tidy up, prepare a snack).\nAvoid looking at screens during this break.\nLet your mind rest completely before starting the next block."
  },
  {
    title: "Exam Stress Reset",
    category: "Study & Stress",
    description: "A targeted exercise to release physical tension and panic when studying for exams.",
    duration: 8,
    difficulty: "Intermediate",
    instructions: "Sit upright, close your eyes, and place your hands on your lap.\nTense your shoulders up to your ears, hold for 3 seconds, then release fully. Repeat 3 times.\nBreathe in for 4 seconds, hold for 2, and exhale for 6 seconds.\nQuietly repeat a grounding phrase to yourself: 'I am doing my best, and this exam does not define my worth.'"
  },
  {
    title: "Short Walk",
    category: "Lifestyle",
    description: "A brief walk outside to clear your mind, get fresh air, and move your body.",
    duration: 10,
    difficulty: "Beginner",
    instructions: "Put on comfortable shoes and walk outside for 5 minutes in one direction.\nPay attention to the physical sensations: the air, the sound of birds, the motion of walking.\nTurn around and walk back.\nAvoid checking your phone during this time."
  },
  {
    title: "Sleep Routine Exercise",
    category: "Lifestyle",
    description: "A winding-down activity to signal to your body that it is time to sleep.",
    duration: 15,
    difficulty: "Beginner",
    instructions: "Turn off all bright screens and dim your room lights.\nWrite down any lingering tasks or worries in a 'worry dump' page to clear your mind.\nDo 5 minutes of gentle lying stretches (e.g. child's pose).\nFocus on slow, natural breathing as you get into bed."
  },
  {
    title: "Digital Detox Exercise",
    category: "Lifestyle",
    description: "A deliberate break from notifications, social media, and online stimulation.",
    duration: 30,
    difficulty: "Intermediate",
    instructions: "Put your phone in another room or turn it completely off.\nSet a timer for 30 minutes.\nEngage in a physical, offline activity: read a physical book, sketch, cook, or journal.\nNotice any urge to check your phone, let the urge pass, and return to your offline activity."
  }
];

async function main() {
  console.log('Seeding exercises...');
  for (const ex of exercises) {
    await prisma.exercise.upsert({
      where: { id: exercises.indexOf(ex) + 1 }, // we can use the index as a stable ID for seeding
      update: {},
      create: {
        id: exercises.indexOf(ex) + 1,
        title: ex.title,
        category: ex.category,
        description: ex.description,
        duration: ex.duration,
        difficulty: ex.difficulty,
        instructions: ex.instructions
      }
    });
  }
  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
