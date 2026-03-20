import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  const units = await prisma.siteUnit.findMany({
    include: { equipment: true },
    orderBy: { createdAt: 'asc' },
  });
  return NextResponse.json(units);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const unit = await prisma.siteUnit.create({ data: body });
  return NextResponse.json(unit, { status: 201 });
}
