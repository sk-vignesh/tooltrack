import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  const logs = await prisma.dailyToolLog.findMany({ orderBy: { date: 'desc' } });
  return NextResponse.json(logs);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const log = await prisma.dailyToolLog.create({ data: body });
  return NextResponse.json(log, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const { id, ...data } = await req.json();
  const log = await prisma.dailyToolLog.update({ where: { id }, data });
  return NextResponse.json(log);
}

export async function DELETE(req: NextRequest) {
  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  await prisma.dailyToolLog.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
