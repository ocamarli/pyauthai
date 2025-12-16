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
  Stack,
  Card,
  CardContent,
  useTheme,
  alpha,
  Divider
} from '@mui/material';
import {
  Code as CodeIcon,
  Delete as DeleteIcon,
  Upload as UploadIcon,
  AccountTree as SchemaIcon,
  Engineering as EngineeringIcon,
  Security as SecurityIcon,
  Build as BuildIcon,
  FolderOpen as FolderOpenIcon,
  IntegrationInstructions as IntegrationInstructionsIcon,
  Analytics as AnalyticsIcon,
  Timeline as TimelineIcon,
  BugReport as BugReportIcon,
  LibraryBooks as LibraryBooksIcon,
  Speed as SpeedIcon,
  CheckCircle as CheckCircleIcon,
  Api as ApiIcon,
  Storage as StorageIcon,
  CloudSync as CloudSyncIcon,
  Hub as HubIcon,
  Settings as SettingsIcon,
  Tune as TuneIcon
} from '@mui/icons-material';
import axios from 'axios';
import io from 'socket.io-client';

// Componente para mostrar resumen del análisis Go
const GoAnalysisSummary = ({ summary, timestamp }) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';

  const metrics = [
    {
      label: 'Archivos Go',
      value: summary?.go_files_analyzed || 0,
      icon: <CodeIcon />,
      color: theme.palette.primary.main
    },
    {
      label: 'Packages',
      value: summary?.packages_found || 0,
      icon: <HubIcon />,
      color: theme.palette.secondary.main
    },
    {
      label: 'APIs/Endpoints',
      value: summary?.apis_found || 0,
      icon: <ApiIcon />,
      color: theme.palette.info.main
    },
    {
      label: 'Goroutines',
      value: summary?.concurrency_patterns || 0,
      icon: <CloudSyncIcon />,
      color: theme.palette.success.main
    }
  ];

  const StatCard = ({ label, value, icon, color }) => (
    <Card
      sx={{
        height: '100%',
        background: isDarkMode
          ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
        border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
        transition: 'all 0.3s ease-in-out',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: `0 8px 25px ${alpha(color, 0.2)}`,
          border: `1px solid ${alpha(color, 0.4)}`
        }
      }}
    >
      <CardContent sx={{ p: 3, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Box sx={{ color: color, mr: 2 }}>
            {React.cloneElement(icon, { sx: { fontSize: 40 } })}
          </Box>
          <Box>
            <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: color }}>
              {value}
            </Typography>
            <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
              {label}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Card
      sx={{
        mb: 4,
        background: isDarkMode
          ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
        border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
        borderRadius: 2
      }}
    >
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
              Análisis Go Completado Exitosamente
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
              Proyecto Go - {summary?.upload_method === 'zip_upload' ? 'Archivo ZIP' : 'Carpeta Directa'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Análisis realizado: {new Date().toLocaleString()}
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={3}>
          {metrics.map((metric, index) => (
            <Grid item xs={6} sm={3} key={index}>
              <StatCard {...metric} />
            </Grid>
          ))}
        </Grid>

        <Box sx={{ mt: 3, display: 'flex', flexWrap: 'wrap', gap: 2 }}>
          {summary?.analysis_type && (
            <Chip
              label={`Tipo: ${summary.analysis_type}`}
              variant="outlined"
              size="small"
            />
          )}
          {summary?.go_version_detected && (
            <Chip
              label={`Go ${summary.go_version_detected}`}
              variant="outlined"
              size="small"
              color="primary"
            />
          )}
          {summary?.has_concurrency && (
            <Chip
              label="Concurrencia Detectada"
              variant="outlined"
              size="small"
              color="success"
            />
          )}
          {summary?.microservices_pattern && (
            <Chip
              label="Patrón Microservicios"
              variant="outlined"
              size="small"
              color="secondary"
            />
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

// Componente TreeView simplificado para mostrar estructura de archivos
const TreeView = ({ data }) => {
  const theme = useTheme();
  
  const renderNode = (node, depth = 0) => {
    if (!node) return null;
    
    return (
      <Box key={node.name} sx={{ ml: depth * 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', py: 0.5 }}>
          {node.type === 'folder' ? (
            <FolderOpenIcon sx={{ mr: 1, fontSize: 16, color: 'primary.main' }} />
          ) : (
            <CodeIcon sx={{ mr: 1, fontSize: 16, color: getFileColor(node.extension) }} />
          )}
          <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
            {node.name}
          </Typography>
          {node.extension === '.go' && (
            <Chip label="Go" size="small" color="primary" sx={{ ml: 1, height: 16 }} />
          )}
        </Box>
        {node.children && node.children.map(child => renderNode(child, depth + 1))}
      </Box>
    );
  };
  
  const getFileColor = (ext) => {
    switch (ext) {
      case '.go': return theme.palette.primary.main;
      case '.mod': return theme.palette.secondary.main;
      case '.sum': return theme.palette.info.main;
      case '.yaml':
      case '.yml': return theme.palette.warning.main;
      case '.json': return theme.palette.success.main;
      default: return theme.palette.text.secondary;
    }
  };
  
  return <Box>{renderNode(data)}</Box>;
};

// Componente principal para análisis de código Go
const AnalizarCodigoGo = () => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  
  // Estados principales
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

  // Estados para WebSocket y progreso
  const [socket, setSocket] = useState(null);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [progressTitle, setProgressTitle] = useState('');
  const [progressSubtitle, setProgressSubtitle] = useState('');

  // Extensiones permitidas para proyectos Go
  const allowedExtensions = [
    '.go', '.mod', '.sum', '.yaml', '.yml', '.json', '.toml', 
    '.md', '.txt', '.proto', '.dockerfile', '.gitignore'
  ];

  // WebSocket setup
  useEffect(() => {
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
    console.log('Conectando WebSocket para Go a:', API_BASE_URL);
    const newSocket = io(API_BASE_URL, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
      forceNew: true
    });
    
    newSocket.on('connect', () => {
      console.log('WebSocket Go CONECTADO exitosamente');
      setIsSocketConnected(true);
    });

    newSocket.on('disconnect', (reason) => {
      console.log('WebSocket Go DESCONECTADO. Razón:', reason);
      setIsSocketConnected(false);
    });

    newSocket.on('progress_update', (data) => {
      console.log('Progreso Go recibido:', data);
      
      if (data && typeof data === 'object') {
        if (typeof data.progress === 'number') {
          const newProgress = Math.min(100, Math.max(0, data.progress));
          setProgressPercent(newProgress);
        }
        
        if (data.title) setProgressTitle(data.title);
        if (data.subtitle) setProgressSubtitle(data.subtitle);
        
        if (data.progress >= 100) {
          setTimeout(() => {
            setIsAnalyzing(false);
            setProgressPercent(0);
            setProgressTitle('');
            setProgressSubtitle('');
          }, 3000);
        }
      }
    });

    setSocket(newSocket);
    
    return () => {
      console.log('Desconectando WebSocket Go...');
      newSocket.disconnect();
    };
  }, []);

  // Función para verificar si un archivo es permitido para Go
  const isAllowedFile = (filename) => {
    const ext = '.' + filename.split('.').pop().toLowerCase();
    return allowedExtensions.includes(ext) || 
           ['go.mod', 'go.sum', 'Dockerfile', 'Makefile', 'README.md'].includes(filename);
  };

  // Función para construir estructura de carpetas para proyectos Go
  const buildFolderStructure = (files) => {
    const structure = { 
      name: projectName || 'Proyecto Go', 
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

  // Manejar selección de carpeta
  const handleFolderSelect = (event) => {
    const files = Array.from(event.target.files);
    
    if (files.length === 0) {
      setError('No se seleccionaron archivos');
      return;
    }

    const validFiles = files.filter(file => isAllowedFile(file.name));
    
    if (validFiles.length === 0) {
      setError('No se encontraron archivos Go válidos en la carpeta seleccionada');
      return;
    }

    // Verificar que sea un proyecto Go válido
    const hasGoFiles = validFiles.some(file => file.name.endsWith('.go'));
    const hasGoMod = validFiles.some(file => file.name === 'go.mod');
    
    if (!hasGoFiles) {
      setError('No se encontraron archivos .go en el proyecto');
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

  // Crear ZIP en el cliente
  const createZipFromFiles = async (files) => {
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();

    for (const file of files) {
      const relativePath = file.webkitRelativePath || file.name;
      zip.file(relativePath, file);
    }

    return await zip.generateAsync({ type: 'blob' });
  };

  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedFiles.length === 0) {
      setError('Por favor, selecciona una carpeta con código Go');
      return;
    }

    if (!projectName.trim()) {
      setError('Por favor, ingresa un nombre para el proyecto Go');
      return;
    }

    const newSessionId = `go-session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    console.log('INICIANDO ANÁLISIS GO');
    console.log('Session ID generado:', newSessionId);
    
    setSessionId(newSessionId);
    setLoading(true);
    setIsAnalyzing(true);
    setError(null);
    
    setProgressPercent(0);
    setProgressTitle(`Iniciando análisis Go de ${projectName}`);
    setProgressSubtitle('Preparando archivos Go...');

    try {
      console.log('Creando ZIP de proyecto Go...');
      const zipBlob = await createZipFromFiles(selectedFiles);
      console.log('ZIP Go creado. Tamaño:', (zipBlob.size / 1024 / 1024).toFixed(2), 'MB');
      
      setProgressPercent(5);
      setProgressSubtitle('Enviando proyecto Go al servidor...');
      
      const formData = new FormData();
      formData.append('zip_file', zipBlob, `${projectName}.zip`);
      formData.append('project_name', projectName.trim());
      formData.append('session_id', newSessionId);
      
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
      
      const response = await axios.post(`${API_BASE_URL}/api/analizarCodigoGo/zip`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        timeout: 6000000
      });

      console.log('RESPUESTA HTTP Go RECIBIDA');
      
      setAnalysisDocument(response.data.analysis_document || '');
      setAnalyzedFiles(response.data.analyzed_files || []);
      setDirectoryTree(response.data.directory_tree || folderStructure);
      setProjectStats(response.data.project_stats || null);
      setCodeAnalysis(response.data.code_analysis || null);
      setSummary(response.data.summary || null);
      setTimestamp(response.data.timestamp || '');
      
    } catch (err) {
      console.error('ERROR EN ANÁLISIS GO:', err);
      setError(err.response?.data?.error || err.message || 'Ocurrió un error al analizar el proyecto Go');
      
      setIsAnalyzing(false);
      setProgressPercent(0);
      setProgressTitle('');
      setProgressSubtitle('');
    } finally {
      setLoading(false);
    }
  };

  const clearSelection = () => {
    setSelectedFiles([]);
    setFolderStructure(null);
    setProjectName('');
    setError(null);
    setIsAnalyzing(false);
    setProgressPercent(0);
    setProgressTitle('');
    setProgressSubtitle('');
    setSessionId(null);
  };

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
      {/* Header específico para Go */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          component="h1"
          gutterBottom
          sx={{
            fontWeight: 'bold',
            background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 1
          }}
        >
          Análisis Integral de Proyectos Go
        </Typography>
        <Typography
          variant="h6"
          color="text.secondary"
          sx={{ mb: 3 }}
        >
          Microservicios + APIs + Concurrencia + Arquitectura Cloud-Native
        </Typography>

        {/* Estadísticas específicas de Go */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Chip
            label="Go Analyzer v1.0"
            color="primary"
            variant="outlined"
            size="small"
          />
          <Chip
            label={isSocketConnected ? 'WebSocket ✓' : 'WebSocket ✗'}
            color={isSocketConnected ? 'success' : 'error'}
            variant="outlined"
            size="small"
          />
          {selectedFiles.length > 0 && (
            <>
              <Chip
                label={`${selectedFiles.length} Archivos`}
                color="info"
                variant="outlined"
                size="small"
              />
              <Chip
                label={`${selectedFiles.filter(f => f.name.endsWith('.go')).length} Archivos Go`}
                color="success"
                variant="outlined"
                size="small"
              />
            </>
          )}
        </Box>
      </Box>

      {/* Componente de progreso específico para Go */}
      {(isAnalyzing || loading) && (
        <Card
          sx={{
            mb: 4,
            background: isDarkMode
              ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
              : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
            border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            borderRadius: 2
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <CircularProgress 
                variant="determinate" 
                value={progressPercent} 
                size={80} 
                thickness={4}
                sx={{ mb: 2 }}
              />
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                {progressTitle || 'Analizando Proyecto Go'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {progressSubtitle || 'Procesando archivos Go...'}
              </Typography>
              <Typography variant="h4" sx={{ mt: 1, fontWeight: 'bold', color: 'primary.main' }}>
                {progressPercent}%
              </Typography>
            </Box>
            
            {sessionId && (
              <Chip
                label={`Session: ${sessionId.slice(-8)}`}
                size="small"
                variant="outlined"
                sx={{ mb: 2 }}
              />
            )}
            
            {!isSocketConnected && (
              <Alert severity="warning" sx={{ mt: 2, borderRadius: 2 }}>
                WebSocket desconectado - El progreso puede no actualizarse en tiempo real
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Card principal para configuración Go */}
      <Card
        sx={{
          background: isDarkMode
            ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
            : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
          borderRadius: 2,
          overflow: 'hidden',
          mb: 4
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <CodeIcon sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Configuración del Análisis Go
            </Typography>
          </Box>
          
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Nombre del proyecto Go"
              variant="outlined"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Mi Microservicio Go"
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
                transition: 'all 0.3s ease-in-out',
                background: isDarkMode
                  ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`
                  : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
                '&:hover': {
                  borderColor: theme.palette.primary.main,
                  transform: 'translateY(-2px)',
                  boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.15)}`
                }
              }}
            >
              <Box
                sx={{
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  borderRadius: '50%',
                  width: 80,
                  height: 80,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 3
                }}
              >
                <CodeIcon sx={{ fontSize: 40, color: 'primary.main' }} />
              </Box>
              
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                Seleccionar Proyecto Go
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 600, mx: 'auto' }}>
                Selecciona una carpeta que contenga tu proyecto Go con archivos .go, go.mod, APIs, y configuraciones
              </Typography>
              
              <Button
                variant="contained"
                component="label"
                startIcon={<FolderOpenIcon />}
                size="large"
                disabled={loading}
                sx={{ borderRadius: 2 }}
              >
                Explorar Proyecto Go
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

            {/* Vista previa específica para Go */}
            {folderStructure && (
              <Card
                variant="outlined"
                sx={{ 
                  mt: 3,
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <SchemaIcon sx={{ mr: 1, color: 'primary.main' }} />
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Estructura del Proyecto Go
                      </Typography>
                      <Chip 
                        label={`${selectedFiles.length} archivos`}
                        size="small"
                        color="primary"
                        variant="outlined"
                        sx={{ ml: 2 }}
                      />
                      <Chip 
                        label={`${selectedFiles.filter(f => f.name.endsWith('.go')).length} archivos .go`}
                        size="small"
                        color="success"
                        variant="outlined"
                        sx={{ ml: 1 }}
                      />
                    </Box>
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
              sx={{
                mt: 4,
                py: 2,
                borderRadius: 2,
                fontSize: '1.1rem',
                fontWeight: 600
              }}
            >
              {loading 
                ? 'Analizando proyecto Go...' 
                : `Analizar Proyecto Go (${selectedFiles.length} archivos)`
              }
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Mensaje de error */}
      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 3, borderRadius: 2 }}
        >
          {error}
        </Alert>
      )}

      {/* Información específica para proyectos Go */}
      {!selectedFiles.length && (
        <Card
          sx={{
            mb: 4,
            background: isDarkMode
              ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
              : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
            border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            borderRadius: 2
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <CodeIcon sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              ¿Cómo funciona el análisis Go?
            </Typography>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Proceso de Análisis Go:
              </Typography>
              
              <Stack spacing={2}>
                <Box sx={{ display: 'flex', alignItems: 'start' }}>
                  <Chip
                    label="1"
                    size="small"
                    color="primary"
                    sx={{ mr: 2, mt: 0.5 }}
                  />
                  <Typography variant="body2">
                    Selecciona la carpeta raíz de tu proyecto Go
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'start' }}>
                  <Chip
                    label="2"
                    size="small"
                    color="secondary"
                    sx={{ mr: 2, mt: 0.5 }}
                  />
                  <Typography variant="body2">
                    Detección automática de go.mod, packages y estructura
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'start' }}>
                  <Chip
                    label="3"
                    size="small"
                    color="success"
                    sx={{ mr: 2, mt: 0.5 }}
                  />
                  <Typography variant="body2">
                    Análisis de goroutines, channels, APIs REST y microservicios
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'start' }}>
                  <Chip
                    label="4"
                    size="small"
                    color="info"
                    sx={{ mr: 2, mt: 0.5 }}
                  />
                  <Typography variant="body2">
                    Generación de documentación integral especializada en Go
                  </Typography>
                </Box>
              </Stack>
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Análisis Especializado Go:
              </Typography>
              
              <Stack spacing={1.5}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <ApiIcon sx={{ mr: 2, color: 'primary.main', fontSize: 20 }} />
                  <Typography variant="body2">
                    <strong>APIs REST y Endpoints</strong> con análisis de handlers y middleware
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <CloudSyncIcon sx={{ mr: 2, color: 'secondary.main', fontSize: 20 }} />
                  <Typography variant="body2">
                    <strong>Concurrencia y Paralelismo</strong> con goroutines y channels
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <HubIcon sx={{ mr: 2, color: 'success.main', fontSize: 20 }} />
                  <Typography variant="body2">
                    <strong>Arquitectura de Microservicios</strong> y patrones cloud-native
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <StorageIcon sx={{ mr: 2, color: 'info.main', fontSize: 20 }} />
                  <Typography variant="body2">
                    <strong>Acceso a Datos</strong> y integración con bases de datos
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <SettingsIcon sx={{ mr: 2, color: 'warning.main', fontSize: 20 }} />
                  <Typography variant="body2">
                    <strong>Configuración y Deployment</strong> para entornos cloud
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <SecurityIcon sx={{ mr: 2, color: 'error.main', fontSize: 20 }} />
                  <Typography variant="body2">
                    <strong>Seguridad y Performance</strong> con mejores prácticas Go
                  </Typography>
                </Box>
              </Stack>
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, textAlign: 'center' }}>
            Tipos de Proyectos Go Soportados
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}>
              <Card variant="outlined" sx={{ p: 2, textAlign: 'center', height: '100%' }}>
                <ApiIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  APIs REST
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Card variant="outlined" sx={{ p: 2, textAlign: 'center', height: '100%' }}>
                <HubIcon sx={{ fontSize: 40, color: 'secondary.main', mb: 1 }} />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Microservicios
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Card variant="outlined" sx={{ p: 2, textAlign: 'center', height: '100%' }}>
                <CloudSyncIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Aplicaciones Concurrentes
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Card variant="outlined" sx={{ p: 2, textAlign: 'center', height: '100%' }}>
                <TuneIcon sx={{ fontSize: 40, color: 'info.main', mb: 1 }} />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  CLI Tools
                </Typography>
              </Card>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    )}

    {/* Sección de resultados Go */}
    {loading ? (
      <Card
        sx={{
          background: isDarkMode
            ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
            : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
          borderRadius: 2
        }}
      >
        <CardContent sx={{ p: 6, textAlign: 'center' }}>
          <Box
            sx={{
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              borderRadius: '50%',
              width: 100,
              height: 100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 3
            }}
          >
            <CircularProgress size={60} thickness={3} />
          </Box>
          
          <Typography variant="h4" sx={{ fontWeight: 600, mb: 2 }}>
            Analizando Proyecto Go
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
            Generando análisis integral: APIs, concurrencia, arquitectura y mejores prácticas
          </Typography>
          
          {sessionId && (
            <Chip
              label={`Session: ${sessionId.slice(-8)}`}
              size="small"
              variant="outlined"
              sx={{ mb: 2 }}
            />
          )}
          
          {!isSocketConnected && (
            <Alert severity="warning" sx={{ mt: 2, borderRadius: 2 }}>
              WebSocket desconectado - El progreso puede no actualizarse en tiempo real
            </Alert>
          )}
        </CardContent>
      </Card>
    ) : (directoryTree || analysisDocument) && (
      <Box>
        {/* Resumen del análisis Go */}
        {summary && (
          <GoAnalysisSummary summary={summary} timestamp={timestamp} />
        )}

        <Grid container spacing={4}>
          {/* Panel izquierdo: Estadísticas Go */}
          <Grid item xs={12} lg={4}>
            {directoryTree && (
              <Card
                sx={{
                  mb: 3,
                  borderRadius: 2,
                  background: isDarkMode
                    ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
                    : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <CodeIcon sx={{ mr: 2, color: 'primary.main', fontSize: 28 }} />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Estructura del Proyecto Go
                    </Typography>
                  </Box>
                  <TreeView data={directoryTree} />
                </CardContent>
              </Card>
            )}
            
            {/* Estadísticas específicas de Go */}
            {projectStats && (
              <Card
                sx={{
                  borderRadius: 2,
                  background: isDarkMode
                    ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
                    : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <AnalyticsIcon sx={{ mr: 2, color: 'primary.main', fontSize: 28 }} />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Estadísticas del Proyecto Go
                    </Typography>
                  </Box>
                  
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center', p: 2 }}>
                        <Typography variant="h4" color="primary.main" sx={{ fontWeight: 'bold' }}>
                          {projectStats.go_files || 0}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Archivos Go
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center', p: 2 }}>
                        <Typography variant="h4" color="secondary.main" sx={{ fontWeight: 'bold' }}>
                          {projectStats.total_packages || 0}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Packages
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center', p: 2 }}>
                        <Typography variant="h4" color="success.main" sx={{ fontWeight: 'bold' }}>
                          {projectStats.total_functions || 0}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Funciones
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center', p: 2 }}>
                        <Typography variant="h4" color="info.main" sx={{ fontWeight: 'bold' }}>
                          {projectStats.total_methods || 0}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Métodos
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center', p: 2 }}>
                        <Typography variant="h4" color="warning.main" sx={{ fontWeight: 'bold' }}>
                          {projectStats.total_structs || 0}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Structs
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center', p: 2 }}>
                        <Typography variant="h4" color="error.main" sx={{ fontWeight: 'bold' }}>
                          {projectStats.total_interfaces || 0}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Interfaces
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>

                  {/* Imports más comunes específicos de Go */}
                  {projectStats.common_imports && projectStats.common_imports.length > 0 && (
                    <Box sx={{ mt: 3 }}>
                      <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                        Imports Más Utilizados:
                      </Typography>
                      <Stack spacing={1}>
                        {projectStats.common_imports.slice(0, 5).map(([importName, count], index) => (
                          <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                              {importName}
                            </Typography>
                            <Chip 
                              label={count} 
                              size="small" 
                              color="primary" 
                              variant="outlined"
                            />
                          </Box>
                        ))}
                      </Stack>
                    </Box>
                  )}
                </CardContent>
              </Card>
            )}
          </Grid>
          
          {/* Panel derecho: Documento Go */}
          {analysisDocument && (
            <Grid item xs={12} lg={8}>
              <Card
                sx={{
                  borderRadius: 2,
                  background: isDarkMode
                    ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
                    : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <Box
                      sx={{
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        borderRadius: 2,
                        p: 2,
                        mr: 3
                      }}
                    >
                      <CodeIcon sx={{ fontSize: 32, color: 'primary.main' }} />
                    </Box>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                        Análisis Integral Go
                      </Typography>
                      <Typography variant="body1" color="text.secondary">
                        Microservicios + APIs + Concurrencia + Arquitectura Cloud-Native
                      </Typography>
                    </Box>
                  </Box>

                  <Stack direction="row" spacing={1.5} sx={{ mb: 4 }} flexWrap="wrap">
                    <Chip 
                      icon={<ApiIcon />} 
                      label="APIs REST" 
                      color="primary"
                      variant="outlined"
                    />
                    <Chip 
                      icon={<CloudSyncIcon />} 
                      label="Concurrencia" 
                      color="secondary"
                      variant="outlined"
                    />
                    <Chip 
                      icon={<HubIcon />} 
                      label="Microservicios" 
                      color="success"
                      variant="outlined"
                    />
                    <Chip 
                      icon={<StorageIcon />} 
                      label="Acceso a Datos" 
                      color="info"
                      variant="outlined"
                    />
                    <Chip 
                      icon={<SecurityIcon />} 
                      label="Seguridad" 
                      color="error"
                      variant="outlined"
                    />
                  </Stack>

                  <Divider sx={{ mb: 3 }} />

                  {/* Visor de contenido simplificado para Go */}
                  <Box
                    sx={{
                      backgroundColor: isDarkMode ? '#1e1e1e' : '#f8f9fa',
                      borderRadius: 2,
                      p: 3,
                      maxHeight: '70vh',
                      overflow: 'auto',
                      border: `1px solid ${alpha(theme.palette.divider, 0.1)}`
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Documento de Análisis Go
                      </Typography>
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => {
                          const blob = new Blob([analysisDocument], { type: 'text/markdown' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `analisis-go-${projectName || 'proyecto'}.md`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                      >
                        Descargar
                      </Button>
                    </Box>
                    <Box
                      sx={{
                        fontFamily: 'monospace',
                        fontSize: '0.875rem',
                        lineHeight: 1.6,
                        whiteSpace: 'pre-wrap',
                        color: isDarkMode ? '#e0e0e0' : '#424242'
                      }}
                    >
                      {analysisDocument}
                    </Box>
                  </Box>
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

export default AnalizarCodigoGo 