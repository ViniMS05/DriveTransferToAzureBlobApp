import { NextResponse } from 'next/server';
import { TransferService } from '@/lib/transferService';

export async function GET() {
  try {
    const transferService = new TransferService();
    const files = await transferService.getDestinationFiles();

    return NextResponse.json({
      success: true,
      count: files.length,
      files,
    });
  } catch (error) {
    console.error('Erro em /api/destination/files:', error.message);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}

