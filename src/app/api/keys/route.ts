import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Simple encryption (in production, use proper encryption)
const encryptKey = (key: string): string => {
  return Buffer.from(key).toString('base64');
};

const decryptKey = (encrypted: string): string => {
  return Buffer.from(encrypted, 'base64').toString('utf-8');
};

// Default base URLs
const DEFAULT_BASE_URLS: Record<string, string> = {
  openai: 'https://api.openai.com/v1',
  anthropic: 'https://api.anthropic.com'
};

// GET API keys (masked)
export async function GET() {
  try {
    const keys = await db.aPIKey.findMany();
    // Mask the keys for security, include baseUrl
    const maskedKeys = keys.map(k => ({
      ...k,
      key: k.key ? `${decryptKey(k.key).slice(0, 8)}...${decryptKey(k.key).slice(-4)}` : '',
      baseUrl: k.baseUrl || DEFAULT_BASE_URLS[k.provider] || ''
    }));
    return NextResponse.json(maskedKeys);
  } catch (error) {
    console.error('Error fetching API keys:', error);
    return NextResponse.json({ error: 'Failed to fetch API keys' }, { status: 500 });
  }
}

// POST set API key and/or base URL
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const encryptedKey = body.key ? encryptKey(body.key) : undefined;

    // Build update data
    const updateData: any = {
      isActive: body.isActive ?? true,
      lastUsed: null
    };

    if (encryptedKey) {
      updateData.key = encryptedKey;
    }

    if (body.baseUrl !== undefined) {
      updateData.baseUrl = body.baseUrl || null; // Allow clearing the base URL
    }

    // Check if key exists
    const existingKey = await db.aPIKey.findUnique({
      where: { provider: body.provider }
    });

    let key;
    if (existingKey) {
      key = await db.aPIKey.update({
        where: { provider: body.provider },
        data: updateData
      });
    } else {
      // Create new - require key for new entries
      if (!encryptedKey) {
        return NextResponse.json({ error: 'API key is required for new provider' }, { status: 400 });
      }
      key = await db.aPIKey.create({
        data: {
          provider: body.provider,
          key: encryptedKey,
          baseUrl: body.baseUrl || null,
          isActive: body.isActive ?? true
        }
      });
    }

    return NextResponse.json({
      success: true,
      provider: key.provider,
      baseUrl: key.baseUrl || DEFAULT_BASE_URLS[key.provider] || ''
    });
  } catch (error) {
    console.error('Error setting API key:', error);
    return NextResponse.json({ error: 'Failed to set API key' }, { status: 500 });
  }
}

// DELETE API key (clear key and/or base URL)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const provider = searchParams.get('provider');

    if (!provider) {
      return NextResponse.json({ error: 'Provider is required' }, { status: 400 });
    }

    await db.aPIKey.delete({
      where: { provider }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting API key:', error);
    return NextResponse.json({ error: 'Failed to delete API key' }, { status: 500 });
  }
}
