import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  CircularProgress,
  Alert,
  Grid,
  Chip,
  Stack,
  Card,
  CardContent,
  useTheme,
  alpha,
  Divider,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
  ButtonGroup,
  Snackbar,
  Paper
} from '@mui/material';
import {
  Memory as MemoryIcon,
  Delete as DeleteIcon,
  Upload as UploadIcon,
  AccountTree as SchemaIcon,
  Engineering as EngineeringIcon,
  Security as SecurityIcon,
  Build as BuildIcon,
  Code as CodeIcon,
  FolderOpen as FolderOpenIcon,
  IntegrationInstructions as IntegrationInstructionsIcon,
  Analytics as AnalyticsIcon,
  Timeline as TimelineIcon,
  BugReport as BugReportIcon,
  LibraryBooks as LibraryBooksIcon,
  Speed as SpeedIcon,
  CheckCircle as CheckCircleIcon,
  Wifi as WifiIcon,
  WifiOff as WifiOffIcon,
  Cloud as CloudIcon,
  Refresh as RefreshIcon,
  Poll as PollIcon,
  Visibility as VisibilityIcon,
  Download as DownloadIcon,
  ContentCopy as ContentCopyIcon,
  Description as DescriptionIcon
} from '@mui/icons-material';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import axios from 'axios';

// SERVICIO DE POLLING (mantenido igual)
class PollingProgressService {
  constructor() {
    this.activePolls = new Map();
    this.etags = new Map();
    this.requestCount = new Map();
    this.lastResponse = new Map();
    this.startTime = new Map();
  }

