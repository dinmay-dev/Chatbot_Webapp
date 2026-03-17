import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET all AI models
export async function GET() {
  try {
    const models = await db.aIModel.findMany({
      orderBy: { sortOrder: 'asc' }
    });
    return NextResponse.json(models);
  } catch (error) {
    console.error('Error fetching models:', error);
    return NextResponse.json({ error: 'Failed to fetch models' }, { status: 500 });
  }
}

// POST create new model
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const model = await db.aIModel.create({
      data: {
        name: body.name,
        provider: body.provider,
        modelId: body.modelId,
        description: body.description,
        systemPrompt: body.systemPrompt || 'You are a helpful assistant.',
        maxTokens: body.maxTokens || 4096,
        temperature: body.temperature || 0.7,
        topP: body.topP || 1.0,
        isActive: body.isActive ?? true,
        isFree: body.isFree ?? true,
        sortOrder: body.sortOrder || 0
      }
    });
    return NextResponse.json(model);
  } catch (error) {
    console.error('Error creating model:', error);
    return NextResponse.json({ error: 'Failed to create model' }, { status: 500 });
  }
}
