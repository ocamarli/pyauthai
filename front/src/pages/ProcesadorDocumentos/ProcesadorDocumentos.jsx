import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  CircularProgress,
  Alert,
  Grid,
  Chip,
  Card,
  CardContent,
  useTheme,
  alpha,
  Tabs,
  Tab,
  ButtonGroup,
  Snackbar,
  Paper,
  Stack,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
  List,
  ListItem,
  ListItemText,
  Badge
} from '@mui/material';
import {
  Upload as UploadIcon,
  FolderOpen as FolderOpenIcon,
  Description as DescriptionIcon,
  Download as DownloadIcon,
  ContentCopy as ContentCopyIcon,
  Visibility as VisibilityIcon,
  Code as CodeIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  ExpandMore as ExpandMoreIcon,
  Security as SecurityIcon,
  Architecture as ArchitectureIcon,
  BugReport as BugReportIcon,
  Group as GroupIcon,
  Assignment as AssignmentIcon,
  Timeline as TimelineIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import axios from 'axios';

// Configuración de la API
const API_BASE_URL = 'http://127.0.0.1:5000/api/procesador-documentos';

// Servicio de Polling
class PollingProgressService {
  constructor() {
    this.activePolls = new Map();
  }

  startPolling(sessionId, onProgress, onComplete, onError) {
    if (this.activePolls.has(sessionId)) {
      this.stopPolling(sessionId);
    }

    console.log(`🚀 Iniciando polling para sesión: ${sessionId}`);
    
    const pollFunction = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/progreso/${sessionId}`, {
          timeout: 10000
        });

        const data = response.data;
        console.log('📊 Progreso recibido:', data);
        
        if (onProgress && data.progress !== undefined) {
          onProgress(data);
        }

        if (data.success !== undefined || data.progress >= 100 || data.completed) {
          console.log('✅ Procesamiento completado');
          this.stopPolling(sessionId);
          if (onComplete) {
            onComplete(data);
          }
          return;
        }

      } catch (error) {
        console.error('❌ Error en polling:', error);
        
        if (error.response?.status === 404) {
          this.stopPolling(sessionId);
          if (onError) {
            onError(new Error(`Sesión no encontrada: ${sessionId}`));
          }
          return;
        }

        if (error.code !== 'ECONNABORTED') {
          console.warn('⚠️ Error temporal en polling, continuando...');
        }
      }
    };

    pollFunction();
    const interval = setInterval(pollFunction, 2000);
    this.activePolls.set(sessionId, interval);

    return () => this.stopPolling(sessionId);
  }

  stopPolling(sessionId) {
    const interval = this.activePolls.get(sessionId);
    if (interval) {
      clearInterval(interval);
      this.activePolls.delete(sessionId);
      console.log(`⏹️ Polling detenido para sesión: ${sessionId}`);
    }
  }

  stopAll() {
    this.activePolls.forEach((interval, sessionId) => {
      clearInterval(interval);
      console.log(`⏹️ Polling detenido para sesión: ${sessionId}`);
    });
    this.activePolls.clear();
  }
}

const pollingService = new PollingProgressService();

// Componente de Progreso Mejorado
const AnalysisProgress = ({ progress, title, subtitle, isVisible, stats }) => {
  const theme = useTheme();
  
  if (!isVisible) return null;
  
  return (
    <Card sx={{ mb: 3, bgcolor: 'background.paper' }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6" sx={{ mb: 2 }}>{title || 'Procesando...'}</Typography>
          
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Box sx={{ width: '100%', mr: 1 }}>
              <Box 
                sx={{ 
                  height: 8, 
                  bgcolor: 'grey.300', 
                  borderRadius: 4,
                  overflow: 'hidden'
                }}
              >
                <Box
                  sx={{
                    height: '100%',
                    bgcolor: progress >= 100 ? 'success.main' : 'primary.main',
                    width: `${progress}%`,
                    transition: 'width 0.3s ease'
                  }}
                />
              </Box>
            </Box>
            <Typography variant="body2" sx={{ minWidth: 35 }}>
              {Math.round(progress)}%
            </Typography>
          </Box>
          
          <Typography variant="body2" color="text.secondary">
            {subtitle || 'Esto puede tomar algunos minutos...'}
          </Typography>

          {stats && (
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center', gap: 2 }}>
              {stats.gpu_enabled && (
                <Chip 
                  label="GPU Acelerado" 
                  color="success" 
                  size="small" 
                  icon={<CheckCircleIcon />}
                />
              )}
              {stats.ai_enabled && (
                <Chip 
                  label="Análisis Exhaustivo IA" 
                  color="primary" 
                  size="small" 
                  icon={<CheckCircleIcon />}
                />
              )}
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

// Componente de Estadísticas Enriquecidas
const EnhancedStatistics = ({ statistics }) => {
  if (!statistics) return null;

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <TimelineIcon color="primary" />
          Estadísticas del Análisis Exhaustivo
        </Typography>
        
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid item xs={6} md={3}>
            <Paper elevation={2} sx={{ p: 2, textAlign: 'center', bgcolor: 'primary.main', color: 'white' }}>
              <Typography variant="body2">Total Documentos</Typography>
              <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                {statistics.total_documents || 0}
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={6} md={3}>
            <Paper elevation={2} sx={{ p: 2, textAlign: 'center', bgcolor: 'success.main', color: 'white' }}>
              <Typography variant="body2">Con Análisis IA</Typography>
              <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                {statistics.documents_with_ai_analysis || 0}
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={6} md={3}>
            <Paper elevation={2} sx={{ p: 2, textAlign: 'center', bgcolor: 'info.main', color: 'white' }}>
              <Typography variant="body2">Procesador</Typography>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mt: 1 }}>
                {statistics.device_used || 'CPU'}
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={6} md={3}>
            <Paper elevation={2} sx={{ p: 2, textAlign: 'center', bgcolor: 'secondary.main', color: 'white' }}>
              <Typography variant="body2">Tiempo Total</Typography>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mt: 1 }}>
                {statistics.processing_time_total || 'N/A'}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        <Box sx={{ mt: 3 }}>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {statistics.gpu_accelerated && (
              <Chip 
                label="✅ GPU Acelerado" 
                color="success" 
                variant="outlined"
                size="small"
              />
            )}
            {statistics.ai_analyzed && (
              <Chip 
                label="🧠 Análisis Exhaustivo con IA" 
                color="primary" 
                variant="outlined"
                size="small"
              />
            )}
            <Chip 
              label={`📄 ${statistics.total_documents || 0} Documentos Procesados`}
              variant="outlined"
              size="small"
            />
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
};

// Componente Visor de Contenido Mejorado
const ContentViewer = ({ content, title, filename, statistics }) => {
  const theme = useTheme();
  const [viewMode, setViewMode] = useState(0);
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'info' });
  const [expandedSection, setExpandedSection] = useState(false);

  const showNotification = (message, severity = 'info') => {
    setNotification({ open: true, message, severity });
  };

  const handleCloseNotification = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  const downloadAsMarkdown = () => {
    if (!content) {
      showNotification('No hay contenido para descargar', 'warning');
      return;
    }
    
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || `propuesta_tecnica_${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('✅ Archivo Markdown descargado', 'success');
  };

  const downloadWord = () => {
    if (!content) {
      showNotification('No hay contenido para descargar', 'warning');
      return;
    }
    
    // Convertir markdown a HTML mejorado para Word
    const htmlContent = content
      .replace(/^# (.+)$/gm, '<h1>$1</h1>')
      .replace(/^## (.+)$/gm, '<h2>$1</h2>')
      .replace(/^### (.+)$/gm, '<h3>$1</h3>')
      .replace(/^#### (.+)$/gm, '<h4>$1</h4>')
      .replace(/^\* (.+)$/gm, '<li>$1</li>')
      .replace(/^- (.+)$/gm, '<li>$1</li>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code>$1</code>')
      .replace(/\n\n/g, '</p><p>');
    
    const wordContent = `
      <!DOCTYPE html>
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'>
      <head>
        <meta charset="utf-8">
        <title>${title || 'Propuesta Técnica'}</title>
        <style>
          body { 
            font-family: 'Calibri', 'Arial', sans-serif; 
            margin: 40px; 
            line-height: 1.6; 
            color: #333;
            font-size: 11pt;
          }
          h1 { 
            color: #2c3e50; 
            border-bottom: 3px solid #3498db; 
            padding-bottom: 15px; 
            page-break-before: always;
            font-size: 24pt;
            margin-top: 30px;
          }
          h2 { 
            color: #34495e; 
            margin-top: 30px; 
            border-bottom: 2px solid #95a5a6;
            padding-bottom: 10px;
            font-size: 18pt;
          }
          h3 { 
            color: #7f8c8d; 
            margin-top: 20px;
            font-size: 14pt;
          }
          h4 {
            color: #95a5a6;
            margin-top: 15px;
            font-size: 12pt;
          }
          p { margin: 10px 0; }
          code { 
            background-color: #f8f9fa; 
            padding: 3px 6px; 
            border-radius: 4px; 
            font-family: 'Consolas', 'Courier New', monospace;
            font-size: 10pt;
          }
          pre { 
            background-color: #f8f9fa; 
            padding: 20px; 
            border-radius: 6px; 
            border-left: 5px solid #3498db;
            overflow-x: auto;
            font-family: 'Consolas', 'Courier New', monospace;
            font-size: 9pt;
          }
          table { 
            border-collapse: collapse; 
            width: 100%; 
            margin: 25px 0;
            font-size: 10pt;
          }
          th, td { 
            border: 1px solid #ddd; 
            padding: 12px 15px; 
            text-align: left; 
          }
          th { 
            background-color: #3498db; 
            color: white;
            font-weight: bold; 
          }
          tr:nth-child(even) { background-color: #f8f9fa; }
          tr:hover { background-color: #e8f4f8; }
          ul, ol { margin: 15px 0; padding-left: 30px; }
          li { margin: 8px 0; }
          strong { color: #2c3e50; font-weight: 600; }
          em { color: #7f8c8d; font-style: italic; }
          hr { 
            border: none; 
            border-top: 2px solid #ecf0f1; 
            margin: 30px 0; 
          }
          .footer {
            margin-top: 50px;
            padding-top: 20px;
            border-top: 2px solid #ecf0f1;
            text-align: center;
            color: #95a5a6;
            font-size: 9pt;
          }
          @page {
            size: A4;
            margin: 2cm;
          }
        </style>
      </head>
      <body>
        ${htmlContent}
        <div class="footer">
          <p>Documento generado por bSide - Procesador Inteligente de Documentación</p>
          <p>${new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </body>
      </html>
    `;
    
    const blob = new Blob([wordContent], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = (filename || 'propuesta_tecnica').replace('.md', '.doc');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('✅ Archivo Word descargado', 'success');
  };

  const copyToClipboard = async () => {
    if (!content) {
      showNotification('No hay contenido para copiar', 'warning');
      return;
    }

    try {
      await navigator.clipboard.writeText(content);
      showNotification('✅ Contenido copiado al portapapeles', 'success');
    } catch (err) {
      showNotification('❌ Error al copiar al portapapeles', 'error');
    }
  };

  // Analizar contenido para mostrar secciones principales
  const analyzeSections = () => {
    if (!content) return [];
    
    const sections = [];
    const lines = content.split('\n');
    
    lines.forEach((line, index) => {
      if (line.startsWith('# ')) {
        sections.push({
          level: 1,
          title: line.replace('# ', ''),
          line: index
        });
      } else if (line.startsWith('## ')) {
        sections.push({
          level: 2,
          title: line.replace('## ', ''),
          line: index
        });
      }
    });
    
    return sections;
  };

  const sections = analyzeSections();

  // Contar elementos importantes
  const countElements = () => {
    if (!content) return {};
    
    return {
      historias_usuario: (content.match(/HU\d+/g) || []).length,
      historias_tecnicas: (content.match(/HT\d+/g) || []).length,
      criterios_aceptacion: (content.match(/\*\*CA\d+\*\*/g) || []).length,
      componentes: (content.match(/`[A-Z][a-z]+\.[A-Z]+`/g) || []).length,
      tablas: (content.match(/\|.*\|.*\|/g) || []).length / 3, // Aproximado
      palabras: content.split(/\s+/).length,
      lineas: content.split('\n').length
    };
  };

  const elements = countElements();

  return (
    <Box>
      {/* Header con acciones */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AssignmentIcon color="primary" />
          {title}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            startIcon={<ContentCopyIcon />}
            onClick={copyToClipboard}
            size="small"
          >
            Copiar
          </Button>
          <ButtonGroup variant="outlined" size="small">
            <Button startIcon={<DownloadIcon />} onClick={downloadAsMarkdown}>
              Markdown
            </Button>
            <Button startIcon={<DescriptionIcon />} onClick={downloadWord}>
              Word
            </Button>
          </ButtonGroup>
        </Box>
      </Box>

      {/* Estadísticas del documento */}
      <Card variant="outlined" sx={{ mb: 2, bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
        <CardContent>
          <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold' }}>
            📊 Análisis del Documento
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={4} md={2}>
              <Typography variant="caption" color="text.secondary">Líneas</Typography>
              <Typography variant="h6">{elements.lineas?.toLocaleString() || 0}</Typography>
            </Grid>
            <Grid item xs={6} sm={4} md={2}>
              <Typography variant="caption" color="text.secondary">Palabras</Typography>
              <Typography variant="h6">{elements.palabras?.toLocaleString() || 0}</Typography>
            </Grid>
            {elements.historias_usuario > 0 && (
              <Grid item xs={6} sm={4} md={2}>
                <Typography variant="caption" color="text.secondary">Historias Usuario</Typography>
                <Typography variant="h6" color="primary.main">{elements.historias_usuario}</Typography>
              </Grid>
            )}
            {elements.historias_tecnicas > 0 && (
              <Grid item xs={6} sm={4} md={2}>
                <Typography variant="caption" color="text.secondary">Historias Técnicas</Typography>
                <Typography variant="h6" color="secondary.main">{elements.historias_tecnicas}</Typography>
              </Grid>
            )}
            {elements.criterios_aceptacion > 0 && (
              <Grid item xs={6} sm={4} md={2}>
                <Typography variant="caption" color="text.secondary">Criterios Acept.</Typography>
                <Typography variant="h6" color="success.main">{elements.criterios_aceptacion}</Typography>
              </Grid>
            )}
            {elements.tablas > 0 && (
              <Grid item xs={6} sm={4} md={2}>
                <Typography variant="caption" color="text.secondary">Tablas</Typography>
                <Typography variant="h6" color="info.main">{Math.round(elements.tablas)}</Typography>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>

      {/* Índice de secciones (solo si hay muchas) */}
      {sections.length > 5 && (
        <Accordion sx={{ mb: 2 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography sx={{ fontWeight: 'bold' }}>
              📑 Índice de Contenido ({sections.filter(s => s.level === 1).length} secciones principales)
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <List dense>
              {sections.filter(s => s.level === 1).map((section, index) => (
                <ListItem key={index}>
                  <ListItemText 
                    primary={section.title}
                    secondary={`Línea ${section.line}`}
                  />
                </ListItem>
              ))}
            </List>
          </AccordionDetails>
        </Accordion>
      )}
      
      {/* Tabs de visualización */}
      <Tabs value={viewMode} onChange={(e, val) => setViewMode(val)} sx={{ mb: 2 }}>
        <Tab icon={<VisibilityIcon />} label="Vista Renderizada" iconPosition="start" />
        <Tab icon={<CodeIcon />} label="Código Markdown" iconPosition="start" />
      </Tabs>
      
      {/* Contenido */}
      {viewMode === 0 ? (
        <Paper 
          variant="outlined" 
          sx={{ 
            p: 4, 
            maxHeight: '800px', 
            overflow: 'auto',
            '& h1': { 
              color: 'primary.main', 
              borderBottom: '2px solid',
              borderColor: 'primary.main',
              paddingBottom: 1,
              marginTop: 4,
              marginBottom: 2
            },
            '& h2': { 
              color: 'text.primary', 
              marginTop: 3,
              marginBottom: 1.5
            },
            '& h3': { 
              color: 'text.secondary',
              marginTop: 2,
              marginBottom: 1
            },
            '& table': {
              borderCollapse: 'collapse',
              width: '100%',
              marginTop: 2,
              marginBottom: 2
            },
            '& th': {
              backgroundColor: 'primary.main',
              color: 'white',
              padding: 1.5,
              textAlign: 'left',
              fontWeight: 'bold'
            },
            '& td': {
              padding: 1.5,
              borderBottom: '1px solid',
              borderColor: 'divider'
            },
            '& tr:hover': {
              backgroundColor: alpha(theme.palette.primary.main, 0.05)
            },
            '& code': {
              backgroundColor: alpha(theme.palette.primary.main, 0.1),
              padding: '2px 6px',
              borderRadius: 1,
              fontFamily: 'monospace',
              fontSize: '0.875rem'
            },
            '& pre': {
              backgroundColor: alpha(theme.palette.grey[500], 0.1),
              padding: 2,
              borderRadius: 1,
              overflow: 'auto',
              '& code': {
                backgroundColor: 'transparent',
                padding: 0
              }
            }
          }}
        >
          <Markdown remarkPlugins={[remarkGfm]}>{content}</Markdown>
        </Paper>
      ) : (
        <TextField
          fullWidth
          multiline
          rows={25}
          value={content}
          variant="outlined"
          InputProps={{ 
            readOnly: true, 
            style: { 
              fontFamily: '"Fira Code", "Consolas", "Monaco", monospace', 
              fontSize: '0.875rem',
              lineHeight: 1.6
            } 
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              backgroundColor: alpha(theme.palette.grey[500], 0.05)
            }
          }}
        />
      )}

      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseNotification} severity={notification.severity}>
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

// Componente Principal
const ProcesadorDocumentos = () => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [projectName, setProjectName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [consolidatedMarkdown, setConsolidatedMarkdown] = useState('');
  const [statistics, setStatistics] = useState(null);
  
  const [sessionId, setSessionId] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [progressTitle, setProgressTitle] = useState('');
  const [progressSubtitle, setProgressSubtitle] = useState('');
  const [progressStats, setProgressStats] = useState(null);

  const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'doc', 'pptx', 'ppt', 'png',,'drawio', 'xml', 'html', 'htm', 'xlsx', 'xls', 'csv', 'txt', 'md'];

  const isAllowedFile = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    return ALLOWED_EXTENSIONS.includes(ext);
  };

  const handleFolderSelect = (event) => {
    const files = Array.from(event.target.files);
    
    if (files.length === 0) {
      setError('No se seleccionaron archivos');
      return;
    }

    const validFiles = files.filter(file => isAllowedFile(file.name));
    
    if (validFiles.length === 0) {
      setError('No se encontraron documentos procesables en los archivos seleccionados');
      return;
    }

    setSelectedFiles(validFiles);
    setError(null);

    if (!projectName && validFiles.length > 0) {
      if (validFiles[0].webkitRelativePath) {
        const rootFolder = validFiles[0].webkitRelativePath.split('/')[0];
        setProjectName(rootFolder);
      } else {
        setProjectName(`Proyecto ${new Date().toISOString().split('T')[0]}`);
      }
    }
  };

  const createZipFromFiles = async (files) => {
    try {
      console.log('📦 Creando ZIP con', files.length, 'archivos...');
      
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        if (!file || !(file instanceof File)) {
          console.warn(`⚠️ Archivo inválido en índice ${i}`);
          continue;
        }
        
        try {
          const relativePath = file.webkitRelativePath || file.name;
          console.log(`  [${i+1}/${files.length}] Agregando: ${relativePath}`);
          
          const arrayBuffer = await file.arrayBuffer();
          zip.file(relativePath, arrayBuffer);
          
        } catch (readError) {
          console.error(`❌ Error leyendo ${file.name}:`, readError);
        }
      }

      console.log('🔄 Generando blob ZIP...');
      const zipBlob = await zip.generateAsync({ 
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 }
      });
      
      console.log(`✅ ZIP generado: ${zipBlob.size} bytes`);
      return zipBlob;
      
    } catch (error) {
      console.error('❌ Error en createZipFromFiles:', error);
      throw error;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('🚀 Iniciando procesamiento EXHAUSTIVO...');
    
    if (selectedFiles.length === 0) {
      setError('Por favor, selecciona documentos para procesar');
      return;
    }

    if (!projectName.trim()) {
      setError('Por favor, ingresa un nombre para el proyecto');
      return;
    }

    const analysisSessionId = `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setSessionId(analysisSessionId);
    
    console.log('📝 Session ID:', analysisSessionId);
    
    setLoading(true);
    setIsAnalyzing(true);
    setError(null);
    setConsolidatedMarkdown('');
    setStatistics(null);
    
    setProgressPercent(1);
    setProgressTitle(`Iniciando análisis exhaustivo: ${projectName}`);
    setProgressSubtitle('Preparando documentos para análisis detallado...');

    try {
      console.log('📦 Creando ZIP...');
      const zipBlob = await createZipFromFiles(selectedFiles);
      
      const formData = new FormData();
      formData.append('zip_file', zipBlob, `${projectName.trim()}.zip`);
      formData.append('project_name', projectName.trim());
      formData.append('session_id', analysisSessionId);
      formData.append('enable_ai', 'true'); // Siempre habilitar IA con análisis exhaustivo
      
      console.log('📤 Enviando al servidor para análisis exhaustivo...');
      
      setProgressPercent(3);
      setProgressSubtitle('Enviando archivos al servidor...');
      
      const response = await axios.post(`${API_BASE_URL}/procesar`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000
      });

      console.log('📨 Respuesta del servidor:', response.status, response.data);

      if (response.status === 202 && response.data.session_id) {
        console.log('⏳ Iniciando polling para procesamiento exhaustivo asíncrono');
        
        pollingService.startPolling(
          analysisSessionId,
          (progressData) => {
            console.log('📊 Actualización de progreso:', progressData);
            setProgressPercent(progressData.progress || 0);
            setProgressTitle(progressData.title || 'Procesando documentos con análisis exhaustivo...');
            setProgressSubtitle(progressData.subtitle || '');
            setProgressStats({
              gpu_enabled: progressData.gpu_enabled,
              ai_enabled: progressData.ai_enabled
            });
          },
          (finalData) => {
            console.log('✅ Procesamiento exhaustivo completado:', finalData);
            
            if (finalData.success && finalData.consolidated_markdown) {
              setConsolidatedMarkdown(finalData.consolidated_markdown);
              setStatistics(finalData.statistics || {});
              setProgressPercent(100);
              setProgressTitle('Análisis exhaustivo completado');
              setProgressSubtitle('¡Propuesta técnica detallada generada exitosamente!');
              
              setTimeout(() => {
                setIsAnalyzing(false);
                setLoading(false);
              }, 1500);
            } else if (finalData.error) {
              setError(finalData.error);
              setIsAnalyzing(false);
              setLoading(false);
            }
          },
          (error) => {
            console.error('❌ Error en polling:', error);
            setError(`Error monitoreando el progreso: ${error.message}`);
            setIsAnalyzing(false);
            setLoading(false);
          }
        );
      } else if (response.data.success && response.data.consolidated_markdown) {
        console.log('✅ Procesamiento inmediato exitoso');
        setConsolidatedMarkdown(response.data.consolidated_markdown);
        setStatistics(response.data.statistics || {});
        setProgressPercent(100);
        setIsAnalyzing(false);
        setLoading(false);
      } else {
        throw new Error(response.data.error || 'Respuesta inesperada del servidor');
      }
      
    } catch (err) {
      console.error('❌ Error completo:', err);
      
      pollingService.stopPolling(analysisSessionId);
      
      let errorMessage = 'Error procesando documentos';
      
      if (err.code === 'ERR_NETWORK' || err.code === 'ECONNREFUSED') {
        errorMessage = '❌ No se puede conectar al servidor. Verifica que el backend esté corriendo en http://localhost:5000';
      } else if (err.response?.status === 404) {
        errorMessage = '❌ Endpoint no encontrado. Verifica la configuración del backend.';
      } else if (err.response?.status === 500) {
        errorMessage = `❌ Error del servidor: ${err.response.data?.error || 'Error interno'}`;
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      setIsAnalyzing(false);
      setLoading(false);
    }
  };

  const clearSelection = () => {
    pollingService.stopAll();
    setSelectedFiles([]);
    setProjectName('');
    setError(null);
    setIsAnalyzing(false);
    setProgressPercent(0);
    setConsolidatedMarkdown('');
    setStatistics(null);
    setSessionId(null);
  };

  useEffect(() => {
    return () => pollingService.stopAll();
  }, []);

  useEffect(() => {
    const checkBackend = async () => {
      try {
        console.log('🏥 Verificando backend...');
        const response = await axios.get(`${API_BASE_URL}/health`, { timeout: 5000 });
        console.log('✅ Backend disponible:', response.data);
        
        if (!response.data.docling_available) {
          console.warn('⚠️ Docling no disponible');
          setError('⚠️ Advertencia: Docling no está instalado. Instala con: pip install docling');
        }
        
        if (!response.data.ai_analysis?.available) {
          console.warn('⚠️ Análisis IA no disponible');
          setError('⚠️ Advertencia: Análisis con IA no disponible. Verifica configuración de Azure OpenAI.');
        }
      } catch (error) {
        console.error('❌ Error verificando backend:', error);
        if (error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED') {
          setError('⚠️ No se puede conectar al backend. Verifica que esté corriendo en http://localhost:5000');
        }
      }
    };
    
    checkBackend();
  }, []);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: isDarkMode 
          ? `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
        p: 3
      }}
    >
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
          <ArchitectureIcon fontSize="large" color="primary" />
          Procesador Inteligente de Documentación
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
          Análisis Exhaustivo con IA - Convierte tus documentos en propuestas técnicas profesionales
        </Typography>
        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          <Chip 
            icon={<CheckCircleIcon />} 
            label="8,000 caracteres por documento" 
            size="small" 
            color="primary"
            variant="outlined"
          />
          <Chip 
            icon={<CheckCircleIcon />} 
            label="20+ secciones JSON extraídas" 
            size="small" 
            color="success"
            variant="outlined"
          />
          <Chip 
            icon={<CheckCircleIcon />} 
            label="Criterios de Aceptación completos" 
            size="small" 
            color="secondary"
            variant="outlined"
          />
        </Stack>
      </Box>

      <AnalysisProgress 
        progress={progressPercent}
        title={progressTitle}
        subtitle={progressSubtitle}
        isVisible={isAnalyzing}
        stats={progressStats}
      />

      <Card sx={{ mb: 4 }}>
        <CardContent sx={{ p: 4 }}>
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Nombre del proyecto"
              variant="outlined"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Mi Proyecto de Software"
              required
              disabled={loading}
              sx={{ mb: 3 }}
            />

            <Card
              sx={{
                border: `2px dashed ${alpha(theme.palette.primary.main, 0.3)}`,
                borderRadius: 2,
                p: 4,
                textAlign: 'center',
                mb: 3,
                bgcolor: alpha(theme.palette.primary.main, 0.02)
              }}
            >
              <UploadIcon sx={{ fontSize: 56, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
                Seleccionar Archivos o Carpeta
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Sube PDF, DOCX, PPTX, Draw.io, Excel, y más
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 3, display: 'block' }}>
                ✨ Con análisis exhaustivo: Historias de Usuario, Técnicas, Arquitectura, Seguridad, Matriz de Impacto
              </Typography>
              
              <Stack direction="row" spacing={2} justifyContent="center">
                <Button
                  variant="contained"
                  component="label"
                  startIcon={<UploadIcon />}
                  size="large"
                  disabled={loading}
                >
                  Seleccionar Archivos
                  <input
                    type="file"
                    hidden
                    multiple
                    accept=".pdf,.docx,.doc,.pptx,.ppt,.png,.drawio,.xml,.html,.htm,.xlsx,.xls,.csv,.txt,.md"
                    onChange={handleFolderSelect}
                    disabled={loading}
                  />
                </Button>
                
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<FolderOpenIcon />}
                  size="large"
                  disabled={loading}
                >
                  Seleccionar Carpeta
                  <input
                    type="file"
                    hidden
                    webkitdirectory=""
                    directory=""
                    mozdirectory=""
                    multiple
                    onChange={handleFolderSelect}
                    disabled={loading}
                  />
                </Button>
              </Stack>
            </Card>

            {selectedFiles.length > 0 && (
              <Card variant="outlined" sx={{ mb: 3, bgcolor: alpha(theme.palette.success.main, 0.05) }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, alignItems: 'center' }}>
                    <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CheckCircleIcon color="success" />
                      {selectedFiles.length} archivo(s) seleccionado(s)
                    </Typography>
                    <Button
                      variant="outlined"
                      startIcon={<DeleteIcon />}
                      onClick={clearSelection}
                      size="small"
                      disabled={loading}
                      color="error"
                    >
                      Limpiar
                    </Button>
                  </Box>
                  <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
                    {selectedFiles.slice(0, 15).map((file, idx) => {
                      const ext = file.name.split('.').pop().toLowerCase();
                      let color = 'default';
                      if (['pdf'].includes(ext)) color = 'error';
                      else if (['docx', 'doc'].includes(ext)) color = 'primary';
                      else if (['pptx', 'ppt'].includes(ext)) color = 'warning';
                      else if (['xlsx', 'xls'].includes(ext)) color = 'success';
                      
                      return (
                        <Chip 
                          key={idx} 
                          label={file.name} 
                          size="small" 
                          color={color}
                          icon={<DescriptionIcon />}
                        />
                      );
                    })}
                    {selectedFiles.length > 15 && (
                      <Chip 
                        label={`+${selectedFiles.length - 15} más`} 
                        size="small" 
                        color="primary" 
                        variant="outlined"
                      />
                    )}
                  </Stack>
                </CardContent>
              </Card>
            )}

            <Button
              variant="contained"
              color="primary"
              size="large"
              type="submit"
              disabled={loading || selectedFiles.length === 0}
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <CheckCircleIcon />}
              fullWidth
              sx={{ 
                py: 2.5,
                fontSize: '1.1rem',
                fontWeight: 'bold',
                boxShadow: 4,
                '&:hover': {
                  boxShadow: 8
                }
              }}
            >
              {loading ? 'Procesando con Análisis Exhaustivo...' : `🚀 Procesar ${selectedFiles.length} archivo(s) con IA`}
            </Button>
            
            {!loading && selectedFiles.length > 0 && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', textAlign: 'center' }}>
                ⚡ Análisis exhaustivo: ~{Math.round(selectedFiles.length * 0.5)} min | 
                📊 Extracción de 20+ secciones por documento |
                🧠 Criterios de Aceptación completos (30-80+ palabras)
              </Typography>
            )}
          </Box>
        </CardContent>
      </Card>

      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 3 }} 
          onClose={() => setError(null)}
          icon={<WarningIcon />}
        >
          {error}
        </Alert>
      )}

      {!loading && consolidatedMarkdown && (
        <Box>
          <EnhancedStatistics statistics={statistics} />

          <Card>
            <CardContent sx={{ p: 4 }}>
              <ContentViewer
                content={consolidatedMarkdown}
                title="Propuesta Técnica Detallada"
                filename={`propuesta_tecnica_${projectName || 'proyecto'}.md`}
                statistics={statistics}
              />
            </CardContent>
          </Card>
        </Box>
      )}
    </Box>
  );
};

export default ProcesadorDocumentos;