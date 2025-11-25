import { google } from 'googleapis';

export class GoogleDriveService {
  constructor() {
    this.auth = null;
    this.drive = null;
    this.initAuth();
  }

  initAuth() {
    try {
      const credentials = JSON.parse(process.env.GOOGLE_CREDENTIALS_JSON || '{}');
      
      this.auth = new google.auth.GoogleAuth({
        credentials,
        scopes: ['https://www.googleapis.com/auth/drive.readonly'],
      });

      this.drive = google.drive({ version: 'v3', auth: this.auth });
      console.log('Google Drive: Autenticação realizada');
    } catch (error) {
      console.error('Erro na autenticação do Google Drive:', error.message);
      throw error;
    }
  }

  async listFiles(folderId = null) {
    try {
      const targetFolderId = folderId || process.env.GOOGLE_DRIVE_FOLDER_ID;
      
      const query = targetFolderId 
        ? `'${targetFolderId}' in parents and trashed=false`
        : 'trashed=false';

      const response = await this.drive.files.list({
        q: query,
        pageSize: 100,
        fields: 'files(id, name, mimeType, size, modifiedTime, webViewLink)',
      });

      const files = response.data.files || [];
      
      // Filtrar pastas
      const filteredFiles = files.filter(
        file => file.mimeType !== 'application/vnd.google-apps.folder'
      );

      console.log(`Google Drive: ${filteredFiles.length} arquivos encontrados`);
      return filteredFiles;
    } catch (error) {
      console.error('Erro ao listar arquivos do Google Drive:', error.message);
      throw error;
    }
  }

  async downloadFile(fileId) {
    try {
      const response = await this.drive.files.get(
        { fileId, alt: 'media' },
        { responseType: 'arraybuffer' }
      );

      console.log(`Download concluído: ${fileId}`);
      return Buffer.from(response.data);
    } catch (error) {
      console.error(`Erro ao baixar arquivo ${fileId}:`, error.message);
      throw error;
    }
  }

  async getFileInfo(fileId) {
    try {
      const response = await this.drive.files.get({
        fileId,
        fields: 'id, name, mimeType, size, modifiedTime',
      });

      return response.data;
    } catch (error) {
      console.error('Erro ao obter informações do arquivo:', error.message);
      throw error;
    }
  }
}

