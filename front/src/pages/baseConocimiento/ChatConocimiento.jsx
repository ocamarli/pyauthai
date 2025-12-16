import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Avatar,
  Paper,
  CircularProgress,
  Chip,
  useTheme,
  alpha,
  IconButton,
  Tooltip,
  Collapse,
  Grid,
  Badge,
  Alert,
  Snackbar,
  Checkbox,
  Tabs,
  Tab
} from '@mui/material';

import {
  Send as SendIcon,
  SmartToy as SmartIcon,
  Person as PersonIcon,
  ContentCopy as ContentCopyIcon,
  Code as CodeIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Settings as SettingsIcon,
  LibraryBooks as LibraryBooksIcon,
  SelectAll as SelectAllIcon,
  Clear as ClearIcon,
  Refresh as RefreshIcon,
  FolderOpen as FolderIcon
} from '@mui/icons-material';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';

const ChatConocimiento = ({ onStatsUpdate }) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  const messagesEndRef = useRef(null);
  
  const API_BASE_URL = 'http://127.0.0.1:5000';
  
  // Estados principales
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'assistant',
      content: '¡Hola! Soy tu asistente de conocimiento inteligente. Puedo ayudarte a buscar información en tus **fuentes de conocimiento** y **proyectos de código**. ¿En qué puedo ayudarte hoy?',
      timestamp: new Date(),
      sources: []
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  // ✅ NUEVO: Estados para fuentes Y proyectos
  const [sourceTab, setSourceTab] = useState(0); // 0 = Fuentes, 1 = Proyectos
  const [availableSources, setAvailableSources] = useState([]);
  const [availableProjects, setAvailableProjects] = useState([]);
  const [selectedSources, setSelectedSources] = useState([]);
  const [selectedProjects, setSelectedProjects] = useState([]);
  const [showSourceSelector, setShowSourceSelector] = useState(false);
  const [loadingSources, setLoadingSources] = useState(true);
  const [loadingProjects, setLoadingProjects] = useState(true);
  
  // Estados de notificaciones
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // ✅ Cargar fuentes del backend
  const loadAvailableSources = async () => {
    setLoadingSources(true);
    try {
      console.log('🔍 [CHAT] Cargando fuentes del BACKEND...');
      
      const response = await fetch(`${API_BASE_URL}/api/v1/base-conocimiento`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
      
      if (!data.success) {
        throw new Error('Error en respuesta del servidor');
      }
      
      const backendSources = data.items || [];
      console.log('📚 [CHAT] Fuentes del backend:', backendSources.length);
      
      const mappedSources = backendSources.map(source => ({
        id: source.id,
        title: source.title,
        type: source.type,
        chunks: source.chunks || 0,
        description: source.description || 'Sin descripción',
        technologies: source.technologies || [],
        url: source.url || '',
        wordCount: source.wordCount || 0
      }));
      
      setAvailableSources(mappedSources);
      
      // Auto-seleccionar primeras 2 fuentes si hay y ninguna está seleccionada
      if (mappedSources.length > 0 && selectedSources.length === 0 && selectedProjects.length === 0) {
        const autoSelected = mappedSources.slice(0, Math.min(2, mappedSources.length)).map(s => s.id);
        setSelectedSources(autoSelected);
        console.log('🎯 [CHAT] Auto-seleccionadas fuentes:', autoSelected);
      }
      
      console.log('✅ [CHAT] Fuentes cargadas exitosamente');
      
    } catch (error) {
      console.error('❌ [CHAT] Error cargando fuentes:', error);
      showSnackbar('Error cargando fuentes del servidor', 'error');
      setAvailableSources([]);
    } finally {
      setLoadingSources(false);
    }
  };

  // ✅ NUEVO: Cargar proyectos del backend
  const loadAvailableProjects = async () => {
    setLoadingProjects(true);
    try {
      console.log('🔍 [CHAT] Cargando proyectos del BACKEND...');
      
      const response = await fetch(`${API_BASE_URL}/api/v1/proyectos`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
      
      if (!data.success) {
        throw new Error('Error en respuesta del servidor');
      }
      
      const backendProjects = data.items || [];
      console.log('📂 [CHAT] Proyectos del backend:', backendProjects.length);
      
      const mappedProjects = backendProjects.map(project => ({
        id: project.project_id,
        name: project.name,
        description: project.description || 'Sin descripción',
        primary_language: project.primary_language,
        total_files: project.total_files || 0,
        total_lines: project.total_lines || 0,
        project_type: project.project_type,
        code_quality_score: project.code_quality_score
      }));
      
      setAvailableProjects(mappedProjects);
      
      console.log('✅ [CHAT] Proyectos cargados exitosamente');
      
    } catch (error) {
      console.error('❌ [CHAT] Error cargando proyectos:', error);
      showSnackbar('Error cargando proyectos del servidor', 'error');
      setAvailableProjects([]);
    } finally {
      setLoadingProjects(false);
    }
  };

  // Cargar al montar
  useEffect(() => {
    loadAvailableSources();
    loadAvailableProjects();
    
    const handleSourcesUpdated = () => {
      console.log('🔄 [CHAT] Fuentes/Proyectos actualizados, recargando...');
      loadAvailableSources();
      loadAvailableProjects();
    };
    
    window.addEventListener('sources-updated', handleSourcesUpdated);
    
    return () => {
      window.removeEventListener('sources-updated', handleSourcesUpdated);
    };
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleSourceToggle = (sourceId) => {
    setSelectedSources(prev => 
      prev.includes(sourceId)
        ? prev.filter(id => id !== sourceId)
        : [...prev, sourceId]
    );
  };

  const handleProjectToggle = (projectId) => {
    setSelectedProjects(prev => 
      prev.includes(projectId)
        ? prev.filter(id => id !== projectId)
        : [...prev, projectId]
    );
  };

  const handleSelectAllSources = () => {
    if (selectedSources.length === availableSources.length) {
      setSelectedSources([]);
    } else {
      setSelectedSources(availableSources.map(s => s.id));
    }
  };

  const handleSelectAllProjects = () => {
    if (selectedProjects.length === availableProjects.length) {
      setSelectedProjects([]);
    } else {
      setSelectedProjects(availableProjects.map(p => p.id));
    }
  };

  const getSourceIcon = (type) => {
    switch (type) {
      case 'documentation': return '📚';
      case 'api': return '🔌';
      case 'code': return '💻';
      case 'tutorial': return '🎓';
      case 'best_practices': return '⭐';
      case 'troubleshooting': return '🔧';
      default: return '📄';
    }
  };

  const getProjectIcon = (projectType) => {
    switch (projectType) {
      case 'frontend': return '🎨';
      case 'backend': return '⚙️';
      case 'fullstack': return '🔗';
      default: return '📂';
    }
  };

  const getSelectedInfo = () => {
    const selectedSourcesList = availableSources.filter(s => selectedSources.includes(s.id));
    const selectedProjectsList = availableProjects.filter(p => selectedProjects.includes(p.id));
    
    const totalChunks = selectedSourcesList.reduce((sum, source) => sum + source.chunks, 0);
    const totalFiles = selectedProjectsList.reduce((sum, project) => sum + project.total_files, 0);
    
    return { 
      sourcesCount: selectedSourcesList.length,
      projectsCount: selectedProjectsList.length,
      totalChunks,
      totalFiles,
      sources: selectedSourcesList,
      projects: selectedProjectsList
    };
  };
const handleSendMessage = async () => {
  if (!input.trim() || loading) return;

  const selectedInfo = getSelectedInfo();
  
  if (selectedSources.length === 0 && selectedProjects.length === 0) {
    const warningMessage = {
      id: Date.now(),
      type: 'assistant',
      content: '⚠️ **No has seleccionado ninguna fuente de conocimiento ni proyecto.** Por favor, selecciona al menos uno para obtener respuestas.',
      timestamp: new Date(),
      warning: true
    };
    setMessages(prev => [...prev, warningMessage]);
    return;
  }

  const userMessage = {
    id: Date.now(),
    type: 'user',
    content: input.trim(),
    timestamp: new Date(),
    selectedSources: selectedInfo.sources.map(s => s.title),
    selectedProjects: selectedInfo.projects.map(p => p.name)
  };

  setMessages(prev => [...prev, userMessage]);
  const currentInput = input.trim();
  setInput('');
  setLoading(true);

  try {
    console.log('💬 [CHAT] Enviando al backend:', {
      query: currentInput,
      sources: selectedSources.length,
      projects: selectedProjects.length,
      chunks: selectedInfo.totalChunks,
      files: selectedInfo.totalFiles
    });
    
    // ✅ ELIMINADO: timeout de 30 segundos
    // ✅ AGREGADO: Sin timeout para procesos largos
    const response = await fetch(`${API_BASE_URL}/api/v1/base-conocimiento/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: currentInput,
        source_ids: selectedSources,
        project_ids: selectedProjects,
        max_results: 5
      })
      // ✅ SIN signal: controller.signal - Permite esperar indefinidamente
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ [CHAT] Respuesta:', result);

    if (result.success) {
      const assistantMessage = {
        id: Date.now() + 1,
        type: 'assistant',
        content: result.response || 'No se pudo generar una respuesta.',
        timestamp: new Date(),
        sources: result.sources_used || [],
        tokensUsed: result.tokens_used || 0,
        model: result.model || 'gpt-4o',
        chunksAnalyzed: result.chunks_analyzed || 0
      };

      setMessages(prev => [...prev, assistantMessage]);
    } else {
      throw new Error(result.error || 'Error desconocido');
    }
    
  } catch (error) {
    console.error('❌ [CHAT] Error:', error);
    
    let errorContent = '';
    
    // ✅ ELIMINADO: manejo de AbortError
    if (error.message.includes('Failed to fetch')) {
      errorContent = '🔌 **Error de conexión**: No se pudo conectar con el servidor. Verifica que el backend esté corriendo.';
    } else {
      errorContent = `❌ **Error**: ${error.message}`;
    }
    
    const errorMessage = {
      id: Date.now() + 1,
      type: 'assistant',
      content: errorContent,
      timestamp: new Date(),
      error: true
    };
    
    setMessages(prev => [...prev, errorMessage]);
  } finally {
    setLoading(false);
  }
};
  const handleKeyPress = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showSnackbar('Código copiado', 'success');
  };

  const CodeBlock = ({ language, children }) => (
    <Box sx={{ position: 'relative', my: 2 }}>
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        bgcolor: isDarkMode ? 'grey.900' : 'grey.100',
        px: 2,
        py: 1,
        borderRadius: '4px 4px 0 0'
      }}>
        <Chip
          label={language || 'código'}
          size="small"
          icon={<CodeIcon />}
          variant="outlined"
        />
        <Tooltip title="Copiar código">
          <IconButton size="small" onClick={() => copyToClipboard(children)}>
            <ContentCopyIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
      <SyntaxHighlighter
        language={language}
        style={isDarkMode ? oneDark : oneLight}
        customStyle={{ margin: 0, borderRadius: '0 0 4px 4px' }}
      >
        {children}
      </SyntaxHighlighter>
    </Box>
  );

  const MessageBubble = ({ message }) => {
    const isUser = message.type === 'user';
    const isError = message.error;
    const isWarning = message.warning;

    return (
      <Box sx={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', mb: 2, alignItems: 'flex-start', gap: 2 }}>
        {!isUser && (
          <Avatar sx={{ bgcolor: isError ? 'error.main' : isWarning ? 'warning.main' : 'primary.main', width: 32, height: 32 }}>
            <SmartIcon fontSize="small" />
          </Avatar>
        )}
        
        <Paper sx={{
          maxWidth: '70%',
          p: 2,
          bgcolor: isUser 
            ? theme.palette.primary.main
            : isError ? alpha(theme.palette.error.main, 0.1)
            : isWarning ? alpha(theme.palette.warning.main, 0.1)
            : isDarkMode ? alpha(theme.palette.background.paper, 0.8) : theme.palette.background.paper,
          color: isUser ? theme.palette.primary.contrastText : 'inherit',
          border: isError ? `1px solid ${theme.palette.error.main}` : isWarning ? `1px solid ${theme.palette.warning.main}` : 'none',
          borderRadius: 2
        }}>
          <ReactMarkdown components={{
            code({ node, inline, className, children, ...props }) {
              const match = /language-(\w+)/.exec(className || '');
              return !inline && match ? (
                <CodeBlock language={match[1]}>{String(children).replace(/\n$/, '')}</CodeBlock>
              ) : (
                <Box component="code" sx={{ bgcolor: isDarkMode ? 'grey.800' : 'grey.200', px: 0.5, py: 0.25, borderRadius: 1, fontSize: '0.875rem', fontFamily: 'monospace' }} {...props}>
                  {children}
                </Box>
              );
            }
          }}>
            {message.content}
          </ReactMarkdown>
          
          {/* ✅ Mostrar fuentes Y proyectos seleccionados */}
          {isUser && (message.selectedSources?.length > 0 || message.selectedProjects?.length > 0) && (
            <Box sx={{ mt: 1, pt: 1, borderTop: `1px solid ${alpha(theme.palette.primary.contrastText, 0.2)}` }}>
              {message.selectedSources?.length > 0 && (
                <>
                  <Typography variant="caption" sx={{ color: alpha(theme.palette.primary.contrastText, 0.8), display: 'block', mb: 0.5 }}>
                    Fuentes:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                    {message.selectedSources.map((source, index) => (
                      <Chip key={index} label={source} size="small" variant="outlined" sx={{ fontSize: '0.7rem', height: 20, color: theme.palette.primary.contrastText, borderColor: alpha(theme.palette.primary.contrastText, 0.5) }} />
                    ))}
                  </Box>
                </>
              )}
              {message.selectedProjects?.length > 0 && (
                <>
                  <Typography variant="caption" sx={{ color: alpha(theme.palette.primary.contrastText, 0.8), display: 'block', mb: 0.5 }}>
                    Proyectos:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {message.selectedProjects.map((project, index) => (
                      <Chip key={index} label={project} size="small" variant="outlined" icon={<FolderIcon sx={{ fontSize: '0.7rem' }} />} sx={{ fontSize: '0.7rem', height: 20, color: theme.palette.primary.contrastText, borderColor: alpha(theme.palette.primary.contrastText, 0.5) }} />
                    ))}
                  </Box>
                </>
              )}
            </Box>
          )}
          
          {!isUser && !isError && !isWarning && message.sources && message.sources.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                Fuentes consultadas:
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {message.sources.slice(0, 3).map((source, index) => (
                  <Chip key={index} label={source} size="small" variant="outlined" sx={{ fontSize: '0.7rem', height: 20 }} />
                ))}
              </Box>
              {(message.chunksAnalyzed || message.tokensUsed || message.model) && (
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                  {message.chunksAnalyzed && <Chip label={`${message.chunksAnalyzed} chunks`} size="small" variant="outlined" sx={{ fontSize: '0.6rem', height: 18 }} />}
                  {message.model && <Chip label={message.model} size="small" variant="outlined" sx={{ fontSize: '0.6rem', height: 18 }} />}
                  {message.tokensUsed && <Chip label={`${message.tokensUsed} tokens`} size="small" variant="outlined" sx={{ fontSize: '0.6rem', height: 18 }} />}
                </Box>
              )}
            </Box>
          )}
          
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1, fontSize: '0.7rem' }}>
            {message.timestamp.toLocaleTimeString()}
          </Typography>
        </Paper>

        {isUser && (
          <Avatar sx={{ bgcolor: 'secondary.main', width: 32, height: 32 }}>
            <PersonIcon fontSize="small" />
          </Avatar>
        )}
      </Box>
    );
  };

  const selectedInfo = getSelectedInfo();

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Chat Inteligente
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Recargar fuentes y proyectos">
            <IconButton onClick={() => { loadAvailableSources(); loadAvailableProjects(); }} disabled={loadingSources || loadingProjects}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="outlined"
            startIcon={<SettingsIcon />}
            onClick={() => setShowSourceSelector(!showSourceSelector)}
            endIcon={showSourceSelector ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          >
            Selección
            {(selectedSources.length > 0 || selectedProjects.length > 0) && (
              <Badge badgeContent={selectedSources.length + selectedProjects.length} color="primary" sx={{ ml: 1 }} />
            )}
          </Button>
        </Box>
      </Box>

      <Collapse in={showSourceSelector}>
        <Card sx={{ mb: 3, border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}` }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {sourceTab === 0 ? <LibraryBooksIcon /> : <FolderIcon />}
                {sourceTab === 0 ? 'Fuentes de Conocimiento' : 'Proyectos de Código'}
              </Typography>
            </Box>
            
            {/* ✅ NUEVO: Tabs para Fuentes y Proyectos */}
            <Tabs 
              value={sourceTab} 
              onChange={(e, newValue) => setSourceTab(newValue)}
              sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
            >
              <Tab 
                icon={<LibraryBooksIcon />} 
                label={`Fuentes (${availableSources.length})`} 
                iconPosition="start"
              />
              <Tab 
                icon={<FolderIcon />} 
                label={`Proyectos (${availableProjects.length})`} 
                iconPosition="start"
              />
            </Tabs>

            {/* Panel de Fuentes */}
            {sourceTab === 0 && (
              <>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Seleccionadas: <strong>{selectedInfo.sourcesCount}</strong> | Chunks: <strong>{selectedInfo.totalChunks}</strong>
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button size="small" variant="outlined" startIcon={<SelectAllIcon />} onClick={handleSelectAllSources}>
                      {selectedSources.length === availableSources.length ? 'Deseleccionar' : 'Seleccionar'} Todo
                    </Button>
                    <Button size="small" variant="outlined" startIcon={<ClearIcon />} onClick={() => setSelectedSources([])} disabled={selectedSources.length === 0}>
                      Limpiar
                    </Button>
                  </Box>
                </Box>

                {loadingSources ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                    <CircularProgress size={24} />
                  </Box>
                ) : availableSources.length === 0 ? (
                  <Alert severity="warning">
                    No hay fuentes disponibles. Ve a "Fuentes de Conocimiento" para agregar contenido.
                  </Alert>
                ) : (
                  <Grid container spacing={2}>
                    {availableSources.map((source) => (
                      <Grid item xs={12} sm={6} md={4} key={source.id}>
                        <Card
                          sx={{
                            border: selectedSources.includes(source.id) 
                              ? `2px solid ${theme.palette.primary.main}`
                              : `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                            transition: 'all 0.2s ease',
                            cursor: 'pointer',
                            '&:hover': { border: `2px solid ${alpha(theme.palette.primary.main, 0.5)}` }
                          }}
                          onClick={() => handleSourceToggle(source.id)}
                        >
                          <CardContent sx={{ p: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                              <Checkbox checked={selectedSources.includes(source.id)} size="small" sx={{ p: 0 }} />
                              <Box sx={{ flex: 1 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                  <span style={{ fontSize: '1.2em' }}>{getSourceIcon(source.type)}</span>
                                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                    {source.title}
                                  </Typography>
                                </Box>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontSize: '0.8rem' }}>
                                  {source.description}
                                </Typography>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <Chip label={`${source.chunks} chunks`} size="small" variant="outlined" sx={{ fontSize: '0.7rem', height: 20 }} />
                                  {source.technologies.length > 0 && (
                                    <Chip label={source.technologies[0]} size="small" variant="outlined" sx={{ fontSize: '0.6rem', height: 18 }} />
                                  )}
                                </Box>
                              </Box>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </>
            )}

            {/* ✅ NUEVO: Panel de Proyectos */}
            {sourceTab === 1 && (
              <>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Seleccionados: <strong>{selectedInfo.projectsCount}</strong> | Archivos: <strong>{selectedInfo.totalFiles}</strong>
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button size="small" variant="outlined" startIcon={<SelectAllIcon />} onClick={handleSelectAllProjects}>
                      {selectedProjects.length === availableProjects.length ? 'Deseleccionar' : 'Seleccionar'} Todo
                    </Button>
                    <Button size="small" variant="outlined" startIcon={<ClearIcon />} onClick={() => setSelectedProjects([])} disabled={selectedProjects.length === 0}>
                      Limpiar
                    </Button>
                  </Box>
                </Box>

                {loadingProjects ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                    <CircularProgress size={24} />
                  </Box>
                ) : availableProjects.length === 0 ? (
                  <Alert severity="warning">
                    No hay proyectos disponibles. Ve a "Proyectos de Código" para subir proyectos.
                  </Alert>
                ) : (
                  <Grid container spacing={2}>
                    {availableProjects.map((project) => (
                      <Grid item xs={12} sm={6} md={4} key={project.id}>
                        <Card
                          sx={{
                            border: selectedProjects.includes(project.id) 
                              ? `2px solid ${theme.palette.secondary.main}`
                              : `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                            transition: 'all 0.2s ease',
                            cursor: 'pointer',
                            '&:hover': { border: `2px solid ${alpha(theme.palette.secondary.main, 0.5)}` }
                          }}
                          onClick={() => handleProjectToggle(project.id)}
                        >
                          <CardContent sx={{ p: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                              <Checkbox checked={selectedProjects.includes(project.id)} size="small" sx={{ p: 0 }} />
                              <Box sx={{ flex: 1 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                  <span style={{ fontSize: '1.2em' }}>{getProjectIcon(project.project_type)}</span>
                                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                    {project.name}
                                  </Typography>
                                </Box>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontSize: '0.8rem' }}>
                                  {project.description}
                                </Typography>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <Chip label={`${project.total_files} archivos`} size="small" variant="outlined" sx={{ fontSize: '0.7rem', height: 20 }} />
                                  {project.primary_language && (
                                    <Chip label={project.primary_language} size="small" variant="outlined" sx={{ fontSize: '0.6rem', height: 18 }} />
                                  )}
                                </Box>
                              </Box>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </Collapse>

      <Card sx={{
        height: '70vh',
        display: 'flex',
        flexDirection: 'column',
        background: isDarkMode
          ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
        border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
      }}>
        <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
          
          {loading && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                <SmartIcon fontSize="small" />
              </Avatar>
              <Paper sx={{ p: 2, borderRadius: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CircularProgress size={16} />
                  <Typography variant="body2" color="text.secondary">
                    Analizando {selectedInfo.totalChunks} chunks y {selectedInfo.totalFiles} archivos...
                  </Typography>
                </Box>
              </Paper>
            </Box>
          )}
          
          <div ref={messagesEndRef} />
        </Box>

        <Box sx={{ p: 2, borderTop: `1px solid ${theme.palette.divider}`, bgcolor: alpha(theme.palette.background.paper, 0.8) }}>
          {(selectedSources.length > 0 || selectedProjects.length > 0) && (
            <Box sx={{ mb: 1, p: 1, bgcolor: alpha(theme.palette.primary.main, 0.1), borderRadius: 1 }}>
              <Typography variant="caption" color="text.secondary">
                {selectedInfo.sourcesCount} fuentes ({selectedInfo.totalChunks} chunks) • {selectedInfo.projectsCount} proyectos ({selectedInfo.totalFiles} archivos)
              </Typography>
            </Box>
          )}
          
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
            <TextField
              fullWidth
              multiline
              maxRows={4}
              placeholder={(selectedSources.length > 0 || selectedProjects.length > 0) ? "Escribe tu pregunta..." : "Selecciona fuentes o proyectos primero..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading || (selectedSources.length === 0 && selectedProjects.length === 0)}
              size="small"
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
            <Button
              variant="contained"
              onClick={handleSendMessage}
              disabled={!input.trim() || loading || (selectedSources.length === 0 && selectedProjects.length === 0)}
              sx={{ minWidth: 48, height: 40, borderRadius: 2 }}
            >
              <SendIcon />
            </Button>
          </Box>
        </Box>
      </Card>

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ChatConocimiento;