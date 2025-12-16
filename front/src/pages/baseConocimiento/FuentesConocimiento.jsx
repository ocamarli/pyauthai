import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  TextField,
  Grid,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  Alert,
  Snackbar,
  LinearProgress,
  useTheme,
  alpha,
  InputAdornment,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  MoreVert as MoreVertIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Link as LinkIcon,
  CloudDownload as CloudDownloadIcon,
  TextSnippet as TextIcon,
  UploadFile as UploadFileIcon,
  PictureAsPdf as PdfIcon,
  Description as DocIcon,
  Close as CloseIcon
} from '@mui/icons-material';

const FuentesConocimiento = ({ onUpdate }) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  const fileInputRef = useRef(null); // ✅ NUEVO
  
  const API_BASE_URL = 'http://127.0.0.1:5000';
  
  // Estados principales
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  
  // Estados de diálogos
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSource, setSelectedSource] = useState(null);
  const [uploadMethod, setUploadMethod] = useState('text');
  
  // Estados del formulario
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    tipo: 'documentation',
    tecnologias: [],
    contenidoTexto: '',
    url: '',
    archivos: [] // ✅ NUEVO
  });
  const [formErrors, setFormErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  
  // Estados de notificaciones
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [anchorEl, setAnchorEl] = useState(null);

  // Tipos de fuentes
  const tiposFuente = [
    { value: 'documentation', label: 'Documentación', icon: '📚' },
    { value: 'api', label: 'API Reference', icon: '🔌' },
    { value: 'tutorial', label: 'Tutorial', icon: '🎓' },
    { value: 'troubleshooting', label: 'Troubleshooting', icon: '🔧' },
    { value: 'best_practices', label: 'Mejores Prácticas', icon: '⭐' },
    { value: 'changelog', label: 'Changelog', icon: '📝' }
  ];

  // ✅ NUEVO: Tipos de archivo soportados
  const supportedFileTypes = {
    'application/pdf': { ext: '.pdf', icon: <PdfIcon />, label: 'PDF' },
    'text/plain': { ext: '.txt', icon: <TextIcon />, label: 'TXT' },
    'text/markdown': { ext: '.md', icon: <TextIcon />, label: 'Markdown' },
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { ext: '.docx', icon: <DocIcon />, label: 'DOCX' }
  };

  const loadSources = async () => {
    setLoading(true);
    try {
      console.log('📚 [FUENTES] Cargando del backend...');
      
      const response = await fetch(`${API_BASE_URL}/api/v1/base-conocimiento`);
      const data = await response.json();
      
      if (data.success) {
        setSources(data.items || []);
        console.log('✅ [FUENTES] Cargadas:', data.items.length);
      } else {
        showSnackbar('Error cargando fuentes', 'error');
      }
    } catch (error) {
      console.error('❌ [FUENTES] Error:', error);
      showSnackbar('Error de conexión con el servidor', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSources();
  }, []);

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  // ✅ NUEVO: Manejar selección de archivos
  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    
    // Validar tipos de archivo
    const validFiles = files.filter(file => {
      const isValid = Object.keys(supportedFileTypes).includes(file.type) ||
                      file.name.endsWith('.md') ||
                      file.name.endsWith('.txt');
      
      if (!isValid) {
        showSnackbar(`Archivo no soportado: ${file.name}`, 'warning');
      }
      return isValid;
    });

    if (validFiles.length > 0) {
      setFormData(prev => ({
        ...prev,
        archivos: [...prev.archivos, ...validFiles]
      }));
      
      // Auto-completar título si está vacío y hay un solo archivo
      if (!formData.titulo && validFiles.length === 1) {
        const fileName = validFiles[0].name.replace(/\.[^/.]+$/, '');
        setFormData(prev => ({ ...prev, titulo: fileName }));
      }
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // ✅ NUEVO: Remover archivo de la lista
  const handleRemoveFile = (index) => {
    setFormData(prev => ({
      ...prev,
      archivos: prev.archivos.filter((_, i) => i !== index)
    }));
  };

  // ✅ NUEVO: Obtener icono según tipo de archivo
  const getFileIcon = (file) => {
    const fileType = supportedFileTypes[file.type];
    if (fileType) return fileType.icon;
    
    if (file.name.endsWith('.md')) return <TextIcon />;
    if (file.name.endsWith('.txt')) return <TextIcon />;
    
    return <DocIcon />;
  };

  // ✅ MODIFICADO: Enviar con archivos si es el método 'files'
  const handleSubmit = async () => {
    // Validaciones
    if (!formData.titulo.trim()) {
      setFormErrors({ titulo: 'El título es requerido' });
      return;
    }

    if (uploadMethod === 'text' && !formData.contenidoTexto.trim()) {
      showSnackbar('Ingresa contenido de texto', 'warning');
      return;
    }

    if (uploadMethod === 'url' && !formData.url.trim()) {
      setFormErrors({ url: 'La URL es requerida' });
      return;
    }

    // ✅ NUEVO: Validar archivos
    if (uploadMethod === 'files' && formData.archivos.length === 0) {
      showSnackbar('Selecciona al menos un archivo', 'warning');
      return;
    }

    setUploading(true);

    try {
      let response;

      // ✅ NUEVO: Si hay archivos, usar FormData
      if (uploadMethod === 'files') {
        const formDataToSend = new FormData();
        formDataToSend.append('title', formData.titulo);
        formDataToSend.append('type', formData.tipo);
        formDataToSend.append('description', formData.descripcion);
        formDataToSend.append('technologies', JSON.stringify(formData.tecnologias));
        
        // Agregar cada archivo
        formData.archivos.forEach((file) => {
          formDataToSend.append('files', file);
        });

        console.log('📤 [FUENTES] Enviando archivos al backend...');

        response = await fetch(`${API_BASE_URL}/api/v1/base-conocimiento/add-files`, {
          method: 'POST',
          body: formDataToSend
        });
      } else {
        // Método original (texto o URL)
        const requestBody = {
          title: formData.titulo,
          type: formData.tipo,
          description: formData.descripcion,
          technologies: formData.tecnologias,
          content: uploadMethod === 'text' ? formData.contenidoTexto : '',
          url: uploadMethod === 'url' ? formData.url : 'https://default.url/' + Date.now()
        };

        console.log('📤 [FUENTES] Enviando al backend:', requestBody);

        response = await fetch(`${API_BASE_URL}/api/v1/base-conocimiento/add`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody)
        });
      }

      const result = await response.json();
      console.log('📥 [FUENTES] Respuesta:', result);

      if (result.success) {
        showSnackbar(
          `✅ Fuente creada con ${result.item.chunks} chunks y ${result.item.embeddings} embeddings`, 
          'success'
        );
        
        await loadSources();
        window.dispatchEvent(new CustomEvent('sources-updated'));
        console.log('📡 [FUENTES] Evento "sources-updated" emitido');
        
        resetForm();
        setAddDialogOpen(false);
        
        if (onUpdate) onUpdate();
      } else {
        throw new Error(result.error || 'Error desconocido');
      }

    } catch (error) {
      console.error('❌ [FUENTES] Error:', error);
      showSnackbar('Error al crear la fuente: ' + error.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteSource = async () => {
    if (!selectedSource) return;

    try {
      setLoading(true);
      console.log('🗑️ [FUENTES] Eliminando:', selectedSource.id);
      
      const response = await fetch(
        `${API_BASE_URL}/api/v1/base-conocimiento/${selectedSource.id}`,
        { method: 'DELETE' }
      );
      
      const result = await response.json();
      
      if (result.success) {
        showSnackbar('Fuente eliminada exitosamente', 'success');
        await loadSources();
        window.dispatchEvent(new CustomEvent('sources-updated'));
        console.log('📡 [FUENTES] Evento "sources-updated" emitido');
        
        if (onUpdate) onUpdate();
      } else {
        throw new Error(result.error);
      }
      
      setDeleteDialogOpen(false);
      setSelectedSource(null);
    } catch (error) {
      console.error('❌ [FUENTES] Error eliminando:', error);
      showSnackbar('Error eliminando fuente: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      titulo: '',
      descripcion: '',
      tipo: 'documentation',
      tecnologias: [],
      contenidoTexto: '',
      url: '',
      archivos: [] // ✅ NUEVO
    });
    setFormErrors({});
    setUploadMethod('text');
  };

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleTypeFilter = (event) => {
    setTypeFilter(event.target.value);
  };

  const getTypeIcon = (type) => {
    const tipoInfo = tiposFuente.find(t => t.value === type);
    return tipoInfo ? tipoInfo.icon : '📄';
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'api': return 'secondary';
      case 'documentation': return 'primary';
      case 'tutorial': return 'success';
      default: return 'default';
    }
  };

  const filteredSources = sources.filter(source => {
    const matchesSearch = !searchTerm || 
      source.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      source.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = typeFilter === 'all' || source.type === typeFilter;
    
    return matchesSearch && matchesType;
  });

  const SourceCard = ({ source }) => (
    <Card
      sx={{
        height: '100%',
        background: isDarkMode
          ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
        border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
        transition: 'all 0.3s ease-in-out',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.15)}`,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`
        }
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Chip
            icon={<span>{getTypeIcon(source.type)}</span>}
            label={tiposFuente.find(t => t.value === source.type)?.label || source.type}
            color={getTypeColor(source.type)}
            size="small"
            variant="outlined"
          />
          <IconButton
            size="small"
            onClick={(e) => {
              setAnchorEl(e.currentTarget);
              setSelectedSource(source);
            }}
          >
            <MoreVertIcon />
          </IconButton>
        </Box>

        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          {source.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {source.description || 'Sin descripción'}
        </Typography>

        {source.technologies && source.technologies.length > 0 && (
          <Box sx={{ mb: 2, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {source.technologies.slice(0, 3).map((tech, index) => (
              <Chip
                key={index}
                label={tech}
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.7rem' }}
              />
            ))}
            {source.technologies.length > 3 && (
              <Chip
                label={`+${source.technologies.length - 3}`}
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.7rem' }}
              />
            )}
          </Box>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Typography variant="caption" color="text.secondary">
              Chunks: {source.chunks || 0}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Palabras: {source.wordCount || 0}
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary">
            Score: {source.qualityScore || 85}/100
          </Typography>
        </Box>

        {source.url && (
          <Typography 
            variant="caption" 
            color="text.secondary"
            sx={{ 
              display: 'block',
              mt: 1,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}
          >
            {source.url}
          </Typography>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Fuentes de Conocimiento
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton onClick={loadSources} disabled={loading}>
            <RefreshIcon />
          </IconButton>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setAddDialogOpen(true)}
          >
            Agregar Fuente
          </Button>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Buscar fuentes..."
          value={searchTerm}
          onChange={handleSearch}
          size="small"
          sx={{ minWidth: 250 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Tipo</InputLabel>
          <Select
            value={typeFilter}
            label="Tipo"
            onChange={handleTypeFilter}
          >
            <MenuItem value="all">Todos</MenuItem>
            {tiposFuente.map(tipo => (
              <MenuItem key={tipo.value} value={tipo.value}>
                <Box display="flex" alignItems="center" gap={1}>
                  <span>{tipo.icon}</span>
                  {tipo.label}
                </Box>
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {loading && <LinearProgress sx={{ mb: 2 }} />}

      <Grid container spacing={3}>
        {filteredSources.map((source) => (
          <Grid item xs={12} sm={6} md={4} key={source.id}>
            <SourceCard source={source} />
          </Grid>
        ))}
      </Grid>

      {!loading && filteredSources.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <CloudDownloadIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No hay fuentes de conocimiento
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Comienza agregando tu primera fuente
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setAddDialogOpen(true)}
          >
            Agregar Primera Fuente
          </Button>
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

      {/* ✅ MODIFICADO: Dialog con tab de archivos */}
      <Dialog open={addDialogOpen} onClose={() => !uploading && setAddDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <AddIcon />
            Nueva Fuente de Conocimiento
          </Box>
        </DialogTitle>
        
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Título *"
                  value={formData.titulo}
                  onChange={(e) => setFormData(prev => ({ ...prev, titulo: e.target.value }))}
                  error={!!formErrors.titulo}
                  helperText={formErrors.titulo}
                  disabled={uploading}
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth disabled={uploading}>
                  <InputLabel>Tipo de Fuente</InputLabel>
                  <Select
                    value={formData.tipo}
                    onChange={(e) => setFormData(prev => ({ ...prev, tipo: e.target.value }))}
                  >
                    {tiposFuente.map(tipo => (
                      <MenuItem key={tipo.value} value={tipo.value}>
                        <Box display="flex" alignItems="center" gap={1}>
                          <span>{tipo.icon}</span>
                          {tipo.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Tecnologías (separadas por comas)"
                  value={formData.tecnologias.join(', ')}
                  onChange={(e) => setFormData(prev => ({
                    ...prev, 
                    tecnologias: e.target.value.split(',').map(t => t.trim()).filter(t => t)
                  }))}
                  disabled={uploading}
                  placeholder="React, Node.js, MongoDB"
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Descripción"
                  value={formData.descripcion}
                  onChange={(e) => setFormData(prev => ({ ...prev, descripcion: e.target.value }))}
                  disabled={uploading}
                />
              </Grid>
              
              {/* ✅ NUEVO: Tab de archivos */}
              <Grid item xs={12}>
                <Tabs 
                  value={uploadMethod} 
                  onChange={(e, newValue) => setUploadMethod(newValue)}
                  variant="fullWidth"
                >
                  <Tab 
                    icon={<TextIcon />} 
                    label="Texto" 
                    value="text"
                    disabled={uploading}
                  />
                  <Tab 
                    icon={<LinkIcon />} 
                    label="URL" 
                    value="url"
                    disabled={uploading}
                  />
                  <Tab 
                    icon={<UploadFileIcon />} 
                    label="Archivos" 
                    value="files"
                    disabled={uploading}
                  />
                </Tabs>
              </Grid>
              
              {uploadMethod === 'text' && (
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={10}
                    label="Contenido *"
                    value={formData.contenidoTexto}
                    onChange={(e) => setFormData(prev => ({ ...prev, contenidoTexto: e.target.value }))}
                    disabled={uploading}
                    placeholder="Pega aquí el contenido de la documentación..."
                    helperText={`${formData.contenidoTexto.length} caracteres, ~${Math.ceil(formData.contenidoTexto.length / 1500)} chunks estimados`}
                  />
                </Grid>
              )}
              
              {uploadMethod === 'url' && (
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="URL *"
                    value={formData.url}
                    onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
                    error={!!formErrors.url}
                    helperText={formErrors.url || "URL de documentación o repositorio"}
                    disabled={uploading}
                    placeholder="https://docs.ejemplo.com"
                  />
                </Grid>
              )}

              {/* ✅ NUEVO: Selector de archivos */}
              {uploadMethod === 'files' && (
                <Grid item xs={12}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.txt,.md,.docx,text/plain,text/markdown,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    style={{ display: 'none' }}
                    onChange={handleFileSelect}
                    disabled={uploading}
                  />
                  
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<UploadFileIcon />}
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    sx={{ mb: 2, py: 1.5 }}
                  >
                    Seleccionar Archivos (PDF, TXT, MD, DOCX)
                  </Button>

                  {formData.archivos.length > 0 && (
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle2" gutterBottom>
                          Archivos seleccionados ({formData.archivos.length}):
                        </Typography>
                        <List dense>
                          {formData.archivos.map((file, index) => (
                            <ListItem key={index}>
                              <ListItemIcon>
                                {getFileIcon(file)}
                              </ListItemIcon>
                              <ListItemText
                                primary={file.name}
                                secondary={`${(file.size / 1024).toFixed(2)} KB`}
                              />
                              <ListItemSecondaryAction>
                                <IconButton 
                                  edge="end" 
                                  size="small"
                                  onClick={() => handleRemoveFile(index)}
                                  disabled={uploading}
                                >
                                  <CloseIcon />
                                </IconButton>
                              </ListItemSecondaryAction>
                            </ListItem>
                          ))}
                        </List>
                      </CardContent>
                    </Card>
                  )}

                  <Alert severity="info" sx={{ mt: 2 }}>
                    <Typography variant="caption">
                      Formatos soportados: PDF, TXT, Markdown (.md), DOCX • Máximo 16 MB por archivo
                    </Typography>
                  </Alert>
                </Grid>
              )}
            </Grid>
          </Box>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)} disabled={uploading}>
            Cancelar
          </Button>
          <Button 
            variant="contained" 
            onClick={handleSubmit}
            disabled={uploading || !formData.titulo.trim() || 
                     (uploadMethod === 'text' && !formData.contenidoTexto.trim()) ||
                     (uploadMethod === 'url' && !formData.url.trim()) ||
                     (uploadMethod === 'files' && formData.archivos.length === 0)}
          >
            {uploading ? 'Procesando...' : 'Crear Fuente'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirmar Eliminación</DialogTitle>
        <DialogContent>
          <Typography>
            ¿Eliminar "{selectedSource?.title}"? Esta acción no se puede deshacer.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancelar</Button>
          <Button onClick={handleDeleteSource} color="error" variant="contained" disabled={loading}>
            Eliminar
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

export default FuentesConocimiento;