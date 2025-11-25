import { NextResponse } from 'next/server';
import { AzureBlobService } from '@/lib/blobService';

export async function DELETE(request) {
  try {
    const body = await request.json();
    const { blobName } = body;

    if (!blobName) {
      return NextResponse.json(
        {
          success: false,
          error: 'blobName é obrigatório',
        },
        { status: 400 }
      );
    }

    const blobService = new AzureBlobService();
    const result = await blobService.deleteBlob(blobName);

    return NextResponse.json({
      success: result,
      message: result
        ? `Blob ${blobName} deletado com sucesso`
        : 'Blob não encontrado',
    });
  } catch (error) {
    console.error('Erro em /api/blob/delete:', error.message);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}

