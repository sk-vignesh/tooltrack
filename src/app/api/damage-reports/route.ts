import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  const reports = await prisma.damageReport.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json(reports);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const report = await prisma.damageReport.create({ data: body });
  return NextResponse.json(report, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const { id, ...data } = await req.json();
  const report = await prisma.damageReport.update({ where: { id }, data });
  return NextResponse.json(report);
}

export async function DELETE(req: NextRequest) {
  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  await prisma.damageReport.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
