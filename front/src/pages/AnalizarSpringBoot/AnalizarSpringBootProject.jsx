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
  Coffee as JavaIcon,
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
  DataObject as DataObjectIcon,
  Api as ApiIcon,
  Storage as StorageIcon,
  WebAsset as WebAssetIcon,
  Settings as SettingsIcon
} from '@mui/icons-material';
import axios from 'axios';
import io from 'socket.io-client';

// Importar componentes (asumiendo que existen)
import AnalysisProgress from '../shared/AnalysisProgress';
import ProjectStats from '../shared/ProjectStats';
import ContentViewer from '../shared/ContentViewer';
import TreeView from '../shared/TreeView';

// Componente para mostrar resumen del análisis Spring Boot
const SpringBootAnalysisSummary = ({ summary, timestamp }) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';

  const metrics = [
    {
      label: 'Archivos Java',
      value: summary?.java_files || 0,
      icon: <JavaIcon />,
      color: '#ED8B00' // Java orange
    },
    {
      label: 'Controllers',
      value: summary?.controllers_found || 0,
      icon: <ApiIcon />,
      color: theme.palette.primary.main
    },
    {
      label: 'Services',
      value: summary?.services_found || 0,
      icon: <EngineeringIcon />,
      color: theme.palette.secondary.main
    },
    {
      label: 'Repositories',
      value: summary?.repositories_found || 0,
      icon: <StorageIcon />,
      color: theme.palette.info.main
    },
    {
      label: 'Endpoints',
      value: summary?.rest_endpoints || 0,
      icon: <WebAssetIcon />,
      color: theme.palette.success.main
    },
    {
      label: 'Dependencies',
      value: summary?.dependencies_count || 0,
      icon: <LibraryBooksIcon />,
      color: theme.palette.warning.main
    },
    {
      label: 'Vulnerabilidades',
      value: summary?.security_issues || 0,
      icon: <BugReportIcon />,
      color: summary?.security_issues > 0 ? theme.palette.error.main : theme.palette.success.main
    },
    {
      label: 'Configuraciones',
      value: summary?.config_files || 0,
      icon: <SettingsIcon />,
      color: theme.palette.info.dark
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
      <CardContent sx={{ p: 2, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Box sx={{ color: color, mb: 1 }}>
            {React.cloneElement(icon, { sx: { fontSize: 32 } })}
          </Box>
          <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', color: color, mb: 0.5 }}>
            {value}
          </Typography>
          <Typography variant="body2" component="div" sx={{ fontWeight: 600, textAlign: 'center' }}>
            {label}
          </Typography>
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
              bgcolor: alpha('#ED8B00', 0.1),
              borderRadius: '50%',
              p: 2,
              mr: 3
            }}
          >
            <CheckCircleIcon sx={{ fontSize: 48, color: 'success.main' }} />
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
              Análisis Spring Boot Completado
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
              Proyecto Java Spring Boot - {summary?.spring_boot_version || 'Versión detectada automáticamente'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Análisis realizado: {new Date().toLocaleString()}
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={2}>
          {metrics.map((metric, index) => (
            <Grid item xs={6} sm={4} md={3} key={index}>
              <StatCard {...metric} />
            </Grid>
          ))}
        </Grid>

        <Box sx={{ mt: 3, display: 'flex', flexWrap: 'wrap', gap: 2 }}>
          {summary?.spring_boot_version && (
            <Chip
              label={`Spring Boot ${summary.spring_boot_version}`}
              variant="outlined"
              size="small"
              sx={{ color: '#031b3bff' }} // Spring green
            />
          )}
          {summary?.java_version && (
            <Chip
              label={`Java ${summary.java_version}`}
              variant="outlined"
              size="small"
              sx={{ color: '#ED8B00' }} // Java orange
            />
          )}
          {summary?.build_tool && (
            <Chip
              label={summary.build_tool}
              variant="outlined"
              size="small"
            />
          )}
          {summary?.database_detected && (
            <Chip
              label={`DB: ${summary.database_detected}`}
              variant="outlined"
              size="small"
            />
          )}
          {summary?.has_microservices && (
            <Chip
              label="Arquitectura Microservicios"
              variant="outlined"
              size="small"
              color="primary"
            />
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

const AnalizarSpringBootProject = () => {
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
  const [viewMode, setViewMode] = useState(0);

  // Estados para WebSocket y progreso
  const [socket, setSocket] = useState(null);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  
  // Estados de progreso
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [progressTitle, setProgressTitle] = useState('');
  const [progressSubtitle, setProgressSubtitle] = useState('');

  // Estado para configuración LLM
  const [llmConfig, setLlmConfig] = useState({
    provider: 'azure_openai',
    model: 'o1',
    deployment_name: 'o1',
    api_version: '2024-12-01-preview',
    temperature: 1,
    max_tokens: null,
    status: 'not_tested'
  });

  // Extensiones permitidas para proyectos Spring Boot
  const allowedExtensions = [
    // Java files
    '.java', '.class', '.jar', '.war',
    // Spring Boot configuration
    '.properties', '.yml', '.yaml', '.xml',
    // Build files
    'pom.xml', 'build.gradle', 'gradle.properties', 'settings.gradle',
    // Documentation
    '.md', '.txt', '.adoc',
    // Web resources
    '.html', '.css', '.js', '.json', '.jsp', '.ftl', '.thymeleaf',
    // Database
    '.sql', '.jpa', '.hibernate',
    // Docker and deployment
    'Dockerfile', '.dockerignore', 'docker-compose.yml',
    // Testing
    '.feature', '.spec'
  ];

  // Spring Boot specific files
  const springBootFiles = [
    'application.properties',
    'application.yml', 
    'application.yaml',
    'bootstrap.properties',
    'bootstrap.yml',
    'application-dev.properties',
    'application-prod.properties',
    'application-test.properties',
    'logback.xml',
    'logback-spring.xml'
  ];

  // WebSocket setup
  useEffect(() => {
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
    console.log('Conectando WebSocket a:', API_BASE_URL);
    const newSocket = io(API_BASE_URL, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
      forceNew: true
    });
    
    newSocket.on('connect', () => {
      console.log('WebSocket CONECTADO exitosamente a:', API_BASE_URL);
      console.log('Socket ID:', newSocket.id);
      setIsSocketConnected(true);
    });

    newSocket.on('disconnect', (reason) => {
      console.log('WebSocket DESCONECTADO. Razón:', reason);
      setIsSocketConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('ERROR de conexión WebSocket:', error);
      setIsSocketConnected(false);
    });

    newSocket.on('error', (error) => {
      console.error('ERROR general WebSocket:', error);
      setIsSocketConnected(false);
    });

    newSocket.onAny((eventName, ...args) => {
      console.log('EVENTO WebSocket recibido:', eventName, 'Datos:', args);
    });

    newSocket.on('progress_update', (data) => {
      console.log('===== EVENTO PROGRESS_UPDATE RECIBIDO =====');
      console.log('Datos completos:', JSON.stringify(data, null, 2));
      
      if (data && typeof data === 'object') {
        console.log('Estructura válida detectada');
        
        if (typeof data.progress === 'number') {
          const newProgress = Math.min(100, Math.max(0, data.progress));
          setProgressPercent(newProgress);
          console.log('PROGRESO ACTUALIZADO:', newProgress, '%');
        }
        
        if (data.title && typeof data.title === 'string') {
          setProgressTitle(data.title);
          console.log('TÍTULO ACTUALIZADO:', data.title);
        }
        
        if (data.subtitle && typeof data.subtitle === 'string') {
          setProgressSubtitle(data.subtitle);
          console.log('SUBTÍTULO ACTUALIZADO:', data.subtitle);
        }
        
        if (data.progress >= 100) {
          console.log('ANÁLISIS COMPLETADO AL 100%');
          setTimeout(() => {
            setIsAnalyzing(false);
            setProgressPercent(0);
            setProgressTitle('');
            setProgressSubtitle('');
            console.log('Estados resetados después de completion');
          }, 3000);
        }
      } else {
        console.warn('Estructura de datos inválida:', data);
      }
    });

    setSocket(newSocket);
    
    return () => {
      console.log('Desconectando WebSocket...');
      newSocket.disconnect();
    };
  }, []);

  // Función para verificar si un archivo es permitido
  const isAllowedFile = (filename) => {
    const ext = '.' + filename.split('.').pop().toLowerCase();
    const isSpringBootFile = springBootFiles.includes(filename);
    const hasValidExtension = allowedExtensions.includes(ext) || allowedExtensions.includes(filename);
    
    return isSpringBootFile || hasValidExtension || 
           ['README.md', 'LICENSE', 'CHANGELOG.md', 'mvnw', 'gradlew'].includes(filename);
  };

  // Función para construir estructura de carpetas
  const buildFolderStructure = (files) => {
    const structure = { 
      name: projectName || 'Proyecto Spring Boot', 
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
          file: file,
          isSpringBootConfig: springBootFiles.includes(fileName),
          isJavaFile: fileName.endsWith('.java')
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
      setError('No se encontraron archivos de Spring Boot en la carpeta seleccionada');
      return;
    }

    // Verificar que sea un proyecto Spring Boot válido
    const hasSpringBootIndicators = validFiles.some(file => 
      file.name === 'pom.xml' || 
      file.name === 'build.gradle' ||
      springBootFiles.includes(file.name) ||
      file.webkitRelativePath.includes('src/main/java')
    );

    if (!hasSpringBootIndicators) {
      setError('La carpeta seleccionada no parece ser un proyecto Spring Boot válido. Asegúrate de incluir pom.xml/build.gradle y estructura src/main/java');
      return;
    }

    const structure = buildFolderStructure(validFiles);
    
    setSelectedFiles(validFiles);
    setFolderStructure(structure);
    setError(null);

    // Auto-detectar nombre del proyecto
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
      setError('Por favor, selecciona una carpeta de proyecto Spring Boot');
      return;
    }

    if (!projectName.trim()) {
      setError('Por favor, ingresa un nombre para el proyecto');
      return;
    }

    const newSessionId = `springboot-session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    console.log('INICIANDO ANÁLISIS SPRING BOOT');
    console.log('Session ID generado:', newSessionId);
    
    setSessionId(newSessionId);
    setLoading(true);
    setIsAnalyzing(true);
    setError(null);
    
    setProgressPercent(0);
    setProgressTitle(`Iniciando análisis de ${projectName}`);
    setProgressSubtitle('Preparando proyecto Spring Boot...');

    try {
      console.log('Creando ZIP de proyecto Spring Boot...');
      const zipBlob = await createZipFromFiles(selectedFiles);
      console.log('ZIP creado. Tamaño:', (zipBlob.size / 1024 / 1024).toFixed(2), 'MB');
      
      setProgressPercent(5);
      setProgressSubtitle('Enviando al servidor...');
      
      const formData = new FormData();
      formData.append('zip_file', zipBlob, `${projectName}.zip`);
      formData.append('project_name', projectName.trim());
      formData.append('project_type', 'spring_boot');
      formData.append('llm_config', JSON.stringify(llmConfig));
      formData.append('session_id', newSessionId);
      
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
      
      const response = await axios.post(`${API_BASE_URL}/api/analizarSpringBoot/zip`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        timeout: 6000000
      });

      console.log('RESPUESTA HTTP RECIBIDA');
      
      if (response.data.llm_info) {
        setLlmConfig(prev => ({
          ...prev,
          ...response.data.llm_info,
          status: 'connected'
        }));
      }
      
      setAnalysisDocument(response.data.analysis_document || '');
      setAnalyzedFiles(response.data.analyzed_files || []);
      setDirectoryTree(response.data.directory_tree || folderStructure);
      setProjectStats(response.data.project_stats || null);
      setCodeAnalysis(response.data.code_analysis || null);
      setSummary(response.data.summary || null);
      setTimestamp(response.data.timestamp || '');
      
    } catch (err) {
      console.error('ERROR EN ANÁLISIS:', err);
      setError(err.response?.data?.error || err.message || 'Ocurrió un error al analizar el proyecto Spring Boot');
      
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
      {/* Header estilo Spring Boot */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          component="h1"
          gutterBottom
          sx={{
            fontWeight: 'bold',
            background: `linear-gradient(45deg, #031b3bff, #ED8B00)`, // Spring green to Java orange
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 1
          }}
        >
          Análisis Integral de Proyectos Spring Boot
        </Typography>
        <Typography
          variant="h6"
          color="text.secondary"
          sx={{ mb: 3 }}
        >
          Arquitectura + APIs + Seguridad + Microservicios + Migración
        </Typography>

        {/* Estadísticas rápidas */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Chip
            icon={<JavaIcon />}
            label={`${llmConfig.model} ${llmConfig.status === 'connected' ? '✓' : ''}`}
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
            <Chip
              label={`${selectedFiles.length} Archivos`}
              color="info"
              variant="outlined"
              size="small"
            />
          )}
          <Chip
            icon={<JavaIcon />}
            label="Spring Boot Ready"
            sx={{ 
              color: theme.palette.primary.main,
              borderColor: theme.palette.primary.main,
              '& .MuiChip-icon': { color: '#ED8B00' }
            }}
            variant="outlined"
            size="small"
          />
        </Box>
      </Box>

      {/* Componente de progreso */}
      <AnalysisProgress 
        progress={progressPercent}
        title={progressTitle}
        subtitle={progressSubtitle}
        isVisible={isAnalyzing || loading} 
        isConnected={isSocketConnected}
      />

      {/* Card principal */}
      <Card
        sx={{
          background: isDarkMode
            ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
            : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
          borderRadius: 2,
          overflow: 'hidden',
          mb: 4
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <JavaIcon sx={{ mr: 2, color: '#ED8B00', fontSize: 32 }} />
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Configuración del Proyecto Spring Boot
            </Typography>
          </Box>
          
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Nombre del proyecto Spring Boot"
              variant="outlined"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Mi Aplicación Spring Boot"
              required
              disabled={loading}
              sx={{ mb: 3 }}
            />

            <Card
              sx={{
                border: `2px dashed ${alpha(theme.palette.primary.main, 0.4)}`,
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
                  mb: 3,
                  border: `2px solid ${alpha('#ED8B00', 0.3)}`
                }}
              >
                <JavaIcon sx={{ fontSize: 40, color: '#ED8B00' }} />
              </Box>
              
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                Seleccionar Proyecto Spring Boot
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 600, mx: 'auto' }}>
                Selecciona la carpeta raíz de tu proyecto Spring Boot (debe contener pom.xml/build.gradle y estructura src/main/java)
              </Typography>
              
              <Button
                variant="contained"
                component="label"
                startIcon={<FolderOpenIcon />}
                size="large"
                disabled={loading}
                sx={{ 
                  borderRadius: 2,
                  bgcolor: theme.palette.primary.main,
                  '&:hover': { bgcolor: '#5A9B34' }
                }}
              >
                Explorar Proyecto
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

            {/* Vista previa de archivos */}
            {folderStructure && (
              <Card
                variant="outlined"
                sx={{ 
                  mt: 3,
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <SchemaIcon sx={{ mr: 1, color: '#031b3bff' }} />
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Estructura del Proyecto Spring Boot
                      </Typography>
                      <Chip 
                        label={`${selectedFiles.length} archivos`}
                        size="small"
                        sx={{ 
                          ml: 2,
                          color: theme.palette.primary.main,
                          borderColor: '#031b3bff'
                        }}
                        variant="outlined"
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
                fontWeight: 600,
                bgcolor: theme.palette.primary.main,
                '&:hover': { bgcolor: '#5A9B34' }
              }}
            >
              {loading 
                ? 'Analizando proyecto Spring Boot...' 
                : `Analizar Proyecto Spring Boot (${selectedFiles.length} archivos)`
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

      {/* Mensaje informativo */}
      {!selectedFiles.length && (
        <Card
          sx={{
            mb: 4,
            background: isDarkMode
              ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
              : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
            border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
            borderRadius: 2
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <JavaIcon sx={{ mr: 2, color: '#ED8B00', fontSize: 32 }} />
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                ¿Cómo funciona el análisis de Spring Boot?
              </Typography>
            </Box>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Proceso de Análisis:
                </Typography>
                
                <Stack spacing={2}>
                  <Box sx={{ display: 'flex', alignItems: 'start' }}>
                    <Chip
                      label="1"
                      size="small"
                      sx={{ 
                        mr: 2, 
                        mt: 0.5,
                        bgcolor: theme.palette.primary.main,
                        color: 'white'
                      }}
                    />
                    <Typography variant="body2">
                      Selecciona la carpeta raíz de tu proyecto Spring Boot
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'start' }}>
                    <Chip
                      label="2"
                      size="small"
                      sx={{ 
                        mr: 2, 
                        mt: 0.5,
                        bgcolor: '#ED8B00',
                        color: 'white'
                      }}
                    />
                    <Typography variant="body2">
                      Detección automática de Spring Boot, Maven/Gradle y estructura src/main/java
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
                      Análisis de Controllers, Services, Repositories, Entities y configuraciones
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
                      Generación de documento integral con arquitectura y recomendaciones
                    </Typography>
                  </Box>
                </Stack>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Análisis Integral Spring Boot:
                </Typography>
                
                <Stack spacing={1.5}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <ApiIcon sx={{ mr: 2, color: theme.palette.primary.main, fontSize: 20 }} />
                    <Typography variant="body2">
                      <strong>Inventario de APIs REST</strong> con endpoints y documentación
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <EngineeringIcon sx={{ mr: 2, color: '#ED8B00', fontSize: 20 }} />
                    <Typography variant="body2">
                      <strong>Análisis de arquitectura</strong> con patrones y capas identificadas
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <StorageIcon sx={{ mr: 2, color: theme.palette.info.main, fontSize: 20 }} />
                    <Typography variant="body2">
                      <strong>Modelo de datos</strong> con JPA entities y relaciones
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <SecurityIcon sx={{ mr: 2, color: theme.palette.error.main, fontSize: 20 }} />
                    <Typography variant="body2">
                      <strong>Análisis de seguridad</strong> con Spring Security y vulnerabilidades
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <DataObjectIcon sx={{ mr: 2, color: theme.palette.secondary.main, fontSize: 20 }} />
                    <Typography variant="body2">
                      <strong>Dependencias Maven/Gradle</strong> con análisis de versiones
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <BuildIcon sx={{ mr: 2, color: theme.palette.success.main, fontSize: 20 }} />
                    <Typography variant="body2">
                      <strong>Plan de modernización</strong> con microservicios y cloud-native
                    </Typography>
                  </Box>
                </Stack>
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: '#031b3bff' }}>
                Archivos Detectados Automáticamente
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
                <Chip label="*.java" size="small" variant="outlined" sx={{ color: '#ED8B00', borderColor: '#ED8B00' }} />
                <Chip label="pom.xml" size="small" variant="outlined" />
                <Chip label="build.gradle" size="small" variant="outlined" />
                <Chip label="application.yml" size="small" variant="outlined" sx={{ color: theme.palette.primary.main, borderColor: '#031b3bff' }} />
                <Chip label="@RestController" size="small" variant="outlined" />
                <Chip label="@Service" size="small" variant="outlined" />
                <Chip label="@Repository" size="small" variant="outlined" />
                <Chip label="@Entity" size="small" variant="outlined" />
                <Chip label="Dockerfile" size="small" variant="outlined" />
                <Chip label="*.sql" size="small" variant="outlined" />
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Sección de resultados */}
      {loading ? (
        <Card
          sx={{
            background: isDarkMode
              ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
              : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
            border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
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
                mb: 3,
                border: `3px solid ${alpha('#ED8B00', 0.3)}`
              }}
            >
              <CircularProgress size={60} thickness={3} sx={{ color: '#031b3bff' }} />
            </Box>
            
            <Typography variant="h4" sx={{ fontWeight: 600, mb: 2 }}>
              Analizando Proyecto Spring Boot
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
              Generando análisis integral de arquitectura, APIs, seguridad y plan de modernización
            </Typography>
            
            {sessionId && (
              <Chip
                label={`Session: ${sessionId.slice(-8)}`}
                size="small"
                variant="outlined"
                sx={{ 
                  mb: 2,
                  color: theme.palette.primary.main,
                  borderColor: '#031b3bff'
                }}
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
          {/* Resumen del análisis */}
          {summary && (
            <SpringBootAnalysisSummary summary={summary} timestamp={timestamp} />
          )}

          <Grid container spacing={4}>
            {/* Panel izquierdo: Estadísticas y estructura */}
            <Grid item xs={12} lg={4}>
              {directoryTree && (
                <Card
                  sx={{
                    mb: 3,
                    borderRadius: 2,
                    background: isDarkMode
                      ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
                      : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                      <JavaIcon sx={{ mr: 2, color: '#ED8B00', fontSize: 28 }} />
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Estructura Spring Boot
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
                  title="Estadísticas del Proyecto Spring Boot"
                />
              )}
            </Grid>
            
            {/* Panel derecho: Documento Integral */}
            {analysisDocument && (
              <Grid item xs={12} lg={8}>
                <Card
                  sx={{
                    borderRadius: 2,
                    background: isDarkMode
                      ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
                      : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`
                  }}
                >
                  <CardContent sx={{ p: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                      <Box
                        sx={{
                          bgcolor: alpha(theme.palette.primary.main, 0.1),
                          borderRadius: 2,
                          p: 2,
                          mr: 3,
                          border: `2px solid ${alpha('#ED8B00', 0.3)}`
                        }}
                      >
                        <JavaIcon sx={{ fontSize: 32, color: '#ED8B00' }} />
                      </Box>
                      <Box>
                        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                          Análisis Integral Spring Boot
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                          Arquitectura + APIs + Seguridad + Microservicios + Modernización
                        </Typography>
                      </Box>
                    </Box>

                    <Stack direction="row" spacing={1.5} sx={{ mb: 4 }} flexWrap="wrap">
                      <Chip 
                        icon={<ApiIcon />} 
                        label="APIs REST" 
                        sx={{ 
                          color: theme.palette.primary.main,
                          borderColor: '#031b3bff'
                        }}
                        variant="outlined"
                      />
                      <Chip 
                        icon={<EngineeringIcon />} 
                        label="Arquitectura" 
                        sx={{ 
                          color: '#ED8B00',
                          borderColor: '#ED8B00'
                        }}
                        variant="outlined"
                      />
                      <Chip 
                        icon={<StorageIcon />} 
                        label="Modelo de Datos" 
                        color="info"
                        variant="outlined"
                      />
                      <Chip 
                        icon={<SecurityIcon />} 
                        label="Seguridad" 
                        color="error"
                        variant="outlined"
                      />
                      <Chip 
                        icon={<DataObjectIcon />} 
                        label="Dependencias" 
                        color="secondary"
                        variant="outlined"
                      />
                      <Chip 
                        icon={<BuildIcon />} 
                        label="Modernización" 
                        color="success"
                        variant="outlined"
                      />
                    </Stack>

                    <Divider sx={{ mb: 3 }} />

                    <ContentViewer
                      content={analysisDocument}
                      title="Análisis Integral Spring Boot"
                      filename={`analisis-spring-boot-${projectName || 'proyecto'}.md`}
                      viewMode={viewMode}
                      setViewMode={setViewMode}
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

export default AnalizarSpringBootProject;