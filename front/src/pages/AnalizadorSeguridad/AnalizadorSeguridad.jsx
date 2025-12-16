import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  Grid,
  Chip,
  Stack,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  Divider
} from '@mui/material';
import {
  Security as SecurityIcon,
  CloudDone as CloudDoneIcon,
  Delete as DeleteIcon,
  Upload as UploadIcon,
  BugReport as BugReportIcon,
  Code as CodeIcon,
  FolderOpen as FolderOpenIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import axios from 'axios';
import io from 'socket.io-client';

// Importar componentes compartidos
import AnalysisProgress from '../shared/AnalysisProgress';
import ProjectStats from '../shared/ProjectStats';
import ContentViewer from '../shared/ContentViewer';
import TreeView from '../shared/TreeView';

// Configuración de lenguajes soportados
const SUPPORTED_LANGUAGES = {
  'java-spring-boot': {
    name: 'Java Spring Boot',
    description: 'Análisis de seguridad para aplicaciones Spring Boot',
    icon: '☕',
    endpoint: '/api/analizarJavaSpringBoot/zip',
    socketEvent: 'java_analysis_progress',
    extensions: ['.java', '.properties', '.yml', '.yaml', '.xml'],
    color: 'primary',
    features: [
      'SQL Injection',
      'XSS Detection',
      'CSRF Protection',
      'Authentication Issues',
      'Authorization',
      'Spring Security',
      'Dependency Check'
    ]
  },
  'c-legacy': {
    name: 'C/C++ Legacy',
    description: 'Análisis de seguridad para código C/C++ legacy',
    icon: '🔧',
    endpoint: '/api/analizarCLegacy/zip',
    socketEvent: 'c_analysis_progress',
    extensions: ['.c', '.h', '.cpp', '.hpp', '.cc', '.cxx'],
    color: 'secondary',
    features: [
      'Buffer Overflow',
      'Memory Leaks',
      'Use-After-Free',
      'Null Pointer',
      'Integer Overflow',
      'Race Conditions',
      'Unsafe Functions'
    ]
  }
};

// Componente para mostrar resumen de seguridad
const SecuritySummary = ({ summary, language, timestamp }) => {
  const getSeverityColor = (score) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  return (
    <Paper sx={{ mb: 3, p: 2, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
      <Grid container spacing={2} alignItems="center">
        <Grid item>
          <SecurityIcon sx={{ fontSize: 40 }} />
        </Grid>
        <Grid item xs>
          <Typography variant="h6" gutterBottom>
            Análisis de Seguridad completado - {SUPPORTED_LANGUAGES[language]?.name}
          </Typography>
          <Typography variant="body2">
            Análisis realizado el: {new Date().toLocaleString()}
          </Typography>
          {summary?.total_vulnerabilities !== undefined && (
            <Typography 
              variant="body2" 
              color={summary.total_vulnerabilities > 10 ? "error.main" : summary.total_vulnerabilities > 5 ? "warning.main" : "success.main"}
            >
              {summary.total_vulnerabilities > 0 ? '⚠' : '✅'} Vulnerabilidades detectadas: {summary.total_vulnerabilities}
            </Typography>
          )}
          {summary?.average_security_score !== undefined && (
            <Typography variant="body2" color={getSeverityColor(summary.average_security_score) + '.main'}>
              🛡️ Puntuación de seguridad promedio: {summary.average_security_score}/100
            </Typography>
          )}
          {summary?.critical_files !== undefined && (
            <Typography variant="body2" color={summary.critical_files > 0 ? "error.main" : "success.main"}>
              {summary.critical_files > 0 ? '🔴' : '🟢'} Archivos críticos: {summary.critical_files}
            </Typography>
          )}
        </Grid>
        <Grid item>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary.contrastText">
                {summary?.total_files || 0}
              </Typography>
              <Typography variant="caption">
                Archivos analizados
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary.contrastText">
                {summary?.total_vulnerabilities || 0}
              </Typography>
              <Typography variant="caption">
                Vulnerabilidades
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary.contrastText">
                {summary?.average_security_score?.toFixed(0) || 0}
              </Typography>
              <Typography variant="caption">
                Score Seguridad
              </Typography>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Paper>
  );
};

const AnalizadorSeguridad = () => {
  // Estados principales
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [projectName, setProjectName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [securityReport, setSecurityReport] = useState('');
  const [analyzedFiles, setAnalyzedFiles] = useState([]);
  const [summary, setSummary] = useState(null);
  const [timestamp, setTimestamp] = useState('');
  const [folderStructure, setFolderStructure] = useState(null);
  const [viewMode, setViewMode] = useState(0);
  const [socket, setSocket] = useState(null);
  const [analysisProgress, setAnalysisProgress] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSocketConnected, setIsSocketConnected] = useState(false);

  // Configurar WebSocket
  useEffect(() => {
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
    const newSocket = io(API_BASE_URL);
    
    newSocket.on('connect', () => {
      console.log('WebSocket conectado para análisis de seguridad');
      setIsSocketConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('WebSocket desconectado');
      setIsSocketConnected(false);
    });

    // Escuchar eventos de progreso para ambos lenguajes
    Object.values(SUPPORTED_LANGUAGES).forEach(lang => {
      newSocket.on(lang.socketEvent, (data) => {
        console.log(`Progreso ${lang.name}:`, data);
        if (sessionId && data.session_id === sessionId) {
          setAnalysisProgress(data);
        }
      });
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [sessionId]);

  // Función para verificar si un archivo es permitido
  const isAllowedFile = (filename) => {
    if (!selectedLanguage) return false;
    
    const langConfig = SUPPORTED_LANGUAGES[selectedLanguage];
    const ext = '.' + filename.split('.').pop().toLowerCase();
    return langConfig.extensions.includes(ext);
  };

  // Función para construir estructura de carpetas
  const buildFolderStructure = (files) => {
    const structure = { 
      name: projectName || 'Proyecto de Seguridad', 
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
    if (!selectedLanguage) {
      setError('Por favor, primero selecciona un lenguaje');
      return;
    }

    const files = Array.from(event.target.files);
    
    if (files.length === 0) {
      setError('No se seleccionaron archivos');
      return;
    }

    const validFiles = files.filter(file => isAllowedFile(file.name));
    
    if (validFiles.length === 0) {
      setError(`No se encontraron archivos ${SUPPORTED_LANGUAGES[selectedLanguage].name} válidos`);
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

  // Función handleSubmit
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedLanguage) {
      setError('Por favor, selecciona un lenguaje');
      return;
    }

    if (selectedFiles.length === 0) {
      setError('Por favor, selecciona una carpeta con archivos');
      return;
    }

    if (!projectName.trim()) {
      setError('Por favor, ingresa un nombre para el proyecto');
      return;
    }

    const newSessionId = `security-${selectedLanguage}-${Date.now()}`;
    setSessionId(newSessionId);
    
    setLoading(true);
    setIsAnalyzing(true);
    setError(null);
    
    setAnalysisProgress({ 
      session_id: newSessionId, 
      progress: 0, 
      phase: 'Preparando análisis de seguridad...', 
      current_chunk: 0, 
      total_chunks: 1 
    });

    try {
      console.log('Creando ZIP para análisis de seguridad...');
      const zipBlob = await createZipFromFiles(selectedFiles);
      
      const formData = new FormData();
      formData.append('zip_file', zipBlob, `${projectName}.zip`);
      formData.append('project_name', projectName.trim());
      
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
      const endpoint = SUPPORTED_LANGUAGES[selectedLanguage].endpoint;

      console.log(`Enviando a: ${API_BASE_URL}${endpoint}`);
      
      const response = await axios.post(`${API_BASE_URL}${endpoint}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        timeout: 600000
      });

      console.log('Respuesta del análisis:', response.data);
      
      setSecurityReport(response.data.security_report || '');
      setAnalyzedFiles(response.data.analyzed_files || []);
      setSummary(response.data.summary || null);
      setTimestamp(response.data.timestamp || '');
      
      setIsAnalyzing(false);
      setAnalysisProgress(null);
      
    } catch (err) {
      console.error("Error en análisis de seguridad:", err);
      setError(err.response?.data?.error || err.message || 'Error al analizar el código');
      setIsAnalyzing(false);
      setAnalysisProgress(null);
    } finally {
      setLoading(false);
    }
  };

  const clearSelection = () => {
    setSelectedFiles([]);
    setFolderStructure(null);
    setProjectName('');
    setError(null);
    setAnalysisProgress(null);
    setSessionId(null);
    setIsAnalyzing(false);
    setSecurityReport('');
    setAnalyzedFiles([]);
    setSummary(null);
    setTimestamp('');
  };

  const handleLanguageChange = (event) => {
    const newLanguage = event.target.value;
    setSelectedLanguage(newLanguage);
    
    // Limpiar selección de archivos si cambia el lenguaje
    if (selectedFiles.length > 0) {
      setSelectedFiles([]);
      setFolderStructure(null);
      setError(null);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Cabecera */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <SecurityIcon sx={{ mr: 2, color: 'primary.main', fontSize: 40 }} />
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Analizador de Seguridad Multi-Lenguaje
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Análisis avanzado de vulnerabilidades con IA - Reportes detallados con soluciones
          </Typography>
          
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
            WebSocket: {isSocketConnected ? '🟢 Conectado' : '🔴 Desconectado'}
            {' | '}
            Versión: Security Analyzer v1.0
          </Typography>
        </Box>
      </Box>

      {/* COMPONENTE 1: Progreso del análisis */}
      <AnalysisProgress 
        progressData={analysisProgress} 
        isVisible={isAnalyzing || loading} 
        isConnected={isSocketConnected}
        analysisType={selectedLanguage ? `Análisis de Seguridad - ${SUPPORTED_LANGUAGES[selectedLanguage].name}` : "Análisis de Seguridad"}
      />

      {/* Sección de entrada */}
      <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Configuración del análisis de seguridad
        </Typography>
        
        <Box component="form" onSubmit={handleSubmit}>
          {/* Selector de lenguaje */}
          <FormControl fullWidth sx={{ mb: 3 }}>
            <InputLabel>Selecciona el lenguaje</InputLabel>
            <Select
              value={selectedLanguage}
              onChange={handleLanguageChange}
              disabled={loading}
              label="Selecciona el lenguaje"
            >
              <MenuItem value="">
                <em>-- Selecciona un lenguaje --</em>
              </MenuItem>
              {Object.entries(SUPPORTED_LANGUAGES).map(([key, lang]) => (
                <MenuItem key={key} value={key}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="h6">{lang.icon}</Typography>
                    <Box>
                      <Typography variant="body1">{lang.name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {lang.description}
                      </Typography>
                    </Box>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Mostrar características del lenguaje seleccionado */}
          {selectedLanguage && (
            <Card sx={{ mb: 3, bgcolor: 'info.light', color: 'info.contrastText' }}>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom>
                  <BugReportIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Vulnerabilidades detectadas en {SUPPORTED_LANGUAGES[selectedLanguage].name}:
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
                  {SUPPORTED_LANGUAGES[selectedLanguage].features.map((feature, idx) => (
                    <Chip 
                      key={idx} 
                      label={feature} 
                      size="small" 
                      color="primary"
                      variant="outlined"
                    />
                  ))}
                </Stack>
              </CardContent>
            </Card>
          )}

          {/* Nombre del proyecto */}
          <TextField
            fullWidth
            label="Nombre del proyecto"
            variant="outlined"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="Mi Proyecto Seguro"
            sx={{ mb: 3 }}
            required
            disabled={loading || !selectedLanguage}
          />

          {/* Selector de carpeta */}
          <Box sx={{
            border: '2px dashed #ccc',
            borderRadius: 2,
            p: 4,
            textAlign: 'center',
            transition: 'border-color 0.3s',
            '&:hover': {
              borderColor: 'primary.main'
            }
          }}>
            <SecurityIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Seleccionar carpeta con código
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {selectedLanguage 
                ? `Haz clic para seleccionar carpeta con archivos ${SUPPORTED_LANGUAGES[selectedLanguage].name}`
                : 'Primero selecciona un lenguaje'
              }
            </Typography>
            
            <Button
              variant="outlined"
              component="label"
              startIcon={<FolderOpenIcon />}
              size="large"
              disabled={loading || !selectedLanguage}
            >
              Seleccionar Carpeta
              <input
                type="file"
                hidden
                webkitdirectory=""
                directory=""
                multiple
                onChange={handleFolderSelect}
                disabled={loading || !selectedLanguage}
              />
            </Button>
            
            {selectedLanguage && (
              <Typography variant="caption" display="block" sx={{ mt: 2 }} color="text.secondary">
                Extensiones: {SUPPORTED_LANGUAGES[selectedLanguage].extensions.join(', ')}
              </Typography>
            )}
          </Box>

          {/* Vista previa de archivos seleccionados */}
          {folderStructure && (
            <Paper variant="outlined" sx={{ mt: 2, maxHeight: 300, overflow: 'auto', border: '1px solid #e0e0e0', borderRadius: 1, p: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Archivos encontrados ({selectedFiles.length})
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
              <TreeView data={folderStructure} />
            </Paper>
          )}

          {/* Botón de análisis */}
          <Button
            variant="contained"
            color="primary"
            size="large"
            type="submit"
            disabled={loading || selectedFiles.length === 0 || !selectedLanguage}
            startIcon={loading ? <CircularProgress size={20} /> : <SecurityIcon />}
            sx={{ mt: 3 }}
            fullWidth
          >
            {loading 
              ? 'Analizando seguridad...' 
              : `Analizar seguridad (${selectedFiles.length} archivos)`
            }
          </Button>
        </Box>
      </Paper>

      {/* Mensaje de error */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Mensaje informativo */}
      {!selectedFiles.length && !securityReport && (
        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="body2">
            <strong>¿Cómo funciona el analizador?</strong>
          </Typography>
          <Typography variant="body2">
            1. Selecciona el lenguaje de programación de tu proyecto
          </Typography>
          <Typography variant="body2">
            2. Carga la carpeta con tu código fuente
          </Typography>
          <Typography variant="body2">
            3. El analizador detectará vulnerabilidades específicas del lenguaje
          </Typography>
          <Typography variant="body2">
            4. Obtendrás un reporte detallado con:
          </Typography>
          <Typography variant="body2" sx={{ pl: 2 }}>
            • Vulnerabilidades encontradas con código específico
          </Typography>
          <Typography variant="body2" sx={{ pl: 2 }}>
            • Nivel de severidad (Crítico/Alto/Medio/Bajo)
          </Typography>
          <Typography variant="body2" sx={{ pl: 2 }}>
            • Soluciones con ejemplos de código corregido
          </Typography>
          <Typography variant="body2" sx={{ pl: 2 }}>
            • Plan de remediación priorizado
          </Typography>
        </Alert>
      )}

      {/* Sección de resultados */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', height: 200 }}>
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Analizando seguridad del código...
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Detectando vulnerabilidades y generando reporte
          </Typography>
          {sessionId && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
              Session ID: {sessionId}
            </Typography>
          )}
        </Box>
      ) : securityReport && (
        <Box>
          {/* Resumen de seguridad */}
          {summary && (
            <SecuritySummary 
              summary={summary} 
              language={selectedLanguage}
              timestamp={timestamp} 
            />
          )}

          {/* Reporte de seguridad */}
          <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <BugReportIcon sx={{ mr: 2, color: 'error.main', fontSize: 32 }} />
              <Box>
                <Typography variant="h5" gutterBottom>
                  Reporte de Seguridad
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Análisis completo de vulnerabilidades con soluciones
                </Typography>
              </Box>
            </Box>

            <Stack direction="row" spacing={1} sx={{ mb: 3 }} flexWrap="wrap">
              <Chip 
                icon={<WarningIcon />} 
                label="Vulnerabilidades Detectadas" 
                color="error" 
                variant="outlined" 
                size="small" 
              />
              <Chip 
                icon={<CodeIcon />} 
                label="Código Corregido" 
                color="success" 
                variant="outlined" 
                size="small" 
              />
              <Chip 
                icon={<SecurityIcon />} 
                label="Mejores Prácticas" 
                color="primary" 
                variant="outlined" 
                size="small" 
              />
            </Stack>

            <ContentViewer
              content={securityReport}
              title="Reporte de Seguridad"
              filename={`reporte-seguridad-${projectName || 'proyecto'}-${timestamp}.md`}
              viewMode={viewMode}
              setViewMode={setViewMode}
            />
          </Paper>

          {/* Archivos analizados */}
          {analyzedFiles.length > 0 && (
            <Paper elevation={3} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Archivos Analizados ({analyzedFiles.length})
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                {analyzedFiles.slice(0, 10).map((file, idx) => (
                  <Grid item xs={12} sm={6} md={4} key={idx}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle2" noWrap>
                          {file.filename}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Score: {file.security_score}/100
                        </Typography>
                        <Box sx={{ mt: 1 }}>
                          <Chip 
                            label={`${Object.values(file.security_vulnerabilities || {}).reduce((acc, v) => acc + (Array.isArray(v) ? v.length : 0), 0)} vulnerabilidades`}
                            size="small"
                            color={file.security_score < 50 ? "error" : file.security_score < 70 ? "warning" : "success"}
                          />
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          )}
        </Box>
      )}
    </Container>
  );
};

export default AnalizadorSeguridad;