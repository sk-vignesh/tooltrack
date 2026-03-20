import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  const items = await prisma.item.findMany({
    include: { components: true },
    orderBy: { createdAt: 'asc' },
  });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { components, ...data } = body;

  const item = await prisma.item.create({
    data: {
      ...data,
      components: components?.length ? {
        create: components.map((c: { itemId: string; quantity: number }) => ({
          itemId: c.itemId,
          quantity: c.quantity,
        })),
      } : undefined,
    },
    include: { components: true },
  });
  return NextResponse.json(item, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, components, ...data } = body;

  // Update components if assembly
  if (components !== undefined) {
    await prisma.itemComponent.deleteMany({ where: { assemblyId: id } });
    if (components.length > 0) {
      await prisma.itemComponent.createMany({
        data: components.map((c: { itemId: string; quantity: number }) => ({
          assemblyId: id,
          itemId: c.itemId,
          quantity: c.quantity,
        })),
      });
    }
  }

  const item = await prisma.item.update({
    where: { id },
    data,
    include: { components: true },
  });
  return NextResponse.json(item);
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  await prisma.item.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
