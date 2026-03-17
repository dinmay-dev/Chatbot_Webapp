import { Server } from 'socket.io';
import { createServer } from 'http';
import ZAI from 'z-ai-web-dev-sdk';
import Anthropic from '@anthropic-ai/sdk';

const PORT = 3003;
const httpServer = createServer();
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Types
interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatRequest {
  conversationId: string;
  messages: ChatMessage[];
  model: {
    provider: 'openai' | 'anthropic';
    modelId: string;
    systemPrompt?: string;
    maxTokens?: number;
    temperature?: number;
    topP?: number;
  };
  userId: string;
}

interface StreamChunk {
  type: 'start' | 'token' | 'end' | 'error';
  content?: string;
  conversationId?: string;
}

// OpenAI streaming chat
async function* streamOpenAI(
  messages: ChatMessage[],
  modelConfig: ChatRequest['model']
): AsyncGenerator<string> {
  try {
    const zai = await ZAI.create();

    const formattedMessages = messages.map(msg => ({
      role: msg.role as 'system' | 'user' | 'assistant',
      content: msg.content
    }));

    // Add system prompt if provided
    if (modelConfig.systemPrompt) {
      formattedMessages.unshift({
        role: 'system',
        content: modelConfig.systemPrompt
      });
    }

    const stream = await zai.chat.completions.create({
      model: modelConfig.modelId,
      messages: formattedMessages,
      max_tokens: modelConfig.maxTokens || 4096,
      temperature: modelConfig.temperature || 0.7,
      top_p: modelConfig.topP || 1,
      stream: true
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        yield content;
      }
    }
  } catch (error: any) {
    console.error('OpenAI streaming error:', error);
    throw new Error(error.message || 'OpenAI API error');
  }
}

// Anthropic streaming chat
async function* streamAnthropic(
  messages: ChatMessage[],
  modelConfig: ChatRequest['model']
): AsyncGenerator<string> {
  try {
    const client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY || ''
    });

    // Filter and format messages for Anthropic (no system role in messages array)
    const formattedMessages = messages
      .filter(msg => msg.role !== 'system')
      .map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content
      }));

    const stream = client.messages.stream({
      model: modelConfig.modelId,
      max_tokens: modelConfig.maxTokens || 4096,
      system: modelConfig.systemPrompt || 'You are a helpful assistant.',
      messages: formattedMessages
    });

    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        'delta' in event &&
        'text' in event.delta
      ) {
        yield event.delta.text;
      }
    }
  } catch (error: any) {
    console.error('Anthropic streaming error:', error);
    throw new Error(error.message || 'Anthropic API error');
  }
}

// Socket connection handling
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  // Handle chat stream request
  socket.on('chat:stream', async (request: ChatRequest) => {
    console.log(`Chat request received: ${request.conversationId}`);
    console.log(`Model: ${request.model.provider}/${request.model.modelId}`);

    // Send start event
    socket.emit('chat:chunk', {
      type: 'start',
      conversationId: request.conversationId
    } as StreamChunk);

    try {
      let fullResponse = '';

      // Choose provider based on model configuration
      const streamGenerator =
        request.model.provider === 'anthropic'
          ? streamAnthropic(request.messages, request.model)
          : streamOpenAI(request.messages, request.model);

      for await (const token of streamGenerator) {
        fullResponse += token;
        socket.emit('chat:chunk', {
          type: 'token',
          content: token,
          conversationId: request.conversationId
        } as StreamChunk);
      }

      // Send end event with full response
      socket.emit('chat:chunk', {
        type: 'end',
        content: fullResponse,
        conversationId: request.conversationId
      } as StreamChunk);

      console.log(`Chat completed: ${request.conversationId}, tokens: ${fullResponse.length}`);
    } catch (error: any) {
      console.error('Chat error:', error);
      socket.emit('chat:chunk', {
        type: 'error',
        content: error.message || 'An error occurred during chat',
        conversationId: request.conversationId
      } as StreamChunk);
    }
  });

  // Handle stop generation
  socket.on('chat:stop', (conversationId: string) => {
    console.log(`Stop requested for: ${conversationId}`);
    // In a production app, you'd abort the ongoing stream here
    socket.emit('chat:chunk', {
      type: 'end',
      content: '',
      conversationId
    } as StreamChunk);
  });

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

// Start server
httpServer.listen(PORT, () => {
  console.log(`Chat WebSocket service running on port ${PORT}`);
});