  startPolling(sessionId, onProgress, onComplete, onError) {
    if (this.activePolls.has(sessionId)) {
      this.stopPolling(sessionId);
    }

    console.log(`🚀 Iniciando polling para sesión: ${sessionId}`);
    
    this.requestCount.set(sessionId, 0);
    this.startTime.set(sessionId, Date.now());
    
    const pollFunction = async () => {
      try {
        const requestNum = this.requestCount.get(sessionId) + 1;
        this.requestCount.set(sessionId, requestNum);
        
        const storedETag = this.etags.get(sessionId);
        const headers = {};
        if (storedETag) {
          headers['If-None-Match'] = storedETag;
        }

        const response = await axios.get(`/api/analizarCodigoRepomix/progress/${sessionId}`, {
          headers,
          timeout: 15000
        });

        if (response.status === 304) {
          return;
        }

        const newETag = response.headers['etag'];
        if (newETag) {
          this.etags.set(sessionId, newETag);
        }

        const progressData = response.data;
        this.lastResponse.set(sessionId, progressData);
        
        if (onProgress) {
          onProgress(progressData);
        }

        if (progressData.progress >= 100 || progressData.completed) {
          this.stopPolling(sessionId);
          if (onComplete) {
            onComplete(progressData);
          }
        }

      } catch (error) {
        if (error.response?.status === 404) {
          this.stopPolling(sessionId);
          if (onError) {
            onError(new Error(`Sesión no encontrada: ${sessionId}`));
          }
          return;
        }

        if (error.code === 'ECONNABORTED') {
          return;
        }

        if (onError) {
          onError(error);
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
      this.etags.delete(sessionId);
      this.requestCount.delete(sessionId);
      this.lastResponse.delete(sessionId);
      this.startTime.delete(sessionId);
    }
  }

  stopAll() {
    this.activePolls.forEach((interval, sessionId) => {
      clearInterval(interval);
    });
    this.activePolls.clear();
    this.etags.clear();
    this.requestCount.clear();
    this.lastResponse.clear();
    this.startTime.clear();
  }
}

const pollingService = new PollingProgressService();

// Componente de progreso
const AnalysisProgress = ({ progress, title, subtitle, isVisible, connectionStatus }) => {
  const theme = useTheme();
  
  if (!isVisible) return null;
  
  return (
    <Card sx={{ mb: 3, bgcolor: 'background.paper' }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6" sx={{ mb: 2 }}>{title}</Typography>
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
                    bgcolor: 'primary.main',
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
            {subtitle}
          </Typography>
          <Chip
            size="small"
            label={connectionStatus === 'polling' ? "HTTP Polling Activo" : connectionStatus === 'idle' ? "En Espera" : "Desconectado"}
            color={connectionStatus === 'polling' ? "success" : connectionStatus === 'idle' ? "info" : "default"}
            sx={{ mt: 2 }}
          />
        </Box>
      </CardContent>
    </Card>
  );
};

// Componentes auxiliares (mantenidos igual)
const ProjectStats = ({ stats, codeAnalysis, title }) => {
  if (!stats) return null;
  
  return (
    <Card sx={{ mb: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
          {title}
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Typography variant="body2" color="text.secondary">Archivos</Typography>
            <Typography variant="h6">{stats.total_files}</Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2" color="text.secondary">Líneas</Typography>
            <Typography variant="h6">{stats.total_lines?.toLocaleString()}</Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2" color="text.secondary">Funciones</Typography>
            <Typography variant="h6">{stats.total_functions}</Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2" color="text.secondary">Clases</Typography>
            <Typography variant="h6">{stats.total_classes}</Typography>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

// NUEVO: Componente ContentViewer con vista Word
const ContentViewer = ({ content, title, filename }) => {
  const theme = useTheme();
  const [viewMode, setViewMode] = useState(0); // 0: rendered, 1: raw
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  const showNotification = (message, severity = 'info') => {
    setNotification({
      open: true,
      message,
      severity
    });
  };

  const handleCloseNotification = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  // Función para convertir markdown a HTML con mejor manejo de tablas
  const markdownToHtml = (markdownText) => {
    let htmlContent = markdownText;
    
    // Procesar tablas de markdown
    const tableRegex = /\|(.+)\|\s*\n\|(\s*:?-+:?\s*\|)+\s*\n((\|.+\|\s*\n)*)/gm;
    htmlContent = htmlContent.replace(tableRegex, (match, header, separator, rows) => {
      const headerCells = header.split('|')
        .map(cell => cell.trim())
        .filter(cell => cell)
        .map(cell => `<th>${cell}</th>`)
        .join('');
      
      const rowsHtml = rows.trim().split('\n')
        .map(row => {
          const cells = row.split('|')
            .map(cell => cell.trim())
            .filter(cell => cell)
            .map(cell => `<td>${cell}</td>`)
            .join('');
          return `<tr>${cells}</tr>`;
        })
        .join('');
      
      return `<table border="1" style="border-collapse: collapse; width: 100%; margin: 10px 0;">
        <thead><tr>${headerCells}</tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>`;
    });
    
    // Resto de conversiones markdown
    htmlContent = htmlContent
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/\*\*\*(.*?)\*\*\*/gim, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/gim, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2">$1</a>')
      .replace(/`([^`]+)`/gim, '<code>$1</code>')
      .replace(/```[\s\S]*?```/gim, (match) => {
        const code = match.replace(/```/g, '').trim();
        return `<pre><code>${code}</code></pre>`;
      })
      .replace(/^\* (.+$)/gim, '<li>$1</li>')
      .replace(/^- (.+$)/gim, '<li>$1</li>')
      .replace(/^\d+\. (.+$)/gim, '<li>$1</li>')
      .replace(/^---$/gim, '<hr>')
      .replace(/\n\n/gim, '</p><p>')
      .replace(/\n/gim, '<br>');

    if (htmlContent.includes('<li>')) {
      htmlContent = htmlContent.replace(/(<li>.*?<\/li>)/gis, '<ul>$1</ul>');
      htmlContent = htmlContent.replace(/<\/ul><ul>/gim, '');
    }

    htmlContent = '<p>' + htmlContent + '</p>';
    
    return htmlContent;
  };

  // Descargar como Markdown
  const downloadAsMarkdown = () => {
    if (!content) {
      showNotification('No hay contenido para descargar', 'warning');
      return;
    }
    
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || `documento_${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('Archivo Markdown descargado', 'success');
  };

  // Descargar como Word
  const downloadWord = () => {
    if (!content) {
      showNotification('No hay contenido para descargar', 'warning');
      return;
    }
    
    const htmlContent = markdownToHtml(content);

    const wordContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${title || 'Documento'}</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            margin: 40px; 
            line-height: 1.6; 
            color: #333;
          }
          h1 { 
            color: #2c3e50; 
            border-bottom: 2px solid #3498db; 
            padding-bottom: 10px;
            page-break-after: avoid;
          }
          h2 { 
            color: #34495e; 
            margin-top: 30px;
            page-break-after: avoid;
          }
          h3 { 
            color: #7f8c8d;
            page-break-after: avoid;
          }
          code { 
            background-color: #f8f9fa; 
            padding: 2px 4px; 
            border-radius: 3px; 
            font-family: 'Courier New', monospace; 
          }
          pre {
            background-color: #f8f9fa;
            padding: 15px;
            border-radius: 5px;
            overflow-x: auto;
            border-left: 4px solid #3498db;
          }
          ul, ol { 
            padding-left: 20px; 
          }
          li { 
            margin-bottom: 5px; 
          }
          p { 
            margin-bottom: 15px; 
            text-align: justify;
          }
          strong { 
            color: #2c3e50; 
          }
          table {
            border-collapse: collapse;
            width: 100%;
            margin: 20px 0;
            page-break-inside: avoid;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 12px;
            text-align: left;
            vertical-align: top;
          }
          th {
            background-color: #f2f2f2;
            font-weight: bold;
            color: #2c3e50;
          }
          tr:nth-child(even) {
            background-color: #f9f9f9;
          }
          hr {
            border: none;
            height: 2px;
            background-color: #3498db;
            margin: 30px 0;
          }
          a {
            color: #3498db;
            text-decoration: none;
          }
          a:hover {
            text-decoration: underline;
          }
        </style>
      </head>
      <body>
        ${htmlContent}
      </body>
      </html>
    `;
    
    const blob = new Blob([wordContent], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = (filename || 'documento').replace('.md', '.doc');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('Archivo Word descargado', 'success');
  };

  // Copiar al portapapeles
  const copyToClipboard = async () => {
    if (!content) {
      showNotification('No hay contenido para copiar', 'warning');
      return;
    }

    try {
      await navigator.clipboard.writeText(content);
      showNotification('Contenido copiado al portapapeles', 'success');
    } catch (err) {
      showNotification('Error al copiar al portapapeles', 'error');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5">
          {title}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<ContentCopyIcon />}
            onClick={copyToClipboard}
            size="small"
          >
            Copiar
          </Button>
          <ButtonGroup variant="outlined" size="small">
            <Button
              startIcon={<DownloadIcon />}
              onClick={downloadAsMarkdown}
            >
              MD
            </Button>
            <Button
              startIcon={<DescriptionIcon />}
              onClick={downloadWord}
            >
              Word
            </Button>
          </ButtonGroup>
        </Box>
      </Box>
      
      {/* Tabs para cambiar entre vista renderizada y código */}
      <Tabs value={viewMode} onChange={(e, val) => setViewMode(val)} sx={{ mb: 2 }}>
        <Tab 
          icon={<VisibilityIcon />} 
          label="Vista Renderizada" 
          iconPosition="start"
        />
        <Tab 
          icon={<CodeIcon />} 
          label="Código Markdown" 
          iconPosition="start"
        />
      </Tabs>
      
      {viewMode === 0 ? (
        // Vista renderizada con react-markdown
        <Paper
          variant="outlined"
          sx={{
            p: 3,
            maxHeight: '600px',
            overflow: 'auto',
            backgroundColor: theme.palette.mode === 'dark' ? theme.palette.background.paper : '#fafafa',
            '& h1, & h2, & h3, & h4, & h5, & h6': {
              color: 'primary.main',
              marginTop: 2,
              marginBottom: 1
            },
            '& p': {
              marginBottom: 1,
              lineHeight: 1.6
            },
            '& ul, & ol': {
              paddingLeft: 2
            },
            '& li': {
              marginBottom: 0.5
            },
            '& code': {
              backgroundColor: theme.palette.mode === 'dark' ? alpha(theme.palette.common.white, 0.1) : '#e0e0e0',
              padding: '2px 4px',
              borderRadius: 1,
              fontSize: '0.875rem'
            },
            '& pre': {
              backgroundColor: theme.palette.mode === 'dark' ? alpha(theme.palette.common.white, 0.05) : '#f5f5f5',
              padding: 2,
              borderRadius: 1,
              overflow: 'auto',
              '& code': {
                backgroundColor: 'transparent',
                padding: 0
              }
            },
            '& table': {
              width: '100%',
              borderCollapse: 'collapse',
              marginTop: 2,
              marginBottom: 2,
              backgroundColor: theme.palette.mode === 'dark' ? theme.palette.background.paper : 'white',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            },
            '& th, & td': {
              border: `1px solid ${theme.palette.mode === 'dark' ? alpha(theme.palette.common.white, 0.12) : '#ddd'}`,
              padding: '12px',
              textAlign: 'left',
              verticalAlign: 'top'
            },
            '& th': {
              backgroundColor: theme.palette.mode === 'dark' ? alpha(theme.palette.primary.main, 0.2) : '#f8f9fa',
              fontWeight: 'bold',
              color: theme.palette.mode === 'dark' ? theme.palette.text.primary : '#2c3e50'
            },
            '& tbody tr:nth-of-type(even)': {
              backgroundColor: theme.palette.mode === 'dark' ? alpha(theme.palette.common.white, 0.02) : '#f9f9f9'
            }
          }}
        >
          <Markdown remarkPlugins={[remarkGfm]}>
            {content}
          </Markdown>
        </Paper>
      ) : (
        // Vista de código markdown
        <TextField
          fullWidth
          multiline
          rows={20}
          value={content}
          variant="outlined"
          InputProps={{
            readOnly: true,
            style: { 
              fontFamily: 'monospace', 
              fontSize: '0.875rem',
              whiteSpace: 'pre-wrap'
            }
          }}
        />
      )}

      {/* Notificaciones */}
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

const TreeView = ({ data }) => {
  const [expanded, setExpanded] = useState({});

  const toggleExpand = (path) => {
    setExpanded(prev => ({ ...prev, [path]: !prev[path] }));
  };

  const renderNode = (node, path = '') => {
    const fullPath = path ? `${path}/${node.name}` : node.name;
    const isExpanded = expanded[fullPath];
    
    if (node.type === 'file') {
      return (
        <Box key={fullPath} sx={{ ml: 2, py: 0.25 }}>
          <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
            📄 {node.name}
          </Typography>
        </Box>
      );
    }
    
    return (
      <Box key={fullPath}>
        <Box 
          sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            cursor: 'pointer',
            py: 0.25,
            '&:hover': { bgcolor: 'action.hover' }
          }}
          onClick={() => toggleExpand(fullPath)}
        >
          <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
            {isExpanded ? '📂' : '📁'} {node.name}
          </Typography>
        </Box>
        {isExpanded && node.children && (
          <Box sx={{ ml: 2 }}>
            {node.children.map(child => renderNode(child, fullPath))}
          </Box>
        )}
      </Box>
    );
  };
  
  return <Box>{renderNode(data)}</Box>;
};

const LegacyCodeAnalysisSummary = ({ summary, timestamp }) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';

  const metrics = [
    {
      label: 'Archivos',
      value: summary?.files_analyzed || 0,
      icon: <CodeIcon />,
      color: theme.palette.primary.main
    },
    {
      label: 'Líneas',
      value: summary?.total_lines_analyzed?.toLocaleString() || '0',
      icon: <TimelineIcon />,
      color: theme.palette.secondary.main
    },
    {
      label: 'Vulnerabilidades',
      value: summary?.vulnerabilities_found || 0,
      icon: <BugReportIcon />,
      color: summary?.vulnerabilities_found > 0 ? theme.palette.error.main : theme.palette.success.main
    },
    {
      label: 'Librerías',
      value: summary?.libraries_found || 0,
      icon: <LibraryBooksIcon />,
      color: theme.palette.info.main
    }
  ];

  return (
    <Card sx={{ mb: 4 }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Box
            sx={{
              bgcolor: alpha(theme.palette.success.main, 0.1),
              borderRadius: '50%',
              p: 2,
              mr: 3
            }}
          >
            <CheckCircleIcon sx={{ fontSize: 48, color: 'success.main' }} />
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
              Análisis Completado Exitosamente
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
              Código Legado C/C++
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Análisis realizado: {timestamp ? new Date(timestamp).toLocaleString() : new Date().toLocaleString()}
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={3}>
          {metrics.map((metric, index) => (
            <Grid item xs={6} sm={3} key={index}>
              <Card sx={{ height: '100%', textAlign: 'center' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box sx={{ color: metric.color, mr: 2 }}>
                      {React.cloneElement(metric.icon, { sx: { fontSize: 40 } })}
                    </Box>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 'bold', color: metric.color }}>
                        {metric.value}
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {metric.label}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
};

// COMPONENTE PRINCIPAL (resto del código igual hasta la sección de resultados)
const AnalizarCodigoRepomix = () => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [projectName, setProjectName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [analysisDocument, setAnalysisDocument] = useState('');
  const [analyzedFiles, setAnalyzedFiles] = useState([]);
  const [directoryTree, setDirectoryTree] = useState(null);
  const [projectStats, setProjectStats] = useState(null);
  const [codeAnalysis, setCodeAnalysis] = useState(null);
  const [summary, setSummary] = useState(null);
  const [timestamp, setTimestamp] = useState('');
  const [folderStructure, setFolderStructure] = useState(null);

  const [sessionId, setSessionId] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('idle');
  const [backendUrl, setBackendUrl] = useState('');
  const [environment, setEnvironment] = useState('local');
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [progressTitle, setProgressTitle] = useState('');
  const [progressSubtitle, setProgressSubtitle] = useState('');

  const allowedExtensions = [
    '.c', '.cpp', '.cxx', '.cc', '.c++', '.h', '.hpp', '.hxx', '.hh', 
    '.h++', '.inc', '.inl', '.ipp', '.txx', '.tcc', '.def', '.rc', 
    '.res', '.asm', '.s', '.S', '.lib', '.dll', '.obj', '.o', 
    '.make', '.mk', '.cmake', '.pro', '.vcproj', '.vcxproj', 
    '.sln', '.dsp', '.dsw', '.cbp', '.dev'
  ];

  const isAllowedFile = (filename) => {
    const ext = '.' + filename.split('.').pop().toLowerCase();
    return allowedExtensions.includes(ext) || 
           ['CMakeLists.txt', 'Makefile', 'makefile', 'configure', 'README.md', 'LICENSE'].includes(filename);
  };

  const buildFolderStructure = (files) => {
    const structure = { 
      name: projectName || 'Proyecto de Código Legado', 
      type: 'folder', 
      children: [], 
      files: [] 
    };
    
    files.forEach(file => {
      const pathParts = file.webkitRelativePath.split('/');
      let current = structure;
      
      for (let i = 0; i < pathParts.length - 1; i++) {
        const folderName = pathParts[i];
        let folder = current.children.find(child => child.name === folderName && child.type === 'folder');
        
        if (!folder) {
          folder = { name: folderName, type: 'folder', children: [], files: [] };
          current.children.push(folder);
        }
        current = folder;
      }
      
      const fileName = pathParts[pathParts.length - 1];
      if (isAllowedFile(fileName)) {
        const fileObj = {
          name: fileName,
          type: 'file',
          extension: '.' + fileName.split('.').pop().toLowerCase(),
          path: file.webkitRelativePath,
          file: file
        };
        current.children.push(fileObj);
        current.files.push(fileObj);
      }
    });

    return structure;
  };

  const handleFolderSelect = (event) => {
    const files = Array.from(event.target.files);
    
    if (files.length === 0) {
      setError('No se seleccionaron archivos');
      return;
    }

    const validFiles = files.filter(file => isAllowedFile(file.name));
    
    if (validFiles.length === 0) {
      setError('No se encontraron archivos de código C/C++ en la carpeta seleccionada');
      return;
    }

    const structure = buildFolderStructure(validFiles);
    
    setSelectedFiles(validFiles);
    setFolderStructure(structure);
    setError(null);

    if (!projectName && validFiles.length > 0) {
      const firstPath = validFiles[0].webkitRelativePath;
      const rootFolder = firstPath.split('/')[0];
      setProjectName(rootFolder);
    }
  };

  const createZipFromFiles = async (files) => {
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();

      for (const file of files) {
        const relativePath = file.webkitRelativePath || file.name;
        zip.file(relativePath, file);
      }

      return await zip.generateAsync({ 
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 }
      });
    } catch (error) {
      throw new Error('Error al comprimir los archivos');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedFiles.length === 0) {
      setError('Por favor, selecciona una carpeta con código C/C++');
      return;
    }

    if (!projectName.trim()) {
      setError('Por favor, ingresa un nombre para el proyecto');
      return;
    }

    const analysisSessionId = `analysis-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setSessionId(analysisSessionId);
    
    setLoading(true);
    setIsAnalyzing(true);
    setError(null);
    
    setProgressPercent(1);
    setProgressTitle(`Iniciando análisis de ${projectName}`);
    setProgressSubtitle('Preparando análisis...');

    try {
      const zipBlob = await createZipFromFiles(selectedFiles);
      
      const formData = new FormData();
      formData.append('zip_file', zipBlob, `${projectName.trim()}.zip`);
      formData.append('project_name', projectName.trim());
      formData.append('session_id', analysisSessionId);
      formData.append('environment', environment);
      formData.append('use_polling', 'true');
      
      setProgressPercent(3);
      setProgressSubtitle('Enviando archivos al servidor...');
      
      setConnectionStatus('polling');
      
      const stopPolling = pollingService.startPolling(
        analysisSessionId,
        (progressData) => {
          setProgressPercent(progressData.progress || 0);
          setProgressTitle(progressData.title || progressTitle);
          setProgressSubtitle(progressData.subtitle || '');
        },
        (finalData) => {
          setConnectionStatus('idle');
        },
        (error) => {
          console.error('Error en polling:', error);
        }
      );

      const response = await axios.post(`${backendUrl}/api/analizarCodigoRepomix/zip`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        timeout: 900000
      });

      stopPolling();
      setConnectionStatus('idle');
      
      if (response.data.success) {
        setAnalysisDocument(response.data.analysis_document || '');
        setAnalyzedFiles(response.data.analyzed_files || []);
        setDirectoryTree(response.data.directory_tree || folderStructure);
        setProjectStats(response.data.project_stats || null);
        setCodeAnalysis(response.data.code_analysis || null);
        setSummary(response.data.summary || null);
        setTimestamp(response.data.timestamp || new Date().toISOString());
        
        setProgressPercent(100);
        setProgressSubtitle('Análisis completado exitosamente');
        
        setTimeout(() => {
          setIsAnalyzing(false);
          setProgressPercent(0);
          setProgressTitle('');
          setProgressSubtitle('');
        }, 3000);
      } else {
        throw new Error(response.data.error || 'Error desconocido del servidor');
      }
      
    } catch (err) {
      console.error('Error en análisis:', err);
      
      pollingService.stopPolling(analysisSessionId);
      setConnectionStatus('error');
      
      let errorMessage = 'Error procesando el análisis';
      
      if (err.code === 'ECONNABORTED') {
        errorMessage = 'Tiempo de espera agotado. El análisis puede tardar varios minutos.';
      } else if (err.response?.status === 500) {
        errorMessage = `Error del servidor: ${err.response.data?.error || 'Error interno'}`;
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      }
      
      setError(errorMessage);
      setIsAnalyzing(false);
      setProgressPercent(0);
    } finally {
      setLoading(false);
    }
  };

  const clearSelection = () => {
    pollingService.stopAll();
    
    setSelectedFiles([]);
    setFolderStructure(null);
    setProjectName('');
    setError(null);
    setIsAnalyzing(false);
    setProgressPercent(0);
    setProgressTitle('');
    setProgressSubtitle('');
    setConnectionStatus('idle');
    
    setAnalysisDocument('');
    setAnalyzedFiles([]);
    setDirectoryTree(null);
    setProjectStats(null);
    setCodeAnalysis(null);
    setSummary(null);
    setTimestamp('');
  };

  useEffect(() => {
    const hostname = window.location.hostname;
    let url;
    
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      setEnvironment('local');
      url = 'http://127.0.0.1:5000';
    } else if (hostname.includes('azurewebsites.net')) {
      setEnvironment('azure');
      url = `https://${hostname}`;
    } else {
      setEnvironment('production');
      url = `${window.location.protocol}//${hostname}${window.location.port ? ':' + window.location.port : ''}`;
    }
    url='https://backiacoppel2-bpc0eeckfqbzcbhf.eastus2-01.azurewebsites.net'
    setBackendUrl(url);
  }, []);

  useEffect(() => {
    return () => {
      pollingService.stopAll();
    };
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
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          Análisis Integral de Código Legacy C/C++
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
          Sistema robusto con visualización Word
        </Typography>
      </Box>

      {/* Componente de progreso */}
      <AnalysisProgress 
        progress={progressPercent}
        title={progressTitle}
        subtitle={progressSubtitle}
        isVisible={isAnalyzing || loading} 
        connectionStatus={connectionStatus}
      />

      {/* Formulario */}
      <Card sx={{ mb: 4 }}>
        <CardContent sx={{ p: 4 }}>
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Nombre del proyecto de código legado"
              variant="outlined"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Mi Proyecto Legacy C++"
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
                mb: 3
              }}
            >
              <MemoryIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Seleccionar Carpeta de Código Legacy
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Selecciona una carpeta que contenga código legado C/C++
              </Typography>
              
              <Button
                variant="contained"
                component="label"
                startIcon={<FolderOpenIcon />}
                size="large"
                disabled={loading}
              >
                Explorar Carpeta
                <input
                  type="file"
                  hidden
                  webkitdirectory=""
                  directory=""
                  multiple
                  onChange={handleFolderSelect}
                  disabled={loading}
                />
              </Button>
            </Card>

            {folderStructure && (
              <Card variant="outlined" sx={{ mb: 3 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="h6">
                      Estructura del Proyecto ({selectedFiles.length} archivos)
                    </Typography>
                    <Button
                      variant="outlined"
                      startIcon={<DeleteIcon />}
                      onClick={clearSelection}
                      size="small"
                      disabled={loading}
                    >
                      Limpiar
                    </Button>
                  </Box>
                  <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
                    <TreeView data={folderStructure} />
                  </Box>
                </CardContent>
              </Card>
            )}

            <Button
              variant="contained"
              color="primary"
              size="large"
              type="submit"
              disabled={loading || selectedFiles.length === 0}
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SpeedIcon />}
              fullWidth
              sx={{ py: 2 }}
            >
              {loading 
                ? `Analizando en ${environment}...` 
                : `Analizar (${selectedFiles.length} archivos)`
              }
            </Button>
          </Box>
        </CardContent>
      </Card>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Sección de resultados CON VIEWER MEJORADO */}
      {!loading && (directoryTree || analysisDocument) && (
        <Box>
          {summary && (
            <LegacyCodeAnalysisSummary summary={summary} timestamp={timestamp} />
          )}

          <Grid container spacing={4}>
            <Grid item xs={12} lg={4}>
              {directoryTree && (
                <Card sx={{ mb: 3 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                      <MemoryIcon sx={{ mr: 2, color: 'primary.main' }} />
                      <Typography variant="h6">
                        Estructura del Proyecto
                      </Typography>
                    </Box>
                    <TreeView data={directoryTree} />
                  </CardContent>
                </Card>
              )}
              
              {projectStats && (
                <ProjectStats 
                  stats={projectStats} 
                  codeAnalysis={codeAnalysis} 
                  title="Estadísticas del Código"
                />
              )}
            </Grid>
            
            {analysisDocument && (
              <Grid item xs={12} lg={8}>
                <Card sx={{ borderRadius: 2 }}>
                  <CardContent sx={{ p: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                      <IntegrationInstructionsIcon sx={{ fontSize: 32, color: 'primary.main', mr: 2 }} />
                      <Typography variant="h4" sx={{ fontWeight: 700 }}>
                        Documento de Análisis Integral
                      </Typography>
                    </Box>

                    <Stack direction="row" spacing={1.5} sx={{ mb: 4 }} flexWrap="wrap">
                      <Chip icon={<EngineeringIcon />} label="Análisis Funcional" color="primary" variant="outlined" />
                      <Chip icon={<CodeIcon />} label="Análisis Técnico" color="secondary" variant="outlined" />
                      <Chip icon={<SecurityIcon />} label="Análisis de Seguridad" color="error" variant="outlined" />
                      <Chip icon={<BuildIcon />} label="Plan de Migración" color="success" variant="outlined" />
                    </Stack>

                    <Divider sx={{ mb: 3 }} />

                    {/* AQUÍ ESTÁ EL CAMBIO PRINCIPAL: Usar ContentViewer con funcionalidad Word */}
                    <ContentViewer
                      content={analysisDocument}
                      title="Análisis Integral de Código Legacy C/C++"
                      filename={`analisis-integral-${projectName || 'proyecto'}.md`}
                    />
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>
        </Box>
      )}
    </Box>
  );
};

export default AnalizarCodigoRepomix;