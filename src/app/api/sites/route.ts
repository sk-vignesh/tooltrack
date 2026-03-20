import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  const sites = await prisma.customerSite.findMany({
    include: {
      areas: {
        include: {
          units: {
            include: { equipment: true },
          },
        },
      },
    },
    orderBy: { createdAt: 'asc' },
  });
  return NextResponse.json(sites);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const site = await prisma.customerSite.create({ data: body });
  return NextResponse.json(site, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const { id, ...data } = await req.json();
  const site = await prisma.customerSite.update({ where: { id }, data });
  return NextResponse.json(site);
}

export async function DELETE(req: NextRequest) {
  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  await prisma.customerSite.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
