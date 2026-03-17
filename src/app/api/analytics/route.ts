import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET analytics data
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const period = searchParams.get('period') || '7d'; // 7d, 30d, 90d

    const now = new Date();
    let startDate = new Date();

    switch (period) {
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
      default:
        startDate.setDate(now.getDate() - 7);
    }

    // Get total stats
    const totalUsers = await db.user.count();
    const totalConversations = await db.conversation.count();
    const totalMessages = await db.message.count();

    // Get recent activity
    const recentAnalytics = await db.analytics.findMany({
      where: {
        createdAt: { gte: startDate },
        ...(userId && { userId })
      },
      orderBy: { createdAt: 'desc' },
      take: 100
    });

    // Calculate token usage
    const totalTokens = recentAnalytics.reduce((sum, a) => sum + a.tokensUsed, 0);

    // Get model usage
    const modelUsage = await db.conversation.groupBy({
      by: ['modelId'],
      _count: { id: true }
    });

    // Get daily activity
    const dailyActivity = await db.analytics.groupBy({
      by: ['createdAt'],
      where: {
        createdAt: { gte: startDate }
      },
      _count: { id: true },
      _sum: { tokensUsed: true }
    });

    return NextResponse.json({
      summary: {
        totalUsers,
        totalConversations,
        totalMessages,
        totalTokens
      },
      recentActivity: recentAnalytics,
      modelUsage,
      dailyActivity
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}

// POST create analytics entry
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const analytic = await db.analytics.create({
      data: {
        userId: body.userId,
        modelId: body.modelId,
        action: body.action,
        tokensUsed: body.tokensUsed || 0,
        metadata: body.metadata
      }
    });
    return NextResponse.json(analytic);
  } catch (error) {
    console.error('Error creating analytics:', error);
    return NextResponse.json({ error: 'Failed to create analytics' }, { status: 500 });
  }
}
