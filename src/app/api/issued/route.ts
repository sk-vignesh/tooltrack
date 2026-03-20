import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  const issued = await prisma.issuedEquipment.findMany({ orderBy: { createdAt: 'asc' } });
  return NextResponse.json(issued);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const issued = await prisma.issuedEquipment.create({ data: body });
  return NextResponse.json(issued, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const { id, ...data } = await req.json();
  const issued = await prisma.issuedEquipment.update({ where: { id }, data });
  return NextResponse.json(issued);
}

export async function DELETE(req: NextRequest) {
  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  await prisma.issuedEquipment.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
