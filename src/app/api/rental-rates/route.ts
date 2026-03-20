import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  const rates = await prisma.rentalRate.findMany({ orderBy: { createdAt: 'asc' } });
  return NextResponse.json(rates);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const rate = await prisma.rentalRate.create({ data: body });
  return NextResponse.json(rate, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const { id, ...data } = await req.json();
  const rate = await prisma.rentalRate.update({ where: { id }, data });
  return NextResponse.json(rate);
}

export async function DELETE(req: NextRequest) {
  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  await prisma.rentalRate.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
