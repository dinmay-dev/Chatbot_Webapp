import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST seed database with initial data
export async function POST() {
  try {
    // Check if models already exist
    const existingModels = await db.aIModel.count();
    if (existingModels > 0) {
      return NextResponse.json({ message: 'Database already seeded' });
    }

    // Create default AI models
    const models = await Promise.all([
      db.aIModel.create({
        data: {
          name: 'GPT-4o Mini',
          provider: 'openai',
          modelId: 'gpt-4o-mini',
          description: 'Fast and efficient model for everyday tasks',
          systemPrompt: 'You are a helpful, friendly, and knowledgeable assistant. Provide clear and concise responses.',
          maxTokens: 4096,
          temperature: 0.7,
          topP: 1.0,
          isActive: true,
          isFree: true,
          sortOrder: 1
        }
      }),
      db.aIModel.create({
        data: {
          name: 'GPT-4o',
          provider: 'openai',
          modelId: 'gpt-4o',
          description: 'Most capable OpenAI model for complex tasks',
          systemPrompt: 'You are a highly intelligent and capable assistant. Think step by step and provide detailed, accurate responses.',
          maxTokens: 8192,
          temperature: 0.7,
          topP: 1.0,
          isActive: true,
          isFree: true,
          sortOrder: 2
        }
      }),
      db.aIModel.create({
        data: {
          name: 'GPT-4 Turbo',
          provider: 'openai',
          modelId: 'gpt-4-turbo',
          description: 'Latest GPT-4 with improved reasoning',
          systemPrompt: 'You are an advanced AI assistant with strong reasoning capabilities. Provide thorough and thoughtful responses.',
          maxTokens: 8192,
          temperature: 0.7,
          topP: 1.0,
          isActive: true,
          isFree: true,
          sortOrder: 3
        }
      }),
      db.aIModel.create({
        data: {
          name: 'Claude 3.5 Sonnet',
          provider: 'anthropic',
          modelId: 'claude-3-5-sonnet-20241022',
          description: 'Anthropic\'s most balanced and capable model',
          systemPrompt: 'You are Claude, a helpful AI assistant created by Anthropic. Be thoughtful, nuanced, and always aim to be helpful while being honest about your limitations.',
          maxTokens: 8192,
          temperature: 0.7,
          topP: 1.0,
          isActive: true,
          isFree: true,
          sortOrder: 4
        }
      }),
      db.aIModel.create({
        data: {
          name: 'Claude 3 Haiku',
          provider: 'anthropic',
          modelId: 'claude-3-haiku-20240307',
          description: 'Fast and efficient Claude model',
          systemPrompt: 'You are Claude, a helpful AI assistant. Provide quick, accurate, and concise responses.',
          maxTokens: 4096,
          temperature: 0.7,
          topP: 1.0,
          isActive: true,
          isFree: true,
          sortOrder: 5
        }
      }),
      db.aIModel.create({
        data: {
          name: 'Claude 3 Opus',
          provider: 'anthropic',
          modelId: 'claude-3-opus-20240229',
          description: 'Most powerful Claude model for complex tasks',
          systemPrompt: 'You are Claude, Anthropic\'s most capable AI model. Demonstrate deep understanding, nuanced thinking, and provide comprehensive responses.',
          maxTokens: 8192,
          temperature: 0.7,
          topP: 1.0,
          isActive: true,
          isFree: true,
          sortOrder: 6
        }
      })
    ]);

    // Create default admin settings
    await Promise.all([
      db.adminSetting.create({
        data: {
          key: 'siteName',
          value: 'AI Chat Hub',
          description: 'Name of the application'
        }
      }),
      db.adminSetting.create({
        data: {
          key: 'siteDescription',
          value: 'Your intelligent AI assistant powered by multiple AI models',
          description: 'Site description shown in header'
        }
      }),
      db.adminSetting.create({
        data: {
          key: 'enableRegistration',
          value: 'true',
          description: 'Allow new user registration'
        }
      }),
      db.adminSetting.create({
        data: {
          key: 'defaultModelId',
          value: models[0].id,
          description: 'Default model for new conversations'
        }
      }),
      db.adminSetting.create({
        data: {
          key: 'maxMessagesPerDay',
          value: '100',
          description: 'Maximum messages per user per day'
        }
      }),
      db.adminSetting.create({
        data: {
          key: 'enableAnalytics',
          value: 'true',
          description: 'Enable usage analytics tracking'
        }
      })
    ]);

    // Create default theme
    await db.themeConfig.create({
      data: {
        name: 'Midnight',
        primaryColor: '#10b981',
        accentColor: '#8b5cf6',
        backgroundColor: '#0f172a',
        textColor: '#f8fafc',
        borderRadius: '0.75rem',
        fontFamily: 'Inter',
        isActive: true
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully',
      modelsCreated: models.length
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: 'Failed to seed database' }, { status: 500 });
  }
}
