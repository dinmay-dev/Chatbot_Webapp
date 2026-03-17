import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';
import { db } from '@/lib/db';

// Default base URLs
const DEFAULT_BASE_URLS: Record<string, string> = {
  openai: 'https://api.openai.com/v1',
  anthropic: 'https://api.anthropic.com'
};

// Decrypt helper
const decryptKey = (encrypted: string): string => {
  return Buffer.from(encrypted, 'base64').toString('utf-8');
};

// POST - Chat completion with streaming
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages, model } = body;

    // Get API key configuration from database
    const apiKeyConfig = await db.aPIKey.findUnique({
      where: { provider: model.provider }
    });

    if (!apiKeyConfig || !apiKeyConfig.key) {
      return NextResponse.json(
        { error: `API key not configured for provider: ${model.provider}. Please configure it in Admin Panel.` },
        { status: 400 }
      );
    }

    const apiKey = decryptKey(apiKeyConfig.key);
    const baseUrl = apiKeyConfig.baseUrl || DEFAULT_BASE_URLS[model.provider];

    // Format messages
    const formattedMessages = messages.map((msg: any) => ({
      role: msg.role as 'system' | 'user' | 'assistant',
      content: msg.content
    }));

    // Add system prompt if provided
    if (model.systemPrompt) {
      formattedMessages.unshift({
        role: 'system' as const,
        content: model.systemPrompt
      });
    }

    // Create ZAI instance
    const zai = await ZAI.create();

    // Get completion
    const completion = await zai.chat.completions.create({
      model: model.modelId,
      messages: formattedMessages,
      max_tokens: model.maxTokens || 4096,
      temperature: model.temperature || 0.7,
      top_p: model.topP || 1
    });

    const fullContent = completion.choices?.[0]?.message?.content || '';

    // Update last used timestamp
    await db.aPIKey.update({
      where: { provider: model.provider },
      data: { lastUsed: new Date() }
    });

    // Create a TransformStream for proper backpressure handling
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const encoder = new TextEncoder();

    // Stream content in the background
    (async () => {
      try {
        // Split into words and stream each
        const words = fullContent.split(/(\s+)/);
        
        for (let i = 0; i < words.length; i++) {
          await writer.write(encoder.encode(words[i]));
          // Small delay between words for streaming effect
          await new Promise(r => setTimeout(r, 30));
        }
      } catch (e) {
        console.error('Stream write error:', e);
      } finally {
        await writer.close();
      }
    })();

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no'
      }
    });
  } catch (error: any) {
    console.error('Chat API error:', error);
    return NextResponse.json({ error: error.message || 'Chat failed' }, { status: 500 });
  }
}
