import { NextResponse } from 'next/server';
import { TransferService } from '@/lib/transferService';

export async function GET() {
  try {
    const transferService = new TransferService();
    const files = await transferService.getDestinationFiles();

    const response = NextResponse.json({
      success: true,
      count: files.length,
      files,
    });
    
    response.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    
    return response;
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

