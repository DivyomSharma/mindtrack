import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db.js';
import { getSession } from '@/lib/auth.js';
import { analyzeJournalEntry } from '@/lib/ai.js';
import { generateRecommendations } from '@/lib/recommender.js';

export async function GET(request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const date = searchParams.get('date'); // YYYY-MM-DD format

    const where = { userId: session.userId };

    if (search) {
      where.content = { contains: search };
    }

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      where.createdAt = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    const entries = await prisma.journalEntry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ entries });
  } catch (error) {
    console.error('Fetch journals error:', error);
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
    const { mood, content } = body;

    if (!mood || !content) {
      return NextResponse.json({ error: 'Mood and content are required' }, { status: 400 });
    }

    // Run AI analysis
    const analysis = await analyzeJournalEntry(content);

    const entry = await prisma.journalEntry.create({
      data: {
        userId: session.userId,
        mood,
        content,
        aiAnalysis: JSON.stringify(analysis),
      },
    });

    // Recalculate recommendations based on new journal entry
    await generateRecommendations(session.userId);

    return NextResponse.json({ success: true, entry });
  } catch (error) {
    console.error('Create journal error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const idStr = searchParams.get('id');
    if (!idStr) {
      return NextResponse.json({ error: 'Journal entry ID is required' }, { status: 400 });
    }
    const id = parseInt(idStr, 10);

    const body = await request.json();
    const { mood, content } = body;

    const existingEntry = await prisma.journalEntry.findUnique({
      where: { id },
    });

    if (!existingEntry || existingEntry.userId !== session.userId) {
      return NextResponse.json({ error: 'Journal entry not found' }, { status: 404 });
    }

    const updatedData = {};
    if (mood) updatedData.mood = mood;
    if (content) {
      updatedData.content = content;
      // Re-run AI analysis on text change
      const analysis = await analyzeJournalEntry(content);
      updatedData.aiAnalysis = JSON.stringify(analysis);
    }

    const updatedEntry = await prisma.journalEntry.update({
      where: { id },
      data: updatedData,
    });

    // Recalculate recommendations
    await generateRecommendations(session.userId);

    return NextResponse.json({ success: true, entry: updatedEntry });
  } catch (error) {
    console.error('Update journal error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const idStr = searchParams.get('id');
    if (!idStr) {
      return NextResponse.json({ error: 'Journal entry ID is required' }, { status: 400 });
    }
    const id = parseInt(idStr, 10);

    const existingEntry = await prisma.journalEntry.findUnique({
      where: { id },
    });

    if (!existingEntry || existingEntry.userId !== session.userId) {
      return NextResponse.json({ error: 'Journal entry not found' }, { status: 404 });
    }

    await prisma.journalEntry.delete({
      where: { id },
    });

    // Recalculate recommendations
    await generateRecommendations(session.userId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete journal error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
