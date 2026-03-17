import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET all conversations for a user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    const conversations = await db.conversation.findMany({
      where: { userId },
      include: {
        model: true,
        messages: {
          orderBy: { createdAt: 'asc' }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });
    return NextResponse.json(conversations);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return NextResponse.json({ error: 'Failed to fetch conversations' }, { status: 500 });
  }
}

// POST create new conversation
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const conversation = await db.conversation.create({
      data: {
        title: body.title || 'New Chat',
        userId: body.userId,
        modelId: body.modelId
      },
      include: {
        model: true
      }
    });
    return NextResponse.json(conversation);
  } catch (error) {
    console.error('Error creating conversation:', error);
    return NextResponse.json({ error: 'Failed to create conversation' }, { status: 500 });
  }
}
