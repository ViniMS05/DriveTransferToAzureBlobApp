'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Cloud, 
  HardDrive, 
  RefreshCw, 
  ArrowRight, 
  Download,
  Upload,
  Loader,
  Trash2
} from 'lucide-react';
import './page.css';

export default function Home() {
  const [sourceFiles, setSourceFiles] = useState([]);
  const [destinationFiles, setDestinationFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [transferring, setTransferring] = useState(false);

  useEffect(() => {
    loadFiles();
  }, []);

  const loadFiles = async () => {
    setLoading(true);
    try {
      const config = {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      };
      
      const [sourceRes, destRes] = await Promise.all([
        axios.get(`/api/source/files?t=${Date.now()}`, config),
        axios.get(`/api/destination/files?t=${Date.now()}`, config)
      ]);
      
      setSourceFiles(sourceRes.data.files || []);
      setDestinationFiles(destRes.data.files || []);
    } catch (error) {
      console.error('Erro ao carregar arquivos:', error);
      alert('Erro ao carregar arquivos: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const transferFile = async (fileId, fileName) => {
    setTransferring(true);
    try {
      await axios.post('/api/transfer/file', {
        fileId,
        fileName
      }, {
        headers: {
          'Cache-Control': 'no-cache'
        }
      });
      
      alert(`✓ ${fileName} transferido com sucesso!`);
      await loadFiles();
    } catch (error) {
      console.error('Erro na transferência:', error);
      alert(`✗ Erro ao transferir ${fileName}: ${error.response?.data?.error || error.message}`);
    } finally {
      setTransferring(false);
    }
  };

  const transferAllFiles = async () => {
    if (sourceFiles.length === 0) {
      alert('Nenhum arquivo disponível para transferir');
      return;
    }

    if (!window.confirm(`Deseja transferir todos os ${sourceFiles.length} arquivos?`)) {
      return;
    }

    setTransferring(true);
    
    try {
      const response = await axios.post('/api/transfer/all', {}, {
        headers: {
          'Cache-Control': 'no-cache'
        }
      });
      const { summary } = response.data;
      alert(`Transferência concluída!\n✓ Sucessos: ${summary.success}\n✗ Erros: ${summary.errors}`);
      await loadFiles();
    } catch (error) {
      console.error('Erro na transferência em lote:', error);
      alert('Erro na transferência: ' + (error.response?.data?.error || error.message));
    } finally {
      setTransferring(false);
    }
  };

  const deleteBlob = async (blobName) => {
    if (!window.confirm(`Deseja deletar "${blobName}"?`)) {
      return;
    }

    try {
      await axios.delete('/api/blob/delete', {
        data: { blobName },
        headers: {
          'Cache-Control': 'no-cache'
        }
      });
      alert('Arquivo deletado com sucesso!');
      await loadFiles();
    } catch (error) {
      console.error('Erro ao deletar:', error);
      alert('Erro ao deletar arquivo: ' + (error.response?.data?.error || error.message));
    }
  };

  const formatBytes = (bytes) => {
    if (!bytes || bytes === 'N/A') return 'N/A';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('pt-BR');
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>
            Transferência de Arquivos (Google Drive para Azure Blob Storage)
          </h1>
        </div>
      </header>

      <div className="container">
        <div className="actions">
          <button 
            className="btn btn-primary" 
            onClick={loadFiles} 
            disabled={loading}
          >
            <RefreshCw size={20} className={loading ? 'spin' : ''} />
            Atualizar
          </button>
          <button 
            className="btn btn-warning" 
            onClick={transferAllFiles}
            disabled={transferring || sourceFiles.length === 0}
          >
            {transferring ? <Loader size={20} className="spin" /> : <Upload size={20} />}
            Transferir Todos
          </button>
        </div>

        <div className="grid">
          <div className="card">
            <div className="card-header">
              <h2>
                <Download size={24} />
                Google Drive
              </h2>
              <span className="badge">{sourceFiles.length} arquivos</span>
            </div>
            <div className="file-list">
              {loading ? (
                <div className="loading">
                  <Loader className="spin" size={40} />
                  <p>Carregando...</p>
                </div>
              ) : sourceFiles.length === 0 ? (
                <div className="empty">
                  <p>Nenhum arquivo encontrado</p>
                </div>
              ) : (
                sourceFiles.map(file => (
                  <div key={file.id} className="file-item">
                    <div className="file-info">
                      <div className="file-name">{file.name}</div>
                      <div className="file-meta">
                        {formatBytes(file.size)} • {formatDate(file.modifiedTime)}
                      </div>
                    </div>
                    <button
                      className="btn-icon"
                      onClick={() => transferFile(file.id, file.name)}
                      disabled={transferring}
                      title="Transferir arquivo"
                    >
                      <ArrowRight size={20} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2>
                <HardDrive size={24} />
                Azure Blob Storage
              </h2>
              <span className="badge">{destinationFiles.length} arquivos</span>
            </div>
            <div className="file-list">
              {loading ? (
                <div className="loading">
                  <Loader className="spin" size={40} />
                  <p>Carregando...</p>
                </div>
              ) : destinationFiles.length === 0 ? (
                <div className="empty">
                  <p>Nenhum arquivo encontrado</p>
                </div>
              ) : (
                destinationFiles.map(file => (
                  <div key={file.name} className="file-item">
                    <div className="file-info">
                      <div className="file-name">{file.name}</div>
                      <div className="file-meta">
                        {formatBytes(file.size)} • {formatDate(file.lastModified)}
                      </div>
                    </div>
                    <button
                      className="btn-icon btn-danger"
                      onClick={() => deleteBlob(file.name)}
                      title="Deletar arquivo"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
