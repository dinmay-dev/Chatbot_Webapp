import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET single conversation with messages
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id || id === 'undefined') {
      return NextResponse.json({ error: 'Valid conversation ID is required' }, { status: 400 });
    }

    const conversation = await db.conversation.findUnique({
      where: { id },
      include: {
        model: true,
        messages: {
          orderBy: { createdAt: 'asc' }
        },
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    });
    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }
    return NextResponse.json(conversation);
  } catch (error) {
    console.error('Error fetching conversation:', error);
    return NextResponse.json({ error: 'Failed to fetch conversation' }, { status: 500 });
  }
}

// PUT update conversation (title, etc.)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id || id === 'undefined') {
      return NextResponse.json({ error: 'Valid conversation ID is required' }, { status: 400 });
    }

    const body = await request.json();
    const conversation = await db.conversation.update({
      where: { id },
      data: {
        title: body.title
      }
    });
    return NextResponse.json(conversation);
  } catch (error) {
    console.error('Error updating conversation:', error);
    return NextResponse.json({ error: 'Failed to update conversation' }, { status: 500 });
  }
}

// DELETE conversation
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id || id === 'undefined') {
      return NextResponse.json({ error: 'Valid conversation ID is required' }, { status: 400 });
    }

    // Check if conversation exists
    const conversation = await db.conversation.findUnique({
      where: { id }
    });

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    // Delete messages first (cascade should handle this, but let's be explicit)
    await db.message.deleteMany({
      where: { conversationId: id }
    });

    // Delete conversation
    await db.conversation.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    return NextResponse.json({ error: 'Failed to delete conversation' }, { status: 500 });
  }
}
