import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Snackbar,
  LinearProgress,
  useTheme,
  alpha,
  TextField,
  InputAdornment,
  FormControlLabel,
  Checkbox,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Tooltip
} from '@mui/material';
import {
  Upload as UploadIcon,
  MoreVert as MoreVertIcon,
  Delete as DeleteIcon,
  FolderOpen as FolderIcon,
  Code as CodeIcon,
  Storage as StorageIcon,
  Assessment as AssessmentIcon,
  Search as SearchIcon,
  Description as FileIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';

const ProyectosAnalisis = ({ onUpdate }) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  const folderInputRef = useRef(null);
  
  // ✅ API Base URL
  const API_BASE_URL = 'http://127.0.0.1:5000';
  
  // Estados principales
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [migrating, setMigrating] = useState(false);
  
  // Estados de diálogos
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  
  // Estados del formulario de upload
  const [uploadForm, setUploadForm] = useState({
    projectName: '',
    description: '',
    selectedFolder: null,
    filteredFiles: []
  });
  
  // Estados de progreso y opciones
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadOptions, setUploadOptions] = useState({
    analyzeCode: true,
    generateGraph: true,
    extractMetrics: true
  });
  
  // Estados de notificaciones
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [anchorEl, setAnchorEl] = useState(null);

  // Extensiones de archivos soportadas
  const SUPPORTED_CODE_EXTENSIONS = useMemo(() => [
    '.js', '.jsx', '.ts', '.tsx',
    '.py', '.java', '.cpp', '.c', '.h',
    '.cs', '.php', '.rb', '.go', '.rs',
    '.html', '.css', '.scss', '.less',
    '.json', '.xml', '.yml', '.yaml',
    '.md', '.txt', '.sql', '.sh'
  ], []);

  const FILE_TYPE_MAP = useMemo(() => ({
    'js': 'JavaScript', 'jsx': 'React', 'ts': 'TypeScript', 'tsx': 'React TS',
    'py': 'Python', 'java': 'Java', 'cpp': 'C++', 'c': 'C', 'h': 'Header',
    'cs': 'C#', 'php': 'PHP', 'rb': 'Ruby', 'go': 'Go', 'rs': 'Rust',
    'html': 'HTML', 'css': 'CSS', 'scss': 'SCSS', 'less': 'LESS',
    'json': 'JSON', 'xml': 'XML', 'yml': 'YAML', 'yaml': 'YAML',
    'md': 'Markdown', 'txt': 'Text', 'sql': 'SQL', 'sh': 'Shell'
  }), []);

  const LANGUAGE_MAP = useMemo(() => ({
    'js': 'javascript', 'jsx': 'javascript', 'ts': 'typescript', 'tsx': 'typescript',
    'py': 'python', 'java': 'java', 'cpp': 'cpp', 'c': 'c',
    'cs': 'csharp', 'php': 'php', 'rb': 'ruby', 'go': 'go', 'rs': 'rust'
  }), []);

  const showSnackbar = useCallback((message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const getFileType = useCallback((filename) => {
    const extension = filename.split('.').pop()?.toLowerCase();
    return FILE_TYPE_MAP[extension] || 'Code';
  }, [FILE_TYPE_MAP]);

  const getLanguageFromFiles = useCallback((files) => {
    const extensions = files.map(file => file.name.split('.').pop()?.toLowerCase());
    const counts = {};
    
    extensions.forEach(ext => {
      counts[ext] = (counts[ext] || 0) + 1;
    });
    
    const mostCommon = Object.entries(counts).sort(([,a], [,b]) => b - a)[0];
    return LANGUAGE_MAP[mostCommon?.[0]] || 'mixed';
  }, [LANGUAGE_MAP]);

  const getLanguageColor = useCallback((language) => {
    switch (language?.toLowerCase()) {
      case 'python': return 'primary';
      case 'javascript':
      case 'typescript': return 'warning';
      case 'java': return 'error';
      case 'cpp':
      case 'c': return 'info';
      case 'csharp': return 'secondary';
      default: return 'default';
    }
  }, []);

  const getStatusColor = useCallback((status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'processing': return 'warning';
      case 'failed': return 'error';
      default: return 'default';
    }
  }, []);

  const resetUploadForm = useCallback(() => {
    setUploadForm({
      projectName: '',
      description: '',
      selectedFolder: null,
      filteredFiles: []
    });
    if (folderInputRef.current) {
      folderInputRef.current.value = '';
    }
  }, []);

  // ✅ NUEVO: Migrar proyectos existentes de localStorage al backend
  const migrateProjectsToBackend = useCallback(async () => {
    try {
      const savedProjects = localStorage.getItem('base-conocimiento-projects');
      if (!savedProjects) {
        console.log('📦 [MIGRATE] No hay proyectos en localStorage para migrar');
        return;
      }

      const localProjects = JSON.parse(savedProjects);
      if (localProjects.length === 0) {
        console.log('📦 [MIGRATE] localStorage vacío, no hay nada que migrar');
        return;
      }

      console.log(`🔄 [MIGRATE] Migrando ${localProjects.length} proyectos al backend...`);
      setMigrating(true);

      const response = await fetch(`${API_BASE_URL}/api/v1/proyectos/migrate-from-localstorage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ projects: localProjects })
      });

      const result = await response.json();

      if (result.success) {
        console.log(`✅ [MIGRATE] Migrados ${result.migrated_count} proyectos`);
        showSnackbar(`Migrados ${result.migrated_count} proyectos al backend`, 'success');
        
        // Limpiar localStorage después de migración exitosa
        localStorage.removeItem('base-conocimiento-projects');
      } else {
        console.warn('⚠️ [MIGRATE] Error en migración:', result.error);
      }
    } catch (error) {
      console.error('❌ [MIGRATE] Error:', error);
    } finally {
      setMigrating(false);
    }
  }, [showSnackbar]);

  // ✅ CORREGIDO: Cargar proyectos del BACKEND
  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      console.log('📂 [PROJECTS] Cargando del backend...');
      
      const response = await fetch(`${API_BASE_URL}/api/v1/proyectos`);
      const data = await response.json();
      
      if (data.success) {
        setProjects(data.items || []);
        console.log('✅ [PROJECTS] Cargados:', data.items.length);
        
        // Si no hay proyectos en el backend, intentar migrar desde localStorage
        if (data.items.length === 0) {
          const savedProjects = localStorage.getItem('base-conocimiento-projects');
          if (savedProjects) {
            const localProjects = JSON.parse(savedProjects);
            if (localProjects.length > 0) {
              console.log('🔄 [PROJECTS] Detectados proyectos en localStorage, migrando...');
              await migrateProjectsToBackend();
              // Recargar después de migrar
              const newResponse = await fetch(`${API_BASE_URL}/api/v1/proyectos`);
              const newData = await newResponse.json();
              if (newData.success) {
                setProjects(newData.items || []);
              }
            }
          }
        }
      } else {
        showSnackbar('Error cargando proyectos', 'error');
      }
    } catch (error) {
      console.error('❌ [PROJECTS] Error:', error);
      showSnackbar('Error de conexión con el servidor', 'error');
    } finally {
      setLoading(false);
    }
  }, [showSnackbar, migrateProjectsToBackend]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleFolderSelect = useCallback((event) => {
    const files = Array.from(event.target.files);
    
    if (files.length === 0) {
      setUploadForm(prev => ({
        ...prev,
        selectedFolder: null,
        filteredFiles: []
      }));
      return;
    }
    
    const codeFiles = files.filter(file => {
      const extension = '.' + file.name.split('.').pop().toLowerCase();
      return SUPPORTED_CODE_EXTENSIONS.includes(extension);
    });
    
    console.log('📁 [PROJECT UPLOAD] Folder selected:', {
      totalFiles: files.length,
      codeFiles: codeFiles.length
    });
    
    if (codeFiles.length === 0) {
      showSnackbar('No se encontraron archivos de código', 'warning');
      return;
    }
    
    const folderName = files[0].webkitRelativePath?.split('/')[0] || 'Selected Folder';
    setUploadForm(prev => ({
      ...prev,
      selectedFolder: folderName,
      filteredFiles: codeFiles,
      projectName: prev.projectName || folderName
    }));
  }, [SUPPORTED_CODE_EXTENSIONS, showSnackbar]);

  // ✅ CORREGIDO: Enviar proyecto al BACKEND
// ✅ FUNCIÓN ACTUALIZADA: Envía archivos físicamente al backend
const handleUploadProject = async () => {
  if (!uploadForm.selectedFolder || !uploadForm.projectName.trim()) {
    showSnackbar('Por favor completa los campos requeridos', 'error');
    return;
  }

  setUploading(true);
  setUploadProgress(0);

  try {
    console.log('📤 [UPLOAD] Iniciando subida de proyecto...');
    
    // ✅ 1. CREAR FormData (como con PDFs)
    const formData = new FormData();
    
    // Agregar metadatos
    formData.append('project_name', uploadForm.projectName.trim());
    formData.append('description', uploadForm.description?.trim() || '');
    formData.append('folder_name', uploadForm.selectedFolder);
    
    // ✅ 2. AGREGAR ARCHIVOS FÍSICAMENTE
    console.log(`📦 [UPLOAD] Agregando ${uploadForm.filteredFiles.length} archivos...`);
    
    for (const file of uploadForm.filteredFiles) {
      formData.append('files', file, file.webkitRelativePath || file.name);
      // También enviar el path relativo como metadato
      formData.append(`path_${file.name}`, file.webkitRelativePath || file.name);
    }
    
    setUploadProgress(20);
    console.log('✅ [UPLOAD] FormData preparado');

    // ✅ 3. ENVIAR AL BACKEND
    console.log('🚀 [UPLOAD] Enviando al backend...');
    
    const response = await fetch(`${API_BASE_URL}/api/v1/proyectos/upload-files`, {
      method: 'POST',
      body: formData  // ⚠️ NO enviar Content-Type (FormData lo maneja automáticamente)
    });

    setUploadProgress(80);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error en la respuesta del servidor');
    }

    const result = await response.json();
    console.log('📥 [UPLOAD] Respuesta del backend:', result);

    if (result.success) {
      setUploadProgress(100);
      
      console.log('✅ [UPLOAD] Proyecto subido exitosamente:');
      console.log(`   - Archivos: ${result.stats.files_processed}`);
      console.log(`   - Líneas: ${result.stats.total_lines}`);
      console.log(`   - Chunks: ${result.stats.chunks_created}`);
      
      showSnackbar(
        `Proyecto subido: ${result.stats.files_processed} archivos, ${result.stats.chunks_created} chunks creados`,
        'success'
      );
      
      // Recargar lista de proyectos
      await loadProjects();
      
      // Emitir evento para actualizar stats
      window.dispatchEvent(new CustomEvent('sources-updated'));
      console.log('📡 [UPLOAD] Evento "sources-updated" emitido');
      
      // Cerrar dialog después de 1 segundo
      setTimeout(() => {
        resetUploadForm();
        setUploadDialogOpen(false);
        setUploading(false);
        setUploadProgress(0);
        if (onUpdate) onUpdate();
      }, 1000);
      
    } else {
      throw new Error(result.error || 'Error desconocido');
    }

  } catch (error) {
    console.error('❌ [UPLOAD] Error:', error);
    showSnackbar(`Error subiendo proyecto: ${error.message}`, 'error');
    setUploading(false);
    setUploadProgress(0);
  }
};

// ✅ FUNCIÓN HELPER: Leer archivo como texto (YA NO SE USA, pero la dejo por si acaso)
const readFileAsText = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = (error) => reject(error);
    reader.readAsText(file, 'UTF-8');
  });
};

// ✅ Resto de funciones SIN CAMBIOS
// (getFileType, getLanguageFromFiles, handleFolderSelect, etc.)


  // ✅ CORREGIDO: Eliminar proyecto del BACKEND
  const handleDeleteProject = useCallback(async () => {
    if (!selectedProject) return;

    try {
      setLoading(true);
      
      console.log('🗑️ [PROJECTS] Eliminando:', selectedProject.project_id);
      
      const response = await fetch(
        `${API_BASE_URL}/api/v1/proyectos/${selectedProject.project_id}`,
        { method: 'DELETE' }
      );
      
      const result = await response.json();
      
      if (result.success) {
        showSnackbar('Proyecto eliminado exitosamente', 'success');
        
        await loadProjects();
        
        // Emitir evento para actualizar stats
        window.dispatchEvent(new CustomEvent('sources-updated'));
        console.log('📡 [PROJECTS] Evento "sources-updated" emitido');
        
        if (onUpdate) onUpdate();
      } else {
        throw new Error(result.error);
      }
      
      setDeleteDialogOpen(false);
      setSelectedProject(null);
    } catch (error) {
      console.error('❌ [PROJECTS] Error eliminando:', error);
      showSnackbar('Error eliminando proyecto: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [selectedProject, showSnackbar, loadProjects, onUpdate]);

  const filteredProjects = useMemo(() => {
    if (!searchTerm.trim()) return projects;
    
    const term = searchTerm.toLowerCase().trim();
    return projects.filter(project =>
      project.name?.toLowerCase().includes(term) ||
      project.description?.toLowerCase().includes(term) ||
      project.primary_language?.toLowerCase().includes(term) ||
      project.project_type?.toLowerCase().includes(term)
    );
  }, [projects, searchTerm]);

  const ProjectCard = React.memo(({ project }) => (
    <Card
      sx={{
        height: '100%',
        background: isDarkMode
          ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.secondary.main, 0.1)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.secondary.main, 0.02)} 100%)`,
        border: `1px solid ${alpha(theme.palette.secondary.main, 0.1)}`,
        transition: 'all 0.3s ease-in-out',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: `0 6px 20px ${alpha(theme.palette.secondary.main, 0.15)}`,
          border: `1px solid ${alpha(theme.palette.secondary.main, 0.3)}`
        }
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Chip
            label={project.analysis_status === 'completed' ? 'Analizado' : project.analysis_status}
            color={getStatusColor(project.analysis_status)}
            size="small"
            variant="outlined"
          />
          <IconButton
            size="small"
            onClick={(e) => {
              setAnchorEl(e.currentTarget);
              setSelectedProject(project);
            }}
          >
            <MoreVertIcon />
          </IconButton>
        </Box>

        <Tooltip title={project.name} arrow>
          <Typography 
            variant="h6" 
            gutterBottom 
            sx={{ 
              fontWeight: 600,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}
          >
            {project.name}
          </Typography>
        </Tooltip>
        
        <Tooltip title={project.description || 'Sin descripción'} arrow>
          <Typography 
            variant="body2" 
            color="text.secondary" 
            sx={{ 
              mb: 2,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical'
            }}
          >
            {project.description || 'Sin descripción'}
          </Typography>
        </Tooltip>

        {project.primary_language && (
          <Box sx={{ mb: 2 }}>
            <Chip
              label={project.primary_language}
              color={getLanguageColor(project.primary_language)}
              size="small"
              variant="outlined"
              icon={<CodeIcon />}
            />
          </Box>
        )}

        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <StorageIcon fontSize="small" color="action" />
              <Typography variant="caption" color="text.secondary">
                {project.total_files || 0} archivos
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AssessmentIcon fontSize="small" color="action" />
              <Typography variant="caption" color="text.secondary">
                {(project.total_lines || 0).toLocaleString()} líneas
              </Typography>
            </Box>
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            Tipo: {project.project_type || 'N/A'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {project.created_at ? new Date(project.created_at).toLocaleDateString() : 'N/A'}
          </Typography>
        </Box>
        
        {(project.code_quality_score || project.complexity_score) && (
          <Box sx={{ mt: 2, pt: 2, borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}` }}>
            {project.code_quality_score && (
              <Typography variant="caption" color="text.secondary" display="block">
                Calidad: {project.code_quality_score}/100
              </Typography>
            )}
            {project.complexity_score && (
              <Typography variant="caption" color="text.secondary" display="block">
                Complejidad: {project.complexity_score}/100
              </Typography>
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  ));

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Proyectos de Código ({projects.length})
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Actualizar lista">
            <IconButton onClick={loadProjects} disabled={loading || migrating}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<UploadIcon />}
            onClick={() => setUploadDialogOpen(true)}
          >
            Subir Proyecto
          </Button>
        </Box>
      </Box>

      {migrating && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Migrando proyectos al backend...
        </Alert>
      )}

      <Box sx={{ mb: 3 }}>
        <TextField
          placeholder="Buscar por nombre, descripción, lenguaje o tipo..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          size="small"
          sx={{ minWidth: 300, maxWidth: 500 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
        {searchTerm && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {filteredProjects.length} resultado{filteredProjects.length !== 1 ? 's' : ''} encontrado{filteredProjects.length !== 1 ? 's' : ''}
          </Typography>
        )}
      </Box>

      {loading && <LinearProgress sx={{ mb: 2 }} />}

      <Grid container spacing={3}>
        {filteredProjects.map((project) => (
          <Grid item xs={12} sm={6} md={4} key={project.project_id}>
            <ProjectCard project={project} />
          </Grid>
        ))}
      </Grid>

      {!loading && filteredProjects.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <FolderIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {searchTerm ? 'No se encontraron proyectos' : 'No hay proyectos analizados'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {searchTerm 
              ? 'Intenta cambiar los términos de búsqueda'
              : 'Sube tu primer proyecto de código para análisis'
            }
          </Typography>
          {!searchTerm && (
            <Button
              variant="contained"
              startIcon={<UploadIcon />}
              onClick={() => setUploadDialogOpen(true)}
            >
              Subir Primer Proyecto
            </Button>
          )}
        </Box>
      )}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem
          onClick={() => {
            setDeleteDialogOpen(true);
            setAnchorEl(null);
          }}
          sx={{ color: 'error.main' }}
        >
          <DeleteIcon sx={{ mr: 1 }} />
          Eliminar
        </MenuItem>
      </Menu>

      {/* Dialog de Upload - SIN CAMBIOS (mantén tu dialog existente completo) */}
{/* Dialog para subir proyecto */}
<Dialog 
  open={uploadDialogOpen} 
  onClose={() => !uploading && setUploadDialogOpen(false)} 
  maxWidth="md" 
  fullWidth
  disableEscapeKeyDown={uploading}
>
  <DialogTitle>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <FolderIcon />
      Subir Proyecto de Código
    </Box>
  </DialogTitle>
  
  <DialogContent>
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
      {/* Información básica */}
      <TextField
        fullWidth
        label="Nombre del Proyecto"
        value={uploadForm.projectName}
        onChange={(e) => setUploadForm(prev => ({ ...prev, projectName: e.target.value }))}
        disabled={uploading}
        placeholder="Mi Proyecto Increíble"
        required
        error={!uploadForm.projectName.trim() && uploadForm.selectedFolder}
        helperText={!uploadForm.projectName.trim() && uploadForm.selectedFolder ? 'El nombre es requerido' : ''}
      />

      <TextField
        fullWidth
        multiline
        rows={3}
        label="Descripción (opcional)"
        value={uploadForm.description}
        onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
        disabled={uploading}
        placeholder="Descripción del proyecto..."
      />
      
      {/* Selector de carpeta */}
      <Card variant="outlined" sx={{ cursor: uploading ? 'default' : 'pointer', '&:hover': { backgroundColor: uploading ? 'inherit' : 'action.hover' } }}>
        <CardContent sx={{ textAlign: 'center', py: 3 }}>
          <input
            ref={folderInputRef}
            type="file"
            webkitdirectory=""
            directory=""
            multiple
            onChange={handleFolderSelect}
            style={{ display: 'none' }}
            accept=".js,.jsx,.ts,.tsx,.py,.java,.cpp,.c,.h,.cs,.php,.rb,.go,.rs,.html,.css,.scss,.less,.json,.xml,.yml,.yaml,.md,.txt,.sql,.sh"
            disabled={uploading}
          />
          
          {!uploadForm.selectedFolder ? (
            <Box onClick={() => !uploading && folderInputRef.current?.click()}>
              <FolderIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Seleccionar Carpeta del Proyecto
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Elige una carpeta que contenga el código fuente de tu proyecto
              </Typography>
              <Button variant="outlined" startIcon={<FolderIcon />} disabled={uploading}>
                Explorar Carpeta
              </Button>
            </Box>
          ) : (
            <Box>
              <FolderIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
              <Typography variant="h6" gutterBottom>
                {uploadForm.selectedFolder}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {uploadForm.filteredFiles.length} archivos de código encontrados
              </Typography>
              
              {/* Vista previa de archivos */}
              {uploadForm.filteredFiles.length > 0 && (
                <Box sx={{ maxHeight: 150, overflowY: 'auto', mb: 2, textAlign: 'left' }}>
                  <List dense>
                    {uploadForm.filteredFiles.slice(0, 5).map((file, index) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <FileIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography variant="caption" sx={{ wordBreak: 'break-all' }}>
                              {file.webkitRelativePath || file.name}
                            </Typography>
                          }
                          secondary={
                            <Chip 
                              size="small" 
                              label={getFileType(file.name)} 
                              variant="outlined"
                              sx={{ fontSize: '0.6rem', height: 16, mt: 0.5 }}
                            />
                          }
                        />
                      </ListItem>
                    ))}
                    {uploadForm.filteredFiles.length > 5 && (
                      <ListItem>
                        <ListItemText>
                          <Typography variant="caption" color="text.secondary">
                            ... y {uploadForm.filteredFiles.length - 5} archivos más
                          </Typography>
                        </ListItemText>
                      </ListItem>
                    )}
                  </List>
                </Box>
              )}
              
              <Button
                variant="outlined"
                size="small"
                onClick={() => {
                  resetUploadForm();
                }}
                disabled={uploading}
              >
                Cambiar Carpeta
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>
      
      {/* Opciones de análisis */}
      {uploadForm.selectedFolder && (
        <Card variant="outlined">
          <CardContent>
            <Typography variant="subtitle2" gutterBottom>
              Opciones de Análisis
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={uploadOptions.analyzeCode}
                    onChange={(e) => setUploadOptions(prev => ({
                      ...prev,
                      analyzeCode: e.target.checked
                    }))}
                    disabled={uploading}
                  />
                }
                label="Analizar calidad del código"
              />
              
              <FormControlLabel
                control={
                  <Checkbox
                    checked={uploadOptions.generateGraph}
                    onChange={(e) => setUploadOptions(prev => ({
                      ...prev,
                      generateGraph: e.target.checked
                    }))}
                    disabled={uploading}
                  />
                }
                label="Generar grafo de dependencias"
              />
              
              <FormControlLabel
                control={
                  <Checkbox
                    checked={uploadOptions.extractMetrics}
                    onChange={(e) => setUploadOptions(prev => ({
                      ...prev,
                      extractMetrics: e.target.checked
                    }))}
                    disabled={uploading}
                  />
                }
                label="Extraer métricas de complejidad"
              />
            </Box>
          </CardContent>
        </Card>
      )}
      
      {/* Información */}
      <Alert severity="info">
        <Typography variant="body2">
          <strong>Formatos soportados:</strong> JavaScript, TypeScript, Python, Java, C/C++, C#, PHP, Ruby, Go, Rust, HTML, CSS, JSON, XML, YAML, Markdown, SQL, Shell scripts
        </Typography>
      </Alert>
      
      {/* Progreso de subida */}
      {uploading && (
        <Box sx={{ mt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <Box sx={{ width: '100%', mr: 1 }}>
              <LinearProgress variant="determinate" value={uploadProgress} />
            </Box>
            <Box sx={{ minWidth: 35 }}>
              <Typography variant="body2" color="text.secondary">
                {Math.round(uploadProgress)}%
              </Typography>
            </Box>
          </Box>
          <Typography variant="body2" color="text.secondary" align="center">
            {uploadProgress < 30 ? 'Analizando estructura del proyecto...' :
             uploadProgress < 60 ? 'Procesando archivos de código...' :
             uploadProgress < 90 ? 'Generando métricas de calidad...' :
             'Finalizando análisis...'}
          </Typography>
        </Box>
      )}
    </Box>
  </DialogContent>
  
  <DialogActions>
    <Button 
      onClick={() => setUploadDialogOpen(false)} 
      disabled={uploading}
    >
      Cancelar
    </Button>
    <Button 
      onClick={handleUploadProject}
      variant="contained" 
      disabled={uploading || !uploadForm.selectedFolder || !uploadForm.projectName.trim()}
      startIcon={uploading ? null : <UploadIcon />}
    >
      {uploading ? 'Analizando...' : 'Subir y Analizar'}
    </Button>
  </DialogActions>
</Dialog>

      <Dialog open={deleteDialogOpen} onClose={() => !loading && setDeleteDialogOpen(false)}>
        <DialogTitle>Confirmar Eliminación</DialogTitle>
        <DialogContent>
          <Typography>
            ¿Estás seguro de que quieres eliminar el proyecto "{selectedProject?.name}"?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Esta acción no se puede deshacer.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={loading}>
            Cancelar
          </Button>
          <Button 
            onClick={handleDeleteProject} 
            color="error" 
            variant="contained" 
            disabled={loading}
            startIcon={loading ? null : <DeleteIcon />}
          >
            {loading ? 'Eliminando...' : 'Eliminar'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ProyectosAnalisis;