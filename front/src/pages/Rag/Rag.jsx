import React, { useState, useRef, useEffect } from 'react';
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
  Divider,
  Card,
  CardContent,
  useTheme,
  alpha
} from '@mui/material';
import {
  CloudUpload as CloudUploadIcon,
  Search as SearchIcon,
  Description as DescriptionIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Psychology as PsychologyIcon,
  DataObject as DataObjectIcon,
  Analytics as AnalyticsIcon,
  AutoAwesome as AutoAwesomeIcon,
  Memory as MemoryIcon,
  Folder as FolderIcon,
  InsertDriveFile as FileIcon,
  SmartToy as SmartToyIcon,
  Settings as SettingsIcon,
  Speed as SpeedIcon,
  IntegrationInstructions as IntegrationInstructionsIcon,
  Timeline as TimelineIcon,
  Storage as StorageIcon
} from '@mui/icons-material';
import axios from 'axios';

// Componente para mostrar resumen del sistema RAG con estilo LegadoRepomix
const RAGSystemSummary = ({ systemStatus, isConnected }) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';

  const metrics = [
    {
      label: 'Documentos',
      value: systemStatus?.total_documents || 0,
      icon: <DescriptionIcon />,
      color: theme.palette.primary.main
    },
    {
      label: 'Fragmentos',
      value: systemStatus?.total_chunks || 0,
      icon: <DataObjectIcon />,
      color: theme.palette.secondary.main
    },
    {
      label: 'Embeddings',
      value: systemStatus?.total_embeddings || 0,
      icon: <MemoryIcon />,
      color: theme.palette.info.main
    },
    {
      label: 'LLM Status',
      value: systemStatus?.llm_available ? 'Activo' : 'Inactivo',
      icon: <SmartToyIcon />,
      color: systemStatus?.llm_available ? theme.palette.success.main : theme.palette.error.main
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
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              borderRadius: '50%',
              p: 2,
              mr: 3
            }}
          >
            <PsychologyIcon sx={{ fontSize: 48, color: 'primary.main' }} />
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
              Sistema Activo
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
              Retrieval-Augmented Generation con IA Avanzada
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Estado: {isConnected ? 'Conectado y funcionando' : 'Desconectado'}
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
          <Chip
            label="Embeddings Semánticos"
            variant="outlined"
            size="small"
          />
          <Chip
            label="Búsqueda Multi-paso"
            variant="outlined"
            size="small"
          />
          {systemStatus?.llm_available && (
            <Chip
              label="Azure OpenAI Disponible"
              variant="outlined"
              size="small"
              color="success"
            />
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

// Componente para mostrar archivos cargados con estilo LegadoRepomix
const FileList = ({ files, onRemoveFile, onClearAll }) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';

  if (files.length === 0) return null;

  return (
    <Card
      variant="outlined"
      sx={{ 
        mt: 3,
        borderRadius: 2,
        border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
        maxHeight: 400, 
        overflow: 'auto'
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <StorageIcon sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Documentos Procesados
            </Typography>
            <Chip 
              label={`${files.length} archivos`}
              size="small"
              color="primary"
              variant="outlined"
              sx={{ ml: 2 }}
            />
          </Box>
          <Button
            variant="outlined"
            startIcon={<DeleteIcon />}
            onClick={onClearAll}
            size="small"
            color="error"
          >
            Limpiar Todo
          </Button>
        </Box>

        <Stack spacing={1}>
          {files.map((file, index) => (
            <Card 
              key={index} 
              variant="outlined" 
              sx={{ 
                border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  borderColor: theme.palette.primary.main,
                  transform: 'translateY(-1px)',
                  boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.1)}`
                }
              }}
            >
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 0 }}>
                    {file.status === 'success' ? (
                      <CheckCircleIcon sx={{ mr: 2, color: 'success.main' }} />
                    ) : (
                      <ErrorIcon sx={{ mr: 2, color: 'error.main' }} />
                    )}
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600 }}>
                        {file.filename}
                      </Typography>
                      {file.status === 'success' ? (
                        <Typography variant="caption" color="text.secondary">
                          {file.chunks_created} fragmentos • Tipo: {file.doc_type?.toUpperCase()}
                        </Typography>
                      ) : (
                        <Typography variant="caption" color="error">
                          {file.error}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                  <Button
                    size="small"
                    onClick={() => onRemoveFile(index)}
                    sx={{ ml: 1 }}
                    color="error"
                  >
                    <DeleteIcon fontSize="small" />
                  </Button>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
};

const Rag = () => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  
  // Estados principales
  const [files, setFiles] = useState([]);
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [systemStatus, setSystemStatus] = useState({ total_documents: 0, total_chunks: 0 });
  const [error, setError] = useState(null);
  const [useLLM, setUseLLM] = useState(false);
  const fileInputRef = useRef(null);

  const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

  // Obtener estado del sistema al cargar
  useEffect(() => {
    fetchSystemStatus();
  }, []);

  const fetchSystemStatus = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/rag2/status`);
      setSystemStatus(response.data);
    } catch (error) {
      console.error('Error fetching status:', error);
    }
  };

  const handleFileUpload = async (selectedFiles) => {
    if (!selectedFiles || selectedFiles.length === 0) return;

    setUploadLoading(true);
    setError(null);
    const uploadResults = [];

    for (let file of selectedFiles) {
      try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await axios.post(`${API_BASE_URL}/api/rag2/upload`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        uploadResults.push({
          ...response.data,
          file: file,
          status: 'success'
        });
      } catch (error) {
        uploadResults.push({
          filename: file.name,
          error: error.response?.data?.error || `Error: ${error.message}`,
          status: 'error'
        });
      }
    }

    setFiles(prev => [...prev, ...uploadResults]);
    setUploadLoading(false);
    fetchSystemStatus();
  };

  const handleFileInputChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    handleFileUpload(selectedFiles);
  };

  const handleQuery = async () => {
    if (!query.trim()) {
      setError('Por favor, ingresa una consulta');
      return;
    }

    setLoading(true);
    setResponse(null);
    setError(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/rag2/query`, {
        query: query,
        top_k: 5,
        use_llm: useLLM
      });

      setResponse(response.data);
    } catch (error) {
      setError(error.response?.data?.error || `Error: ${error.message}`);
    }

    setLoading(false);
  };

  const clearAllDocuments = async () => {
    try {
      await axios.post(`${API_BASE_URL}/api/rag2/clear`);
      setFiles([]);
      setResponse(null);
      setError(null);
      fetchSystemStatus();
    } catch (error) {
      console.error('Error clearing documents:', error);
    }
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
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
      {/* Header estilo LegadoRepomix */}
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
          Sistema  Avanzado
        </Typography>
        <Typography
          variant="h6"
          color="text.secondary"
          sx={{ mb: 3 }}
        >
          Retrieval-Augmented Generation + Búsqueda Semántica + IA Generativa
        </Typography>

        {/* Estadísticas rápidas */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Chip
            label=" Activo"
            color="success"
            variant="outlined"
            size="small"
          />
          <Chip
            label={systemStatus?.llm_available ? 'Azure OpenAI ✓' : 'LLM ✗'}
            color={systemStatus?.llm_available ? 'success' : 'error'}
            variant="outlined"
            size="small"
          />
          {systemStatus?.total_documents > 0 && (
            <Chip
              label={`${systemStatus.total_documents} Documentos`}
              color="info"
              variant="outlined"
              size="small"
            />
          )}
        </Box>
      </Box>

      {/* Resumen del sistema */}
      <RAGSystemSummary 
        systemStatus={systemStatus} 
        isConnected={true}
      />

      {/* Card principal de carga */}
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
            <CloudUploadIcon sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Cargar Documentos Fuente
            </Typography>
          </Box>
          
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Sube documentos en formato PDF, DOCX, TXT, CSV o XLSX para crear tu base de conocimiento inteligente
          </Typography>

          {/* Área de carga estilo LegadoRepomix */}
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
            {uploadLoading ? (
              <Box>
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
                  <CircularProgress size={40} />
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                  Procesando Documentos
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Extrayendo texto y generando embeddings semánticos
                </Typography>
              </Box>
            ) : (
              <Box>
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
                  <DataObjectIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                </Box>
                
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                  Seleccionar Documentos
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 600, mx: 'auto' }}>
                  El sistema procesará automáticamente el contenido y creará fragmentos semánticos optimizados para búsqueda inteligente
                </Typography>
                
                <Button
                  variant="contained"
                  component="label"
                  startIcon={<FolderIcon />}
                  size="large"
                  disabled={uploadLoading}
                  sx={{ borderRadius: 2 }}
                >
                  Explorar Documentos
                  <input
                    ref={fileInputRef}
                    type="file"
                    hidden
                    multiple
                    accept=".pdf,.docx,.txt,.csv,.xlsx"
                    onChange={handleFileInputChange}
                    disabled={uploadLoading}
                  />
                </Button>
                
                <Stack direction="row" spacing={1} sx={{ mt: 3 }} justifyContent="center">
                  <Chip label="PDF" size="small" variant="outlined" />
                  <Chip label="DOCX" size="small" variant="outlined" />
                  <Chip label="TXT" size="small" variant="outlined" />
                  <Chip label="CSV" size="small" variant="outlined" />
                  <Chip label="XLSX" size="small" variant="outlined" />
                </Stack>
              </Box>
            )}
          </Card>

          {/* Lista de archivos */}
          <FileList 
            files={files}
            onRemoveFile={removeFile}
            onClearAll={clearAllDocuments}
          />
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

      {/* Información del sistema */}
      {systemStatus.total_documents === 0 && (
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
              <IntegrationInstructionsIcon sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                ¿Cómo funciona ?
              </Typography>
            </Box>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Proceso Inteligente:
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
                      Carga documentos en múltiples formatos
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
                      Extracción inteligente de texto y metadatos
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
                      Fragmentación optimizada con embeddings semánticos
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
                      Búsqueda multi-paso con síntesis inteligente
                    </Typography>
                  </Box>
                </Stack>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Tecnologías Avanzadas:
                </Typography>
                
                <Stack spacing={1.5}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <MemoryIcon sx={{ mr: 2, color: 'primary.main', fontSize: 20 }} />
                    <Typography variant="body2">
                      <strong>Embeddings Semánticos</strong> con Sentence Transformers
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <SearchIcon sx={{ mr: 2, color: 'secondary.main', fontSize: 20 }} />
                    <Typography variant="body2">
                      <strong>Búsqueda Multi-paso</strong> con re-ranking inteligente
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <SmartToyIcon sx={{ mr: 2, color: 'success.main', fontSize: 20 }} />
                    <Typography variant="body2">
                      <strong>IA Generativa</strong> con Azure OpenAI
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <AnalyticsIcon sx={{ mr: 2, color: 'info.main', fontSize: 20 }} />
                    <Typography variant="body2">
                      <strong>Análisis Contextual</strong> y síntesis automática
                    </Typography>
                  </Box>
                </Stack>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Sección de consultas */}
      <Card
        sx={{
          background: isDarkMode
            ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
            : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
          borderRadius: 2,
          mb: 4
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <SearchIcon sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Consultar Base de Conocimiento
            </Typography>
          </Box>

          <Box component="form" onSubmit={(e) => { e.preventDefault(); handleQuery(); }}>
            <TextField
              fullWidth
              label="Escribe tu pregunta aquí..."
              variant="outlined"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="¿Qué información necesitas de tus documentos?"
              sx={{ mb: 3 }}
              multiline
              rows={3}
              disabled={loading || systemStatus.total_documents === 0}
            />

            {/* Configuración de respuesta */}
            <Card
              variant="outlined"
              sx={{ 
                mb: 3, 
                p: 2, 
                border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                bgcolor: alpha(theme.palette.primary.main, 0.02)
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <SettingsIcon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6">Modo de Respuesta</Typography>
              </Box>
              
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="subtitle1" sx={{ display: 'flex', alignItems: 'center' }}>
                    {useLLM ? (
                      <>
                        <SmartToyIcon sx={{ mr: 1, color: 'primary.main' }} />
                          IA Avanzada
                      </>
                    ) : (
                      <>
                        <MemoryIcon sx={{ mr: 1, color: 'secondary.main' }} />
                         Básico
                      </>
                    )}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {useLLM 
                      ? 'Respuestas generadas por IA con síntesis inteligente'
                      : 'Búsqueda semántica con análisis estructurado'}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Button
                    variant={useLLM ? "outlined" : "contained"}
                    onClick={() => setUseLLM(false)}
                    size="small"
                    sx={{ mr: 1 }}
                    disabled={loading}
                  >
                    Básico
                  </Button>
                  <Button
                    variant={useLLM ? "contained" : "outlined"}
                    onClick={() => setUseLLM(true)}
                    size="small"
                    disabled={loading || !systemStatus.llm_available}
                    color="primary"
                  >
                    IA Avanzada
                  </Button>
                </Box>
              </Box>
              
              {!systemStatus.llm_available && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    <strong>LLM no disponible:</strong> Solo está disponible el modo RAG básico. 
                    El sistema seguirá funcionando con búsqueda semántica y análisis contextual.
                  </Typography>
                </Alert>
              )}
            </Card>

            <Button
              variant="contained"
              color="primary"
              size="large"
              type="submit"
              disabled={loading || !query.trim() || systemStatus.total_documents === 0}
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : (useLLM ? <SmartToyIcon /> : <SpeedIcon />)}
              fullWidth
              sx={{
                py: 2,
                borderRadius: 2,
                fontSize: '1.1rem',
                fontWeight: 600
              }}
            >
              {loading 
                ? `Analizando ${useLLM ? 'IA Avanzada' : 'Básico'}...` 
                : `Consultar ${useLLM ? 'IA Avanzada' : 'Básico'}`}
            </Button>

            {systemStatus.total_documents === 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 2 }}>
                Carga al menos un documento para poder realizar consultas
              </Typography>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Indicador de carga */}
      {loading && (
        <Card
          sx={{
            background: isDarkMode
              ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
              : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
            border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            borderRadius: 2,
            mb: 4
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
              Procesando Consulta
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
              {useLLM 
                ? 'Realizando búsqueda semántica + síntesis con Azure OpenAI'
                : 'Realizando búsqueda semántica multi-paso y análisis contextual'}
            </Typography>
            
            <Box sx={{ 
              width: '100%', 
              bgcolor: alpha(theme.palette.primary.main, 0.1), 
              borderRadius: 1, 
              overflow: 'hidden' 
            }}>
              <Box sx={{
                width: '100%',
                height: 4,
                bgcolor: 'primary.main',
                animation: 'progressAnimation 2s linear infinite',
                '@keyframes progressAnimation': {
                  '0%': { transform: 'translateX(-100%)' },
                  '100%': { transform: 'translateX(100%)' }
                }
              }} />
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Resultados */}
      {response && (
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
            {/* Header de resultados */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Box
                sx={{
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  borderRadius: 2,
                  p: 2,
                  mr: 3
                }}
              >
                {response?.mode === 'llm_rag' ? (
                  <SmartToyIcon sx={{ fontSize: 32, color: 'primary.main' }} />
                ) : (
                  <MemoryIcon sx={{ fontSize: 32, color: 'secondary.main' }} />
                )}
              </Box>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                  Respuesta
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {response?.mode === 'llm_rag' 
                    ? 'Síntesis inteligente generada por Azure OpenAI'
                    : 'Análisis semántico con síntesis estructurada'}
                </Typography>
              </Box>
            </Box>

            {/* Métricas de la consulta */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={6} sm={3}>
                <Card
                  sx={{
                    textAlign: 'center',
                    p: 2,
                    background: alpha(theme.palette.primary.main, 0.05),
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
                  }}
                >
                  <Typography variant="h4" color="primary" sx={{ fontWeight: 'bold' }}>
                    {(response.confidence * 100).toFixed(1)}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Confianza
                  </Typography>
                </Card>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Card
                  sx={{
                    textAlign: 'center',
                    p: 2,
                    background: alpha(theme.palette.secondary.main, 0.05),
                    border: `1px solid ${alpha(theme.palette.secondary.main, 0.1)}`
                  }}
                >
                  <Typography variant="h4" color="secondary" sx={{ fontWeight: 'bold' }}>
                    {response.documents_analyzed}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Fuentes
                  </Typography>
                </Card>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Card
                  sx={{
                    textAlign: 'center',
                    p: 2,
                    background: alpha(theme.palette.success.main, 0.05),
                    border: `1px solid ${alpha(theme.palette.success.main, 0.1)}`
                  }}
                >
                  <Typography variant="h4" color="success.main" sx={{ fontWeight: 'bold' }}>
                    {response.total_chunks}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Fragmentos
                  </Typography>
                </Card>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Card
                  sx={{
                    textAlign: 'center',
                    p: 2,
                    background: alpha(theme.palette.info.main, 0.05),
                    border: `1px solid ${alpha(theme.palette.info.main, 0.1)}`
                  }}
                >
                  {response?.mode === 'llm_rag' ? (
                    <SmartToyIcon sx={{ fontSize: 32, color: 'primary.main' }} />
                  ) : (
                    <MemoryIcon sx={{ fontSize: 32, color: 'secondary.main' }} />
                  )}
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {response?.mode === 'llm_rag' ? 'IA Avanzada' : 'RAG Básico'}
                  </Typography>
                </Card>
              </Grid>
            </Grid>

            {/* Consulta original */}
            <Card
              variant="outlined"
              sx={{ 
                p: 3, 
                mb: 3, 
                bgcolor: alpha(theme.palette.primary.main, 0.02),
                border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
              }}
            >
              <Typography variant="subtitle1" color="primary" gutterBottom sx={{ fontWeight: 600 }}>
                Consulta procesada:
              </Typography>
              <Typography variant="body1" sx={{ fontStyle: 'italic', fontWeight: 500 }}>
                "{response.query}"
              </Typography>
            </Card>

            {/* Respuesta principal */}
            <Card
              variant="outlined"
              sx={{ 
                p: 4, 
                mb: 4,
                background: alpha(theme.palette.background.paper, 0.8),
                border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', fontWeight: 600 }}>
                <AnalyticsIcon sx={{ mr: 1 }} />
                Respuesta Sintetizada
              </Typography>
              <Divider sx={{ mb: 3 }} />
              <Typography 
                variant="body1" 
                sx={{ 
                  whiteSpace: 'pre-wrap', 
                  lineHeight: 1.8,
                  fontSize: '1.1rem'
                }}
              >
                {response.response}
              </Typography>
            </Card>

            {/* Fuentes utilizadas */}
            {response.sources && response.sources.length > 0 && (
              <Card
                variant="outlined"
                sx={{ 
                  p: 4,
                  background: alpha(theme.palette.background.paper, 0.8),
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
                }}
              >
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', fontWeight: 600 }}>
                  <DescriptionIcon sx={{ mr: 1 }} />
                  Fuentes Utilizadas ({response.sources.length})
                </Typography>
                <Divider sx={{ mb: 3 }} />
                <Grid container spacing={2}>
                  {response.sources.map((source, index) => (
                    <Grid item xs={12} key={index}>
                      <Card 
                        variant="outlined"
                        sx={{
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            borderColor: theme.palette.primary.main,
                            transform: 'translateY(-2px)',
                            boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.1)}`
                          }
                        }}
                      >
                        <CardContent sx={{ p: 3 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                              <FileIcon sx={{ mr: 2, color: 'primary.main' }} />
                              <Box>
                                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                  {source.filename}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  Fragmento {source.chunk_id} • Relevancia semántica
                                </Typography>
                              </Box>
                            </Box>
                            <Chip 
                              label={`${(source.score * 100).toFixed(1)}%`}
                              color={source.score > 0.7 ? 'success' : source.score > 0.5 ? 'warning' : 'default'}
                              size="small"
                              sx={{ fontWeight: 600 }}
                            />
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Card>
            )}
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default Rag;