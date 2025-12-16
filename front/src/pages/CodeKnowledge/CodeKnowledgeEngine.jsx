import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Grid,
  Chip,
  LinearProgress,
  Alert,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  CloudUpload,
  Search,
  Chat,
  Analytics,
  Description,
  Code,
  ExpandMore,
  Refresh,
  Delete,
  Visibility
} from '@mui/icons-material';

const API_BASE = 'http://localhost:5000/api';

function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`code-knowledge-tabpanel-${index}`}
      aria-labelledby={`code-knowledge-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const CodeKnowledgeEngine = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Project Upload
  const [uploadData, setUploadData] = useState({
    project_path: '',
    project_name: '',
    language: 'legacy'
  });
  
  // Search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchType, setSearchType] = useState('hybrid');
  
  // Chat
  const [chatQuestion, setChatQuestion] = useState('');
  const [chatResponse, setChatResponse] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  
  // Project details dialog
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectDetailsOpen, setProjectDetailsOpen] = useState(false);

  useEffect(() => {
    loadProjects();
    loadSystemStatus();
  }, []);

  const loadProjects = async () => {
    try {
      const response = await fetch(`${API_BASE}/code-knowledge/projects`);
      const data = await response.json();
      if (data.success) {
        setProjects(data.projects);
      }
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  };

  const loadSystemStatus = async () => {
    try {
      const response = await fetch(`${API_BASE}/code-knowledge/status`);
      const data = await response.json();
      console.log('System status:', data);
    } catch (error) {
      console.error('Error loading status:', error);
    }
  };

  const handleUploadProject = async () => {
    if (!uploadData.project_path) {
      setError('Ruta del proyecto es requerida');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_BASE}/code-knowledge/projects/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(uploadData)
      });

      const data = await response.json();
      
      if (data.success) {
        setSuccess(`Proyecto subido exitosamente: ${data.files_processed} archivos, ${data.functions_extracted} funciones`);
        setUploadData({ project_path: '', project_name: '', language: 'legacy' });
        loadProjects();
      } else {
        setError(data.message || 'Error subiendo proyecto');
      }
    } catch (error) {
      setError('Error de conexión: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setError('Ingresa una consulta de búsqueda');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE}/code-knowledge/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: searchQuery,
          search_type: searchType,
          max_results: 10,
          project_ids: projects.map(p => p.id)
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setSearchResults(data.results || []);
        setSuccess(`Búsqueda completada: ${data.total_results} resultados encontrados`);
      } else {
        setError(data.error || 'Error en búsqueda');
      }
    } catch (error) {
      setError('Error de conexión: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChat = async () => {
    if (!chatQuestion.trim()) {
      setError('Ingresa una pregunta');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE}/code-knowledge/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: chatQuestion,
          project_ids: projects.map(p => p.id),
          max_results: 5
        })
      });

      const data = await response.json();
      
      if (data.success) {
        const newChat = {
          question: chatQuestion,
          response: data.response,
          timestamp: new Date().toLocaleTimeString()
        };
        setChatHistory(prev => [newChat, ...prev]);
        setChatResponse(data.response);
        setChatQuestion('');
      } else {
        setError(data.error || 'Error en chat');
      }
    } catch (error) {
      setError('Error de conexión: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeProject = async (projectId) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/code-knowledge/projects/${projectId}/analysis`);
      const data = await response.json();
      
      if (data.success) {
        setSuccess(`Análisis completado: ${data.findings?.length || 0} hallazgos`);
        console.log('Analysis results:', data);
      } else {
        setError(data.error || 'Error en análisis');
      }
    } catch (error) {
      setError('Error de conexión: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('¿Estás seguro de eliminar este proyecto?')) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/code-knowledge/projects/${projectId}`, {
        method: 'DELETE'
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Proyecto eliminado exitosamente');
        loadProjects();
      } else {
        setError(data.error || 'Error eliminando proyecto');
      }
    } catch (error) {
      setError('Error de conexión: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleViewProjectDetails = async (project) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/code-knowledge/projects/${project.id}`);
      const data = await response.json();
      
      if (data.success) {
        setSelectedProject(data.project);
        setProjectDetailsOpen(true);
      } else {
        setError(data.error || 'Error cargando detalles');
      }
    } catch (error) {
      setError('Error de conexión: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ width: '100%', p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        🧠 Code Knowledge Engine
      </Typography>
      
      <Typography variant="subtitle1" color="textSecondary" sx={{ mb: 4 }}>
        Análisis híbrido de código usando grafos + vectores + agentes IA
      </Typography>

      {/* Status Messages */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      
      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      {/* Loading */}
      {loading && <LinearProgress sx={{ mb: 2 }} />}

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
          <Tab icon={<CloudUpload />} label="Gestión de Proyectos" />
          <Tab icon={<Search />} label="Búsqueda Híbrida" />
          <Tab icon={<Chat />} label="Chat con Código" />
          <Tab icon={<Analytics />} label="Análisis y Reportes" />
        </Tabs>
      </Box>

      {/* Tab Panels */}
      <TabPanel value={activeTab} index={0}>
        {/* Project Management */}
        <Grid container spacing={3}>
          {/* Upload Section */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  📁 Subir Proyecto
                </Typography>
                
                <TextField
                  fullWidth
                  label="Ruta del Proyecto"
                  value={uploadData.project_path}
                  onChange={(e) => setUploadData({...uploadData, project_path: e.target.value})}
                  margin="normal"
                  placeholder="C:\path\to\your\project"
                />
                
                <TextField
                  fullWidth
                  label="Nombre del Proyecto"
                  value={uploadData.project_name}
                  onChange={(e) => setUploadData({...uploadData, project_name: e.target.value})}
                  margin="normal"
                />
                
                <TextField
                  fullWidth
                  select
                  label="Lenguaje Principal"
                  value={uploadData.language}
                  onChange={(e) => setUploadData({...uploadData, language: e.target.value})}
                  SelectProps={{ native: true }}
                  margin="normal"
                >
                  <option value="legacy">Legacy (COBOL/FORTRAN)</option>
                  <option value="python">Python</option>
                  <option value="javascript">JavaScript</option>
                  <option value="java">Java</option>
                  <option value="go">Go</option>
                  <option value="rust">Rust</option>
                </TextField>
                
                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleUploadProject}
                  disabled={loading}
                  sx={{ mt: 2 }}
                  startIcon={<CloudUpload />}
                >
                  Subir y Procesar Proyecto
                </Button>
              </CardContent>
            </Card>
          </Grid>

          {/* Projects List */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">
                    📊 Proyectos Cargados ({projects.length})
                  </Typography>
                  <IconButton onClick={loadProjects}>
                    <Refresh />
                  </IconButton>
                </Box>
                
                <List>
                  {projects.map((project) => (
                    <ListItem key={project.id} divider>
                      <ListItemText
                        primary={project.name}
                        secondary={
                          <Box>
                            <Typography variant="caption" display="block">
                              {project.primary_language} • {project.total_files} archivos • {project.total_functions} funciones
                            </Typography>
                            <Box mt={1}>
                              <Chip 
                                label={project.project_type} 
                                size="small" 
                                variant="outlined"
                                sx={{ mr: 1 }}
                              />
                              <Tooltip title="Ver detalles">
                                <IconButton 
                                  size="small" 
                                  onClick={() => handleViewProjectDetails(project)}
                                >
                                  <Visibility />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Analizar">
                                <IconButton 
                                  size="small" 
                                  onClick={() => handleAnalyzeProject(project.id)}
                                >
                                  <Analytics />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Eliminar">
                                <IconButton 
                                  size="small" 
                                  onClick={() => handleDeleteProject(project.id)}
                                  color="error"
                                >
                                  <Delete />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                  
                  {projects.length === 0 && (
                    <ListItem>
                      <ListItemText primary="No hay proyectos cargados" />
                    </ListItem>
                  )}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      <TabPanel value={activeTab} index={1}>
        {/* Hybrid Search */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              🔍 Búsqueda Híbrida (Semántica + Estructural)
            </Typography>
            
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Consulta de búsqueda"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ej: funciones de autenticación"
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
              </Grid>
              
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  select
                  label="Tipo de búsqueda"
                  value={searchType}
                  onChange={(e) => setSearchType(e.target.value)}
                  SelectProps={{ native: true }}
                >
                  <option value="hybrid">Híbrida</option>
                  <option value="semantic">Semántica</option>
                  <option value="structural">Estructural</option>
                </TextField>
              </Grid>
              
              <Grid item xs={12} md={3}>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleSearch}
                  disabled={loading}
                  startIcon={<Search />}
                >
                  Buscar
                </Button>
              </Grid>
            </Grid>

            {/* Search Results */}
            {searchResults.length > 0 && (
              <Box mt={3}>
                <Typography variant="h6" gutterBottom>
                  Resultados ({searchResults.length})
                </Typography>
                
                {searchResults.map((result, index) => (
                  <Accordion key={index} sx={{ mb: 1 }}>
                    <AccordionSummary expandIcon={<ExpandMore />}>
                      <Box>
                        <Typography variant="subtitle1">
                          {result.semantic_matches?.[0]?.name || `Resultado ${index + 1}`}
                        </Typography>
                        <Typography variant="caption" display="block">
                          Confianza: {(result.confidence_score * 100).toFixed(1)}% • 
                          Tipo: {result.search_type}
                        </Typography>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Box>
                        {result.semantic_matches?.[0] && (
                          <Box mb={2}>
                            <Typography variant="body2" color="textSecondary">
                              Archivo: {result.semantic_matches[0].file_path}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              Líneas: {result.semantic_matches[0].start_line}-{result.semantic_matches[0].end_line}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              Lenguaje: {result.semantic_matches[0].language}
                            </Typography>
                          </Box>
                        )}
                        
                        <Typography variant="body2">
                          {result.combined_analysis}
                        </Typography>
                      </Box>
                    </AccordionDetails>
                  </Accordion>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>
      </TabPanel>

      <TabPanel value={activeTab} index={2}>
        {/* Code Chat */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  💬 Chat Inteligente con el Código
                </Typography>
                
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Haz una pregunta sobre tu código"
                  value={chatQuestion}
                  onChange={(e) => setChatQuestion(e.target.value)}
                  placeholder="Ej: ¿Cómo funciona el módulo de autenticación?"
                  margin="normal"
                />
                
                <Button
                  variant="contained"
                  onClick={handleChat}
                  disabled={loading}
                  sx={{ mt: 2 }}
                  startIcon={<Chat />}
                >
                  Enviar Pregunta
                </Button>
                
                {chatResponse && (
                  <Card sx={{ mt: 3, bgcolor: 'background.default' }}>
                    <CardContent>
                      <Typography variant="subtitle2" gutterBottom>
                        Respuesta:
                      </Typography>
                      <Typography variant="body2" style={{ whiteSpace: 'pre-wrap' }}>
                        {chatResponse}
                      </Typography>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  📝 Historial de Chat
                </Typography>
                
                <List>
                  {chatHistory.map((chat, index) => (
                    <ListItem key={index} divider>
                      <ListItemText
                        primary={
                          <Typography variant="body2" fontWeight="bold">
                            {chat.question}
                          </Typography>
                        }
                        secondary={
                          <Box>
                            <Typography variant="caption" display="block">
                              {chat.timestamp}
                            </Typography>
                            <Typography variant="body2" sx={{ mt: 1 }}>
                              {chat.response.substring(0, 100)}...
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                  
                  {chatHistory.length === 0 && (
                    <ListItem>
                      <ListItemText primary="No hay preguntas anteriores" />
                    </ListItem>
                  )}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      <TabPanel value={activeTab} index={3}>
        {/* Analysis and Reports */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  📊 Análisis de Proyectos
                </Typography>
                
                <List>
                  {projects.map((project) => (
                    <ListItem key={project.id} divider>
                      <ListItemText
                        primary={project.name}
                        secondary={`${project.primary_language} • ${project.total_functions} funciones`}
                      />
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Analytics />}
                        onClick={() => handleAnalyzeProject(project.id)}
                      >
                        Analizar
                      </Button>
                    </ListItem>
                  ))}
                  
                  {projects.length === 0 && (
                    <ListItem>
                      <ListItemText primary="No hay proyectos para analizar" />
                    </ListItem>
                  )}
                </List>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  📝 Generación de Documentación
                </Typography>
                
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<Description />}
                  sx={{ mb: 2 }}
                  onClick={() => setError('Funcionalidad de documentación próximamente')}
                >
                  Generar Documentación Técnica
                </Button>
                
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<Code />}
                  onClick={() => setError('Funcionalidad de generación de código próximamente')}
                >
                  Generar Código Basado en Patrones
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Project Details Dialog */}
      <Dialog
        open={projectDetailsOpen}
        onClose={() => setProjectDetailsOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Detalles del Proyecto: {selectedProject?.name}
        </DialogTitle>
        <DialogContent>
          {selectedProject && (
            <Box>
              <Typography variant="body2" gutterBottom>
                <strong>ID:</strong> {selectedProject.id}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Tipo:</strong> {selectedProject.project_type}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Lenguaje:</strong> {selectedProject.primary_language}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Ruta:</strong> {selectedProject.root_path}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Archivos:</strong> {selectedProject.total_files}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Funciones:</strong> {selectedProject.total_functions}
              </Typography>
              
              {selectedProject.files && selectedProject.files.length > 0 && (
                <Box mt={2}>
                  <Typography variant="h6" gutterBottom>
                    Archivos ({selectedProject.files.length})
                  </Typography>
                  <List>
                    {selectedProject.files.slice(0, 10).map((file, index) => (
                      <ListItem key={index} divider>
                        <ListItemText
                          primary={file.name}
                          secondary={`${file.language} • ${file.functions_count} funciones • ${file.lines_count} líneas`}
                        />
                      </ListItem>
                    ))}
                    {selectedProject.files.length > 10 && (
                      <ListItem>
                        <ListItemText primary={`... y ${selectedProject.files.length - 10} archivos más`} />
                      </ListItem>
                    )}
                  </List>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProjectDetailsOpen(false)}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CodeKnowledgeEngine;