/**
 * ProjectUploader.jsx - MODIFICADO PARA CARPETAS
 * Componente para subir CARPETAS COMPLETAS de código legacy y indexarlas en el grafo
 * Usa MUI y maneja la comunicación con el backend Flask
 */

import React, { useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  LinearProgress,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardContent,
  Grid,
  Chip,
  Stack,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  IconButton,
  Collapse,
  CircularProgress
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Folder as FolderIcon,
  Code as CodeIcon,
  FolderOpen as FolderOpenIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  InsertDriveFile as FileIcon
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';

const ProjectUploader = ({ onUploadComplete, onError }) => {
  const [projectName, setProjectName] = useState('');
  const [files, setFiles] = useState([]);
  const [folderStructure, setFolderStructure] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [indexResult, setIndexResult] = useState(null);
  const [error, setError] = useState(null);
  const [expandedFiles, setExpandedFiles] = useState(false);
  
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
  
  const steps = [
    'Seleccionar carpeta',
    'Analizar código',
    'Indexar en grafo',
    'Completado'
  ];

  // Función para procesar archivos de carpeta
  const processFolder = useCallback((fileList) => {
    const filesArray = Array.from(fileList);
    const structure = buildFolderStructure(filesArray);
    setFolderStructure(structure);
    setFiles(filesArray);
    
    // Extraer nombre del proyecto de la ruta
    if (filesArray.length > 0 && !projectName) {
      const path = filesArray[0].webkitRelativePath || filesArray[0].path || '';
      const folderName = path.split('/')[0];
      if (folderName) {
        setProjectName(folderName);
      }
    }
  }, [projectName]);

  // Construir estructura de carpetas para visualización
  const buildFolderStructure = (files) => {
    const structure = {};
    
    files.forEach(file => {
      const path = file.webkitRelativePath || file.name;
      const parts = path.split('/');
      let current = structure;
      
      parts.forEach((part, index) => {
        if (!current[part]) {
          current[part] = index === parts.length - 1 
            ? { type: 'file', size: file.size, file: file }
            : { type: 'folder', children: {} };
        }
        if (index < parts.length - 1) {
          current = current[part].children;
        }
      });
    });
    
    return structure;
  };

  // Contar archivos válidos de código
  const countValidFiles = (files) => {
    const validExtensions = ['.js', '.jsx', '.py', '.java', '.cpp', '.c', '.h', '.cs', 
                           '.php', '.rb', '.go', '.rs', '.ts', '.tsx', '.json', '.xml'];
    return files.filter(file => {
      const ext = '.' + file.name.split('.').pop().toLowerCase();
      return validExtensions.includes(ext);
    }).length;
  };

  const onDrop = useCallback((acceptedFiles) => {
    processFolder(acceptedFiles);
    setError(null);
  }, [processFolder]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/*': ['.js', '.jsx', '.py', '.java', '.cpp', '.c', '.h', '.cs', '.php', '.rb', '.go', '.rs', '.ts', '.tsx'],
      'application/*': ['.json', '.xml']
    },
    multiple: true
  });

  // Handler para input de carpeta nativo
  const handleFolderSelect = (event) => {
    const fileList = event.target.files;
    if (fileList && fileList.length > 0) {
      processFolder(fileList);
      setError(null);
    }
  };

  const handleRemoveFolder = () => {
    setFiles([]);
    setFolderStructure(null);
    setProjectName('');
  };

  const handleAnalyzeCode = async () => {
    if (!projectName.trim()) {
      setError('Por favor ingresa un nombre para el proyecto');
      return;
    }

    if (files.length === 0) {
      setError('Por favor selecciona una carpeta con archivos de código');
      return;
    }

    setUploading(true);
    setProgress(10);
    setError(null);
    setActiveStep(1);

    try {
      const formData = new FormData();
      formData.append('project_name', projectName);
      
      // Agregar todos los archivos con su ruta relativa
      files.forEach((file) => {
        const relativePath = file.webkitRelativePath || file.name;
        formData.append('files', file);
        formData.append('file_paths', relativePath);
      });

      setProgress(30);

      const response = await fetch(`${API_URL}/analyze-legacy`, {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error analizando código');
      }

      setAnalysisResult(data);
      setProgress(60);
      setActiveStep(2);

      await handleIndexInGraph(data);

    } catch (err) {
      console.error('Error en análisis:', err);
      setError(err.message || 'Error procesando archivos');
      if (onError) onError(err);
    } finally {
      setUploading(false);
    }
  };

  const handleIndexInGraph = async (analysis) => {
    try {
      setProgress(70);

      const response = await fetch(`${API_URL}/legacy-graph/index-project`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          project_name: projectName,
          analysis_result: analysis
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error indexando en grafo');
      }

      setIndexResult(data);
      setProgress(100);
      setActiveStep(3);

      if (onUploadComplete) {
        onUploadComplete(data);
      }

    } catch (err) {
      console.error('Error indexando:', err);
      setError(err.message || 'Error indexando en grafo');
      if (onError) onError(err);
    }
  };

  const handleReset = () => {
    setProjectName('');
    setFiles([]);
    setFolderStructure(null);
    setActiveStep(0);
    setProgress(0);
    setAnalysisResult(null);
    setIndexResult(null);
    setError(null);
    setExpandedFiles(false);
  };

  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    const colors = {
      'js': '#f7df1e',
      'jsx': '#61dafb',
      'py': '#3776ab',
      'java': '#007396',
      'cpp': '#00599c',
      'cs': '#239120',
      'php': '#777bb4',
      'rb': '#cc342d',
      'go': '#00add8',
      'rs': '#000000',
      'ts': '#3178c6',
      'tsx': '#3178c6'
    };
    return <CodeIcon sx={{ color: colors[ext] || '#666666' }} />;
  };

  // Renderizar estructura de carpetas recursivamente
  const renderFolderStructure = (structure, level = 0) => {
    return Object.entries(structure).map(([name, item]) => {
      if (item.type === 'folder') {
        return (
          <Box key={name} sx={{ ml: level * 2 }}>
            <ListItem dense>
              <ListItemIcon>
                <FolderIcon sx={{ color: '#FFA726' }} />
              </ListItemIcon>
              <ListItemText 
                primary={name}
                primaryTypographyProps={{ variant: 'body2', fontWeight: 'medium' }}
              />
            </ListItem>
            {renderFolderStructure(item.children, level + 1)}
          </Box>
        );
      } else {
        return (
          <ListItem key={name} dense sx={{ ml: (level + 1) * 2 }}>
            <ListItemIcon sx={{ minWidth: 36 }}>
              {getFileIcon(name)}
            </ListItemIcon>
            <ListItemText 
              primary={name}
              secondary={`${(item.size / 1024).toFixed(2)} KB`}
              primaryTypographyProps={{ variant: 'body2' }}
              secondaryTypographyProps={{ variant: 'caption' }}
            />
          </ListItem>
        );
      }
    });
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 1200, mx: 'auto', p: 3 }}>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
          Subir Proyecto de Código Legacy (Carpeta Completa)
        </Typography>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {uploading && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Procesando... {progress}%
            </Typography>
            <LinearProgress variant="determinate" value={progress} />
          </Box>
        )}

        {activeStep === 0 && (
          <Stack spacing={3}>
            <TextField
              label="Nombre del Proyecto"
              variant="outlined"
              fullWidth
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Ej: API_Users, ServiceLegacy, etc."
              disabled={uploading}
              helperText="Se auto-completará con el nombre de la carpeta seleccionada"
            />

            {/* Área de selección de carpeta */}
            <Paper
              sx={{
                p: 4,
                textAlign: 'center',
                border: '2px dashed',
                borderColor: isDragActive ? 'primary.main' : 'grey.300',
                bgcolor: isDragActive ? 'action.hover' : 'background.paper',
                transition: 'all 0.3s'
              }}
            >
              <FolderOpenIcon sx={{ fontSize: 80, color: 'primary.main', mb: 2 }} />
              
              <Typography variant="h6" gutterBottom>
                Selecciona una carpeta de proyecto
              </Typography>
              
              <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                Soporta: .js, .jsx, .py, .java, .cpp, .c, .cs, .php, .rb, .go, .rs, .ts, .tsx
              </Typography>

              {/* Input nativo para seleccionar carpeta */}
              <input
                type="file"
                webkitdirectory=""
                directory=""
                multiple
                onChange={handleFolderSelect}
                style={{ display: 'none' }}
                id="folder-input"
              />
              
              <label htmlFor="folder-input">
                <Button
                  variant="contained"
                  component="span"
                  size="large"
                  startIcon={<FolderOpenIcon />}
                >
                  Seleccionar Carpeta
                </Button>
              </label>

              <Typography variant="caption" display="block" sx={{ mt: 2 }} color="textSecondary">
                O arrastra la carpeta aquí
              </Typography>
            </Paper>

            {/* Mostrar estructura de carpeta seleccionada */}
            {folderStructure && files.length > 0 && (
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Box>
                      <Typography variant="h6">
                        Carpeta Seleccionada
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        {files.length} archivos totales · {countValidFiles(files)} archivos de código
                      </Typography>
                    </Box>
                    <Box>
                      <IconButton onClick={() => setExpandedFiles(!expandedFiles)}>
                        {expandedFiles ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                      </IconButton>
                      <IconButton onClick={handleRemoveFolder} color="error">
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>
                  
                  <Collapse in={expandedFiles}>
                    <Divider sx={{ mb: 2 }} />
                    <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
                      <List dense>
                        {renderFolderStructure(folderStructure)}
                      </List>
                    </Box>
                  </Collapse>
                </CardContent>
              </Card>
            )}

            <Button
              variant="contained"
              size="large"
              onClick={handleAnalyzeCode}
              disabled={uploading || !projectName.trim() || files.length === 0}
              startIcon={<UploadIcon />}
              fullWidth
            >
              Analizar y Subir Proyecto Completo
            </Button>
          </Stack>
        )}

        {activeStep === 1 && uploading && (
          <Box textAlign="center" py={4}>
            <CircularProgress size={60} sx={{ mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Analizando código...
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Extrayendo funciones, clases y dependencias de {files.length} archivos
            </Typography>
          </Box>
        )}

        {activeStep === 2 && uploading && (
          <Box textAlign="center" py={4}>
            <CircularProgress size={60} sx={{ mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Indexando en grafo de conocimiento...
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Creando relaciones y sincronizando con Neo4j
            </Typography>
          </Box>
        )}

        {activeStep === 3 && indexResult && (
          <Box>
            <Alert severity="success" icon={<CheckIcon />} sx={{ mb: 3 }}>
              ¡Proyecto indexado exitosamente en el grafo de conocimiento!
            </Alert>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Estadísticas del Análisis
                    </Typography>
                    <Divider sx={{ my: 2 }} />
                    <Stack spacing={2}>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2" color="textSecondary">
                          Archivos analizados:
                        </Typography>
                        <Chip label={indexResult.statistics?.files_analyzed || 0} color="primary" size="small" />
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2" color="textSecondary">
                          Funciones encontradas:
                        </Typography>
                        <Chip label={indexResult.statistics?.functions_found || 0} color="secondary" size="small" />
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2" color="textSecondary">
                          Entidades creadas:
                        </Typography>
                        <Chip label={indexResult.statistics?.entities || 0} color="success" size="small" />
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2" color="textSecondary">
                          Relaciones creadas:
                        </Typography>
                        <Chip label={indexResult.statistics?.relationships || 0} color="info" size="small" />
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Estado del Sistema
                    </Typography>
                    <Divider sx={{ my: 2 }} />
                    <Stack spacing={2}>
                      <Box display="flex" alignItems="center" gap={1}>
                        {indexResult.lightrag_indexed ? (
                          <CheckIcon color="success" />
                        ) : (
                          <ErrorIcon color="error" />
                        )}
                        <Typography variant="body2">
                          LightRAG: {indexResult.lightrag_indexed ? 'Indexado' : 'Error'}
                        </Typography>
                      </Box>
                      <Box display="flex" alignItems="center" gap={1}>
                        {indexResult.neo4j_synced ? (
                          <CheckIcon color="success" />
                        ) : (
                          <ErrorIcon color="error" />
                        )}
                        <Typography variant="body2">
                          Neo4j: {indexResult.neo4j_synced ? 'Sincronizado' : 'Error'}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="textSecondary">
                          Graph ID: {indexResult.graph_id}
                        </Typography>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                onClick={handleReset}
                startIcon={<UploadIcon />}
              >
                Subir Otro Proyecto
              </Button>
            </Box>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default ProjectUploader;