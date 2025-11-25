import { NextResponse } from 'next/server';
import { TransferService } from '@/lib/transferService';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { folderId } = body;

    const transferService = new TransferService();
    const logs = await transferService.transferAllFiles(folderId);

    const successCount = logs.filter(log => log.status === 'success').length;
    const errorCount = logs.filter(log => log.status === 'error').length;

    return NextResponse.json({
      success: true,
      summary: {
        total: logs.length,
        success: successCount,
        errors: errorCount,
      },
      logs,
    });
  } catch (error) {
    console.error('Erro em /api/transfer/all:', error.message);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}

// Timeout de 60 segundos para transferências
export const maxDuration = 60;

