import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// TUKANG MASAK BACA BUKU REKOD (GET)
export async function GET() {
  // Arahkan Prisma ambil semua Order dari peti sejuk, susun dari yang terbaru
  const orders = await prisma.order.findMany({
    where: { isCompleted: false },
    orderBy: { createdAt: 'asc' } // Susun yang lama di atas
  });
  return NextResponse.json(orders);
}

// TUKANG MASAK TERIMA PESANAN BARU (POST)
export async function POST(request: Request) {
  const body = await request.json();
  
  // Arahkan Prisma cipta rekod baru dalam peti sejuk
  const newOrder = await prisma.order.create({
    data: {
      tableNo: body.tableNo,
      customer: body.customer,
      foodItem: body.foodItem,
    }
  });

  return NextResponse.json(newOrder);
}

// TUKANG MASAK KEMASKINI PESANAN (PUT)
export async function PUT(request: Request) {
  const body = await request.json();
  
  // Arahkan Prisma cari pesanan berdasarkan ID dan tukar status
  const updatedOrder = await prisma.order.update({
    where: { id: body.id },
    data: { isCompleted: true }
  });

  return NextResponse.json(updatedOrder);
}
