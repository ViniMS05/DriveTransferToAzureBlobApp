import { BlobServiceClient } from '@azure/storage-blob';

export class AzureBlobService {
  constructor() {
    this.connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
    this.containerName = process.env.AZURE_CONTAINER_NAME || 'drive-files';
    this.blobServiceClient = null;
    this.containerClient = null;
    this.initClient();
  }

  async initClient() {
    try {
      this.blobServiceClient = BlobServiceClient.fromConnectionString(
        this.connectionString
      );
      
      this.containerClient = this.blobServiceClient.getContainerClient(
        this.containerName
      );

      // Tentar criar o container se não existir
      try {
        await this.containerClient.createIfNotExists();
        console.log(`Azure Blob: Container '${this.containerName}' pronto`);
      } catch (error) {
        console.log(`Azure Blob: Container '${this.containerName}' já existe`);
      }

      console.log('Azure Blob Storage: Autenticação realizada');
    } catch (error) {
      console.error('Erro na autenticação do Azure Blob Storage:', error.message);
      throw error;
    }
  }

  async listBlobs() {
    try {
      const blobs = [];
      
      // Adicionar timestamp para forçar atualização
      const timestamp = Date.now();
      
      for await (const blob of this.containerClient.listBlobsFlat()) {
        blobs.push({
          name: blob.name,
          size: blob.properties.contentLength,
          lastModified: blob.properties.lastModified?.toISOString() || '',
          contentType: blob.properties.contentType || 'unknown',
          url: `${this.containerClient.url}/${blob.name}?t=${timestamp}`,
        });
      }

      console.log(`Azure Blob: ${blobs.length} arquivos encontrados`);
      return blobs;
    } catch (error) {
      console.error('Erro ao listar blobs:', error.message);
      throw error;
    }
  }

  async uploadFile(fileBuffer, fileName, contentType = 'application/octet-stream') {
    try {
      const blockBlobClient = this.containerClient.getBlockBlobClient(fileName);

      await blockBlobClient.uploadData(fileBuffer, {
        blobHTTPHeaders: {
          blobContentType: contentType,
          blobCacheControl: 'no-cache, no-store, must-revalidate',
        },
      });

      console.log(`Upload concluído: ${fileName}`);
      return {
        success: true,
        name: fileName,
        url: `${blockBlobClient.url}?t=${Date.now()}`,
      };
    } catch (error) {
      console.error(`Erro ao fazer upload de ${fileName}:`, error.message);
      throw error;
    }
  }

  async deleteBlob(blobName) {
    try {
      const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);
      await blockBlobClient.deleteIfExists();
      
      console.log(`Blob deletado: ${blobName}`);
      return true;
    } catch (error) {
      console.error(`Erro ao deletar blob ${blobName}:`, error.message);
      throw error;
    }
  }

  async getBlobInfo(blobName) {
    try {
      const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);
      const properties = await blockBlobClient.getProperties();

      return {
        name: blobName,
        size: properties.contentLength,
        lastModified: properties.lastModified?.toISOString() || '',
        contentType: properties.contentType || 'unknown',
        url: `${blockBlobClient.url}?t=${Date.now()}`,
      };
    } catch (error) {
      console.error('Erro ao obter informações do blob:', error.message);
      throw error;
    }
  }
}

