import { NextResponse } from 'next/server';
import { TransferService } from '@/lib/transferService';

export async function POST(request) {
  try {
    const body = await request.json();
    const { fileId, fileName } = body;

    if (!fileId || !fileName) {
      return NextResponse.json(
        {
          success: false,
          error: 'fileId e fileName são obrigatórios',
        },
        { status: 400 }
      );
    }

    const transferService = new TransferService();
    const log = await transferService.transferFile(fileId, fileName);

    if (log.status === 'success') {
      return NextResponse.json({
        success: true,
        log,
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          log,
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Erro em /api/transfer/file:', error.message);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}

