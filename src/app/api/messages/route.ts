import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET messages for a conversation
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get('conversationId');

    if (!conversationId || conversationId === 'undefined') {
      return NextResponse.json({ error: 'conversationId is required' }, { status: 400 });
    }

    const messages = await db.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' }
    });
    return NextResponse.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

// POST create new message
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    if (!body.conversationId || body.conversationId === 'undefined') {
      return NextResponse.json({ error: 'Valid conversationId is required' }, { status: 400 });
    }
    if (!body.role) {
      return NextResponse.json({ error: 'role is required' }, { status: 400 });
    }
    if (!body.content) {
      return NextResponse.json({ error: 'content is required' }, { status: 400 });
    }

    // Verify conversation exists
    const conversation = await db.conversation.findUnique({
      where: { id: body.conversationId }
    });

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    const message = await db.message.create({
      data: {
        conversationId: body.conversationId,
        role: body.role,
        content: body.content,
        tokens: body.tokens || 0
      }
    });

    // Update conversation updatedAt
    await db.conversation.update({
      where: { id: body.conversationId },
      data: { updatedAt: new Date() }
    });

    return NextResponse.json(message);
  } catch (error) {
    console.error('Error creating message:', error);
    return NextResponse.json({ error: 'Failed to create message' }, { status: 500 });
  }
}
