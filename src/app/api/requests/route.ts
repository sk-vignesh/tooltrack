import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  const raw = await prisma.equipmentRequest.findMany({ orderBy: { createdAt: 'asc' } });
  // Add virtual items[] for backwards compat with the frontend
  const requests = raw.map(r => ({
    ...r,
    items: [{ itemId: r.itemId, quantity: r.quantity, durationDays: 30 }],
  }));
  return NextResponse.json(requests);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const request = await prisma.equipmentRequest.create({ data: body });
  return NextResponse.json(request, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const { id, ...data } = await req.json();
  const request = await prisma.equipmentRequest.update({ where: { id }, data });
  return NextResponse.json(request);
}

export async function DELETE(req: NextRequest) {
  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  await prisma.equipmentRequest.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
