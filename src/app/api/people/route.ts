import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  const people = await prisma.person.findMany({ orderBy: { createdAt: 'asc' } });
  return NextResponse.json(people);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const person = await prisma.person.create({ data: body });
  return NextResponse.json(person, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const { id, ...data } = await req.json();
  const person = await prisma.person.update({ where: { id }, data });
  return NextResponse.json(person);
}

export async function DELETE(req: NextRequest) {
  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  await prisma.person.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
