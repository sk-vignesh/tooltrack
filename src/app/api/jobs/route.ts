import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: 'asc' } });
  return NextResponse.json(jobs);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const job = await prisma.job.create({ data: body });
  return NextResponse.json(job, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const { id, ...data } = await req.json();
  const job = await prisma.job.update({ where: { id }, data });
  return NextResponse.json(job);
}

export async function DELETE(req: NextRequest) {
  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  await prisma.job.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
