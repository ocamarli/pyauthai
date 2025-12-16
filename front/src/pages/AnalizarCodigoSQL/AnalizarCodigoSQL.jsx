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
  Stack
} from '@mui/material';
import {
  Storage as StorageIcon,
  CloudDone as CloudDoneIcon,
  Delete as DeleteIcon,
  Upload as UploadIcon,
  AccountTree as SchemaIcon,
  TableChart,
  Security as SecurityIcon,
  Speed as SpeedIcon,
  Code as CodeIcon,
  FolderOpen as FolderOpenIcon
} from '@mui/icons-material';
import axios from 'axios';
import io from 'socket.io-client';

// Importar solo los 4 componentes esenciales
import AnalysisProgress from '../shared/AnalysisProgress';
import ProjectStats from '../shared/ProjectStats';
import ContentViewer from '../shared/ContentViewer';
import TreeView from '../shared/TreeView';

// Componente para mostrar resumen del análisis SQL
const SQLAnalysisSummary = ({ summary, sqlAnalysis, timestamp }) => {
  return (
    <Paper sx={{ mb: 3, p: 2, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
      <Grid container spacing={2} alignItems="center">
        <Grid item>
          <CloudDoneIcon sx={{ fontSize: 40 }} />
        </Grid>
        <Grid item xs>
          <Typography variant="h6" gutterBottom>
            Análisis Ultra-Detallado SQL completado exitosamente
          </Typography>
          <Typography variant="body2">
            {summary?.upload_method === 'zip_upload' ? 'Método: Archivo ZIP subido' : 'Método: Selección directa de carpeta'}
          </Typography>
          <Typography variant="body2">
            Análisis realizado el: {new Date().toLocaleString()}
          </Typography>
          {summary?.analysis_type && (
            <Typography variant="body2" color="success.main">
              ✓ Tipo: {summary.analysis_type.replace(/_/g, ' ')}
            </Typography>
          )}
          {sqlAnalysis?.database_engines && (
            <Typography variant="body2" color="success.main">
              ✓ Motores de BD: {sqlAnalysis.database_engines.join(', ')}
            </Typography>
          )}
          {sqlAnalysis?.total_procedures !== undefined && (
            <Typography variant="body2" color="info.main">
              📋 Procedimientos almacenados: {sqlAnalysis.total_procedures}
            </Typography>
          )}
          {sqlAnalysis?.total_functions !== undefined && (
            <Typography variant="body2" color="info.main">
              🔧 Funciones: {sqlAnalysis.total_functions}
            </Typography>
          )}
          {sqlAnalysis?.total_tables !== undefined && (
            <Typography variant="body2" color="info.main">
              🗃️ Tablas analizadas: {sqlAnalysis.total_tables}
            </Typography>
          )}
          {sqlAnalysis?.total_views !== undefined && (
            <Typography variant="body2" color="info.main">
              👁️ Vistas: {sqlAnalysis.total_views}
            </Typography>
          )}
          {sqlAnalysis?.total_triggers !== undefined && (
            <Typography variant="body2" color="info.main">
              ⚡ Triggers: {sqlAnalysis.total_triggers}
            </Typography>
          )}
          {sqlAnalysis?.security_assessment?.security_risks_identified !== undefined && (
            <Typography variant="body2" color={sqlAnalysis.security_assessment.security_risks_identified > 0 ? "error.main" : "success.main"}>
              {sqlAnalysis.security_assessment.security_risks_identified > 0 ? '⚠' : '✓'} Riesgos de seguridad: {sqlAnalysis.security_assessment.security_risks_identified}
            </Typography>
          )}
          {sqlAnalysis?.performance_assessment?.optimization_opportunities !== undefined && (
            <Typography variant="body2" color="warning.main">
              🔧 Oportunidades de optimización: {sqlAnalysis.performance_assessment.optimization_opportunities}
            </Typography>
          )}
        </Grid>
        <Grid item>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary.contrastText">
                {summary?.files_analyzed || 0}
              </Typography>
              <Typography variant="caption">
                Archivos SQL analizados
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary.contrastText">
                {summary?.total_lines_analyzed?.toLocaleString() || 0}
              </Typography>
              <Typography variant="caption">
                Líneas de código SQL
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary.contrastText">
                {summary?.database_objects_identified || 0}
              </Typography>
              <Typography variant="caption">
                Objetos de BD
              </Typography>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Paper>
  );
};

const AnalizarCodigoSQL = () => {
  // Estados principales
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [projectName, setProjectName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [analysisDocument, setAnalysisDocument] = useState('');
  const [analyzedFiles, setAnalyzedFiles] = useState([]);
  const [directoryTree, setDirectoryTree] = useState(null);
  const [projectStats, setProjectStats] = useState(null);
  const [sqlAnalysis, setSqlAnalysis] = useState(null);
  const [ultraDetailedMetrics, setUltraDetailedMetrics] = useState(null);
  const [summary, setSummary] = useState(null);
  const [timestamp, setTimestamp] = useState('');
  const [folderStructure, setFolderStructure] = useState(null);
  const [viewMode, setViewMode] = useState(0);
  const [socket, setSocket] = useState(null);
  const [analysisProgress, setAnalysisProgress] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSocketConnected, setIsSocketConnected] = useState(false);

  // Extensiones permitidas para SQL y bases de datos (del backend)
  const allowedExtensions = [
    '.sql', '.ddl', '.dml', '.dql', '.dcl',
    '.mysql', '.my', '.cnf',
    '.pgsql', '.postgresql', '.pg',
    '.ora', '.oracle', '.plsql', '.pls', '.pkb', '.pks',
    '.tsql', '.sqlserver', '.mssql',
    '.sqlite', '.sqlite3', '.db',
    '.script', '.dump', '.backup',
    '.proc', '.func', '.trigger', '.view',
    '.conf', '.config', '.ini', '.properties'
  ];

  // Configurar WebSocket
  useEffect(() => {
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
    const newSocket = io(API_BASE_URL);
    
    newSocket.on('connect', () => {
      console.log('WebSocket conectado para análisis SQL Ultra-Detallado');
      setIsSocketConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('WebSocket desconectado');
      setIsSocketConnected(false);
    });

    newSocket.on('sql_analysis_progress', (data) => {
      console.log('Progreso SQL Ultra-Detallado recibido:', data);
      if (sessionId && data.session_id === sessionId) {
        setAnalysisProgress(data);
      }
    });

    newSocket.on('sql_analysis_complete', (data) => {
      console.log('Análisis SQL Ultra-Detallado completado:', data);
      if (sessionId && data.session_id === sessionId) {
        setIsAnalyzing(false);
        setAnalysisProgress(null);
      }
    });

    newSocket.on('sql_analysis_error', (data) => {
      console.log('Error en análisis SQL:', data);
      if (sessionId && data.session_id === sessionId) {
        setIsAnalyzing(false);
        setError(data.error);
        setAnalysisProgress(null);
      }
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [sessionId]);

  // Función para verificar si un archivo es permitido
  const isAllowedFile = (filename) => {
    const ext = '.' + filename.split('.').pop().toLowerCase();
    return allowedExtensions.includes(ext) || 
           ['README.md', 'schema.txt', 'database.txt'].includes(filename);
  };

  // Función para construir estructura de carpetas
  const buildFolderStructure = (files) => {
    const structure = { 
      name: projectName || 'Sistema de Base de Datos Legacy', 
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
      setError('No se encontraron archivos SQL válidos en la carpeta seleccionada');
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
    
    if (selectedFiles.length === 0) {
      setError('Por favor, selecciona una carpeta con archivos SQL');
      return;
    }

    if (!projectName.trim()) {
      setError('Por favor, ingresa un nombre para el proyecto');
      return;
    }

    const newSessionId = `sql-ultra-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setSessionId(newSessionId);
    
    setLoading(true);
    setIsAnalyzing(true);
    setError(null);
    
    setAnalysisProgress({ 
      session_id: newSessionId, 
      progress: 0, 
      phase: 'Preparando análisis ultra-detallado SQL y estableciendo conexión...', 
      current_chunk: 0, 
      total_chunks: 1 
    });

    try {
      console.log('Creando ZIP de archivos SQL para análisis ultra-detallado...');
      const zipBlob = await createZipFromFiles(selectedFiles);
      
      if (!isSocketConnected) {
        setAnalysisProgress(prev => ({ 
          ...prev, 
          progress: 25, 
          phase: 'Subiendo archivos SQL al servidor para análisis ultra-granular...' 
        }));
      }
      
      const formData = new FormData();
      formData.append('zip_file', zipBlob, `${projectName}.zip`);
      formData.append('project_name', projectName.trim());
      
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';

      console.log('Enviando solicitud de análisis SQL Ultra-Detallado al backend...');
      // ENDPOINT CORRECTO del backend
      const response = await axios.post(`${API_BASE_URL}/api/analizarSQLUltraDetallado/zip`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        timeout: 600000 // 10 minutos timeout para análisis largo
      });

      console.log('Respuesta del análisis SQL Ultra-Detallado:', response.data);
      
      // Procesar respuesta según estructura del backend
      setAnalysisDocument(response.data.analysis_document || '');
      setAnalyzedFiles(response.data.analyzed_files || []);
      setDirectoryTree(response.data.directory_tree || folderStructure);
      setProjectStats(response.data.project_stats || null);
      setSqlAnalysis(response.data.sql_analysis || null);
      setUltraDetailedMetrics(response.data.ultra_detailed_sql_metrics || null);
      setSummary(response.data.summary || null);
      setTimestamp(response.data.timestamp || '');
      
      // Limpiar progreso al finalizar con éxito
      setIsAnalyzing(false);
      setAnalysisProgress(null);
      
    } catch (err) {
      console.error("Error en análisis SQL Ultra-Detallado:", err);
      setError(err.response?.data?.error || err.message || 'Ocurrió un error al analizar el código SQL');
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
    setAnalysisDocument('');
    setAnalyzedFiles([]);
    setDirectoryTree(null);
    setProjectStats(null);
    setSqlAnalysis(null);
    setUltraDetailedMetrics(null);
    setSummary(null);
    setTimestamp('');
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Cabecera */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <StorageIcon sx={{ mr: 2, color: 'primary.main', fontSize: 40 }} />
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Análisis Ultra-Detallado SQL - Nivel Granular Objeto por Objeto
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Selecciona una carpeta con código SQL para generar un análisis ultra-granular con máximo detalle técnico
          </Typography>
          
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
            WebSocket: {isSocketConnected ? '🟢 Conectado' : '🔴 Desconectado'}
            {' | '}
            Versión: Ultra-Detallado Granular v1.0
          </Typography>
        </Box>
      </Box>

      {/* COMPONENTE 1: Progreso del análisis */}
      <AnalysisProgress 
        progressData={analysisProgress} 
        isVisible={isAnalyzing || loading} 
        isConnected={isSocketConnected}
        analysisType="Análisis Ultra-Detallado SQL (Nivel Objeto por Objeto)"
      />

      {/* Sección de entrada */}
      <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Configuración del análisis ultra-detallado SQL
        </Typography>
        
        <Box component="form" onSubmit={handleSubmit} sx={{ mb: 4 }}>
          {/* Nombre del proyecto */}
          <TextField
            fullWidth
            label="Nombre del proyecto de base de datos"
            variant="outlined"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="Mi Sistema de Base de Datos Legacy"
            sx={{ mb: 3 }}
            required
            disabled={loading}
          />

          {/* Selector de carpeta - INCORPORADO DIRECTAMENTE */}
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
            <StorageIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Seleccionar carpeta con código SQL
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Haz clic para seleccionar una carpeta que contenga archivos SQL, procedimientos almacenados, esquemas, etc.
            </Typography>
            
            <Button
              variant="outlined"
              component="label"
              startIcon={<FolderOpenIcon />}
              size="large"
              disabled={loading}
            >
              Seleccionar Carpeta SQL
              <input
                type="file"
                hidden
                webkitdirectory="
                directory="
                multiple
                onChange={handleFolderSelect}
                disabled={loading}
              />
            </Button>
            
            <Typography variant="caption" display="block" sx={{ mt: 2 }} color="text.secondary">
              Extensiones soportadas: {allowedExtensions.slice(0, 10).join(', ')}...
            </Typography>
          </Box>

          {/* Vista previa de archivos seleccionados */}
          {folderStructure && (
            <Paper variant="outlined" sx={{ mt: 2, maxHeight: 300, overflow: 'auto', border: '1px solid #e0e0e0', borderRadius: 1, p: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Estructura de la carpeta ({selectedFiles.length} archivos SQL encontrados)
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
              {/* COMPONENTE 4: TreeView */}
              <TreeView data={folderStructure} />
            </Paper>
          )}

          {/* Botón de análisis */}
          <Button
            variant="contained"
            color="primary"
            size="large"
            type="submit"
            disabled={loading || selectedFiles.length === 0}
            startIcon={loading ? <CircularProgress size={20} /> : <UploadIcon />}
            sx={{ mt: 3 }}
            fullWidth
          >
            {loading ? 'Analizando SQL ultra-detallado...' : `Analizar proyecto SQL ultra-granular (${selectedFiles.length} archivos)`}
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
      {!selectedFiles.length && !analysisDocument && (
        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="body2">
            <strong>¿Qué analiza el sistema a nivel ultra-detallado?</strong>
          </Typography>
          <Typography variant="body2">
            • <strong>Tablas</strong> - Análisis columna por columna, constraints, índices, relaciones
          </Typography>
          <Typography variant="body2">
            • <strong>Procedimientos almacenados</strong> - Análisis línea por línea de lógica de negocio
          </Typography>
          <Typography variant="body2">
            • <strong>Funciones</strong> - Análisis detallado de parámetros, determinismo y complejidad
          </Typography>
          <Typography variant="body2">
            • <strong>Triggers</strong> - Identificación de dependencias y eventos
          </Typography>
          <Typography variant="body2">
            • <strong>Vistas</strong> - Análisis de complejidad de queries subyacentes
          </Typography>
          <Typography variant="body2">
            • <strong>Índices</strong> - Evaluación de efectividad y oportunidades de optimización
          </Typography>
          <Typography variant="body2">
            • <strong>Queries</strong> - Análisis query por query con métricas de performance
          </Typography>
          <Typography variant="body2">
            • <strong>Seguridad</strong> - Identificación de vulnerabilidades SQL injection
          </Typography>
          <Typography variant="body2">
            • <strong>Complejidad</strong> - Métricas ciclomáticas y distribución por archivo
          </Typography>
          <Typography variant="body2">
            • <strong>Calidad</strong> - Scoring de mantenibilidad, legibilidad y mejores prácticas
          </Typography>
        </Alert>
      )}

      {/* Sección de resultados */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', height: 200 }}>
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Analizando código SQL con máximo detalle granular...
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Generando documento ultra-detallado objeto por objeto
          </Typography>
          {sessionId && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
              Session ID: {sessionId}
            </Typography>
          )}
          {!isSocketConnected && (
            <Typography variant="caption" color="warning.main" sx={{ mt: 1 }}>
              ⚠ WebSocket desconectado - El progreso puede no actualizarse en tiempo real
            </Typography>
          )}
        </Box>
      ) : (directoryTree || analysisDocument) && (
        <Box>
          {/* Resumen del análisis SQL */}
          {summary && (
            <SQLAnalysisSummary 
              summary={summary} 
              sqlAnalysis={sqlAnalysis}
              timestamp={timestamp} 
            />
          )}

          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
            {/* Panel izquierdo: Estadísticas y estructura */}
            <Box sx={{ width: { xs: '100%', md: '35%' } }}>
              {directoryTree && (
                <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                    <SchemaIcon sx={{ mr: 1 }} /> Estructura del Proyecto SQL
                  </Typography>
                  {/* COMPONENTE 4: TreeView para estructura final */}
                  <TreeView data={directoryTree} />
                </Paper>
              )}
              
              {/* COMPONENTE 2: Estadísticas */}
              {projectStats && (
                <ProjectStats 
                  stats={projectStats} 
                  codeAnalysis={sqlAnalysis} 
                  title="Estadísticas Ultra-Detalladas SQL"
                />
              )}
              
              {/* Métricas Ultra-Detalladas adicionales */}
              {ultraDetailedMetrics && (
                <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Métricas Ultra-Granulares
                  </Typography>
                  <Stack spacing={1}>
                    <Chip 
                      label={`Análisis: ${ultraDetailedMetrics.analysis_depth}`} 
                      size="small" 
                      color="primary"
                    />
                    <Chip 
                      label={`Objetos BD: ${ultraDetailedMetrics.total_database_objects?.tables || 0} tablas`} 
                      size="small" 
                    />
                    <Chip 
                      label={`Procedimientos: ${ultraDetailedMetrics.total_database_objects?.procedures || 0}`} 
                      size="small" 
                    />
                    <Chip 
                      label={`Funciones: ${ultraDetailedMetrics.total_database_objects?.functions || 0}`} 
                      size="small" 
                    />
                    <Chip 
                      label={`Complejidad Avg: ${ultraDetailedMetrics.average_complexity?.toFixed(2) || 0}`} 
                      size="small"
                      color="warning"
                    />
                    {ultraDetailedMetrics.quality_scores && (
                      <>
                        <Chip 
                          label={`Mantenibilidad: ${ultraDetailedMetrics.quality_scores.average_maintainability?.toFixed(1) || 0}/100`} 
                          size="small"
                          color="info"
                        />
                        <Chip 
                          label={`Seguridad: ${ultraDetailedMetrics.quality_scores.average_security?.toFixed(1) || 0}/100`} 
                          size="small"
                          color={ultraDetailedMetrics.quality_scores.average_security > 70 ? "success" : "error"}
                        />
                      </>
                    )}
                  </Stack>
                </Paper>
              )}
            </Box>
            
            {/* Panel derecho: Documento Ultra-Detallado */}
            {analysisDocument && (
              <Box sx={{ width: { xs: '100%', md: '65%' } }}>
                <Paper elevation={3} sx={{ p: 3 }}>
                  {/* Header */}
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <StorageIcon sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
                    <Box>
                      <Typography variant="h5" gutterBottom>
                        Documentación Ultra-Detallada SQL
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Análisis Granular Objeto por Objeto
                      </Typography>
                    </Box>
                  </Box>

                  {/* Chips informativos */}
                  <Stack direction="row" spacing={1} sx={{ mb: 3 }} flexWrap="wrap">
                    <Chip 
                      icon={<TableChart />} 
                      label="Esquemas Ultra-Detallados" 
                      color="primary" 
                      variant="outlined" 
                      size="small" 
                    />
                    <Chip 
                      icon={<CodeIcon />} 
                      label="Procedimientos Granulares" 
                      color="secondary" 
                      variant="outlined" 
                      size="small" 
                    />
                    <Chip 
                      icon={<SecurityIcon />} 
                      label="Análisis Seguridad" 
                      color="error" 
                      variant="outlined" 
                      size="small" 
                    />
                    <Chip 
                      icon={<SpeedIcon />} 
                      label="Optimización Query" 
                      color="success" 
                      variant="outlined" 
                      size="small" 
                    />
                  </Stack>

                  {/* COMPONENTE 3: Visor de contenido */}
                  <ContentViewer
                    content={analysisDocument}
                    title="Análisis Ultra-Detallado SQL"
                    filename={`analisis-sql-ultra-detallado-${projectName || 'proyecto'}-${timestamp}.md`}
                    viewMode={viewMode}
                    setViewMode={setViewMode}
                  />
                </Paper>
              </Box>
            )}
          </Box>
        </Box>
      )}
    </Container>
  );
};

export default AnalizarCodigoSQL;