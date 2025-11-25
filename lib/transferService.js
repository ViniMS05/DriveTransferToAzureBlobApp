import { GoogleDriveService } from './driveService';
import { AzureBlobService } from './blobService';

export class TransferService {
  constructor() {
    this.driveService = new GoogleDriveService();
    this.blobService = new AzureBlobService();
  }

  async transferFile(fileId, fileName) {
    const transferLog = {
      fileName,
      fileId,
      status: 'pending',
      timestamp: new Date().toISOString(),
      error: null,
    };

    try {
      console.log(`Iniciando transferência: ${fileName}`);

      // Baixar arquivo do Google Drive
      const fileBuffer = await this.driveService.downloadFile(fileId);

      // Obter informações do arquivo
      const fileInfo = await this.driveService.getFileInfo(fileId);
      const contentType = fileInfo.mimeType || 'application/octet-stream';

      // Upload para Azure Blob Storage
      const uploadResult = await this.blobService.uploadFile(
        fileBuffer,
        fileName,
        contentType
      );

      transferLog.status = 'success';
      transferLog.url = uploadResult.url;
      transferLog.size = fileInfo.size || 'N/A';

      console.log(`Transferência concluída: ${fileName}`);

      return transferLog;
    } catch (error) {
      transferLog.status = 'error';
      transferLog.error = error.message;
      console.error(`Erro na transferência de ${fileName}: ${error.message}`);
      return transferLog;
    }
  }

  async transferAllFiles(folderId = null) {
    try {
      console.log('Iniciando transferência em lote');

      // Listar arquivos do Google Drive
      const files = await this.driveService.listFiles(folderId);

      if (!files || files.length === 0) {
        console.log('Nenhum arquivo encontrado para transferir');
        return [];
      }

      console.log(`Total de arquivos a transferir: ${files.length}`);

      // Transferir cada arquivo
      const transferLogs = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        console.log(`Transferindo ${i + 1} de ${files.length}`);
        const log = await this.transferFile(file.id, file.name);
        transferLogs.push(log);
      }

      // Resumo
      const successCount = transferLogs.filter(log => log.status === 'success').length;
      const errorCount = transferLogs.filter(log => log.status === 'error').length;

      console.log('Resumo da transferência');
      console.log(`Sucessos: ${successCount}`);
      console.log(`Erros: ${errorCount}`);
      console.log(`Total: ${transferLogs.length}`);

      return transferLogs;
    } catch (error) {
      console.error(`Erro na transferência em lote: ${error.message}`);
      throw error;
    }
  }

  async getSourceFiles(folderId = null) {
    return await this.driveService.listFiles(folderId);
  }

  async getDestinationFiles() {
    return await this.blobService.listBlobs();
  }
}

