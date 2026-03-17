import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET active theme
export async function GET() {
  try {
    const activeTheme = await db.themeConfig.findFirst({
      where: { isActive: true }
    });

    if (!activeTheme) {
      // Return default theme
      return NextResponse.json({
        name: 'Default',
        primaryColor: '#10b981',
        accentColor: '#8b5cf6',
        backgroundColor: '#0f172a',
        textColor: '#f8fafc',
        borderRadius: '0.75rem',
        fontFamily: 'Inter'
      });
    }

    return NextResponse.json(activeTheme);
  } catch (error) {
    console.error('Error fetching theme:', error);
    return NextResponse.json({ error: 'Failed to fetch theme' }, { status: 500 });
  }
}

// PUT update theme
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    // Deactivate all themes
    await db.themeConfig.updateMany({
      where: { isActive: true },
      data: { isActive: false }
    });

    // Create or update theme
    const theme = await db.themeConfig.upsert({
      where: { name: body.name || 'Custom' },
      update: {
        primaryColor: body.primaryColor,
        accentColor: body.accentColor,
        backgroundColor: body.backgroundColor,
        textColor: body.textColor,
        borderRadius: body.borderRadius,
        fontFamily: body.fontFamily,
        isActive: true
      },
      create: {
        name: body.name || 'Custom',
        primaryColor: body.primaryColor,
        accentColor: body.accentColor,
        backgroundColor: body.backgroundColor,
        textColor: body.textColor,
        borderRadius: body.borderRadius,
        fontFamily: body.fontFamily,
        isActive: true
      }
    });

    return NextResponse.json(theme);
  } catch (error) {
    console.error('Error updating theme:', error);
    return NextResponse.json({ error: 'Failed to update theme' }, { status: 500 });
  }
}
