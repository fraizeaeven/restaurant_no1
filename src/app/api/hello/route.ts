import { NextResponse } from 'next/server';

export async function GET() {
  // Ini adalah Dapur (Backend).
  // Di sini kita boleh buat logik kira-kira, check password, atau bersembang dengan database.
  
  const data = {
    message: "Salam hangat dari Dapur Backend! 👨‍🍳🔥",
    status: "success",
    timestamp: new Date().toLocaleTimeString('ms-MY')
  };

  // Kita hantar makanan (data) ni kembali kepada pelayan/Frontend
  return NextResponse.json(data);
}
