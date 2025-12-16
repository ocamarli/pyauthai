/**
 * QueryInterface.jsx - VERSIÓN ACTUALIZADA
 * Interface para consultas inteligentes al grafo de conocimiento
 * Ahora con búsqueda avanzada, filtros y autocompletado
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  Chip,
  Stack,
  Divider,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Collapse,
  Autocomplete,
  Tab,
  Tabs,
  Grid,
  Badge
} from '@mui/material';
import {
  Send as SendIcon,
  History as HistoryIcon,
  Clear as ClearIcon,
  Download as DownloadIcon,
  Info as InfoIcon,
  Psychology as AiIcon,
  AccountTree as GraphIcon,
  Search as SearchIcon
} from '@mui/icons-material';
import ReactMarkdown from 'react-markdown';

const QueryInterfaces = ({ projectName, onEntitySelect }) => {
  // Estado básico
  const [question, setQuestion] = useState('');
  const [mode, setMode] = useState('hybrid');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Estado de resultados
  const [aiResponse, setAiResponse] = useState(null);
  const [entityResults, setEntityResults] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState([]);
  
  // Estado de filtros
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(projectName || '');
  const [selectedEntityType, setSelectedEntityType] = useState('all');
  
  // Estado de sugerencias (autocompletado)
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  
  // Estado de tabs
  const [activeTab, setActiveTab] = useState(0);
  
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
  const searchTimeoutRef = useRef(null);

  // Cargar proyectos e historial al montar
  useEffect(() => {
    loadProjects();
    loadHistory();
  }, []);

  // Actualizar proyecto seleccionado cuando cambia projectName
  useEffect(() => {
    if (projectName) {
      setSelectedProject(projectName);
    }
  }, [projectName]);

  const loadProjects = async () => {
    try {
      const response = await fetch(`${API_URL}/legacy-graph/projects`);
      const data = await response.json();
      if (data.success) {
        setProjects(data.projects);
      }
    } catch (err) {
      console.error('Error cargando proyectos:', err);
    }
  };

  const loadHistory = () => {
    const saved = localStorage.getItem('queryHistory');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  };

  const saveHistory = (query, aiAnswer, entities) => {
    const newHistory = [
      {
        question: query,
        aiAnswer: aiAnswer,
        entitiesFound: entities.length,
        project: selectedProject,
        entityType: selectedEntityType,
        mode: mode,
        timestamp: new Date().toISOString()
      },
      ...history
    ].slice(0, 20);

    setHistory(newHistory);
    localStorage.setItem('queryHistory', JSON.stringify(newHistory));
  };

  // NUEVA FUNCIÓN: Búsqueda avanzada usando el nuevo endpoint
  const handleAdvancedSearch = async () => {
    if (!question.trim()) {
      setError('Por favor ingresa una pregunta');
      return;
    }

    setLoading(true);
    setError(null);
    setAiResponse(null);
    setEntityResults([]);

    try {
      const response = await fetch(`${API_URL}/legacy-graph/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          query: question,
          project_filter: selectedProject || null,
          entity_type: selectedEntityType !== 'all' ? selectedEntityType : null,
          search_mode: mode,
          limit: 20,
          include_context: true
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error en la búsqueda');
      }

      if (data.success) {
        // Separar respuesta de IA y entidades
        const aiAnswer = data.results.find(r => r.type === 'ai_answer');
        const entities = data.results.filter(r => r.type === 'entity');

        setAiResponse(aiAnswer);
        setEntityResults(entities);

        // Guardar en historial
        saveHistory(question, aiAnswer?.content, entities);

        // Cambiar a tab de resultados
        setActiveTab(1);
      } else {
        throw new Error(data.error || 'Error desconocido');
      }
    } catch (err) {
      console.error('Error en búsqueda:', err);
      setError(err.message || 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  // NUEVA FUNCIÓN: Obtener sugerencias para autocompletado
  const handleSearchInput = async (value) => {
    setQuestion(value);

    // Clear timeout anterior
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // No buscar si es muy corto
    if (value.length < 2) {
      setSuggestions([]);
      return;
    }

    // Debounce: esperar 300ms después de que el usuario deje de escribir
    searchTimeoutRef.current = setTimeout(async () => {
      setLoadingSuggestions(true);
      try {
        const response = await fetch(
          `${API_URL}/legacy-graph/search/suggestions?prefix=${encodeURIComponent(value)}&limit=10`
        );
        const data = await response.json();

        if (data.success) {
          setSuggestions(data.suggestions);
        }
      } catch (error) {
        console.error('Error obteniendo sugerencias:', error);
      } finally {
        setLoadingSuggestions(false);
      }
    }, 300);
  };

  // NUEVA FUNCIÓN: Cargar detalles de entidad
  const handleEntityClick = async (entityName) => {
    try {
      const response = await fetch(
        `${API_URL}/legacy-graph/entity/${encodeURIComponent(entityName)}?include_relationships=true`
      );
      const data = await response.json();

      if (data.success && onEntitySelect) {
        onEntitySelect(data.entity);
      }
    } catch (error) {
      console.error('Error cargando detalles de entidad:', error);
    }
  };

  const handleHistoryClick = (item) => {
    setQuestion(item.question);
    setMode(item.mode);
    setSelectedProject(item.project);
    setSelectedEntityType(item.entityType);
    
    if (item.aiAnswer) {
      setAiResponse({ content: item.aiAnswer });
    }
    
    setShowHistory(false);
    setActiveTab(1);
  };

  const handleClear = () => {
    setQuestion('');
    setAiResponse(null);
    setEntityResults([]);
    setError(null);
    setActiveTab(0);
  };

  const handleExport = () => {
    const exportData = {
      question: question,
      aiResponse: aiResponse?.content,
      entities: entityResults,
      project: selectedProject,
      entityType: selectedEntityType,
      mode: mode,
      timestamp: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `search_results_${Date.now()}.json`;
    a.click();
  };

  const entityTypes = [
    { value: 'all', label: 'Todos' },
    { value: 'Function', label: 'Funciones' },
    { value: 'Class', label: 'Clases' },
    { value: 'Service', label: 'Servicios' },
    { value: 'API', label: 'APIs' },
    { value: 'Database', label: 'Bases de Datos' },
    { value: 'File', label: 'Archivos' }
  ];

  const exampleQuestions = [
    "¿Qué funciones llama UserService.GetUser?",
    "¿Qué servicios dependen de la base de datos?",
    "Lista todas las APIs externas que se consumen",
    "¿Qué clases heredan de BaseController?",
    "¿Cuáles son los puntos de entrada principales?",
    "¿Cómo funciona la autenticación?",
    "¿Qué componentes usan Redis?"
  ];

  return (
    <Box sx={{ maxWidth: 1400, mx: 'auto', p: 3 }}>
      <Paper elevation={3} sx={{ p: 3 }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box>
            <Typography variant="h5" gutterBottom>
              Consultar Grafo de Conocimiento
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Búsqueda inteligente con IA en código legacy
            </Typography>
          </Box>
          <Button
            variant="outlined"
            startIcon={<HistoryIcon />}
            onClick={() => setShowHistory(!showHistory)}
          >
            Historial ({history.length})
          </Button>
        </Box>

        {/* Filtros */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Proyecto</InputLabel>
              <Select
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                label="Proyecto"
              >
                <MenuItem value="">Todos los proyectos</MenuItem>
                {projects.map((proj) => (
                  <MenuItem key={proj.name} value={proj.name}>
                    {proj.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Tipo de Entidad</InputLabel>
              <Select
                value={selectedEntityType}
                onChange={(e) => setSelectedEntityType(e.target.value)}
                label="Tipo de Entidad"
              >
                {entityTypes.map((type) => (
                  <MenuItem key={type.value} value={type.value}>
                    {type.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Modo de Búsqueda</InputLabel>
              <Select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                label="Modo de Búsqueda"
              >
                <MenuItem value="naive">Naive (Rápido)</MenuItem>
                <MenuItem value="local">Local (Contexto)</MenuItem>
                <MenuItem value="global">Global (Amplio)</MenuItem>
                <MenuItem value="hybrid">Hybrid (Recomendado)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        {/* Input de búsqueda con autocompletado */}
        <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
          <Autocomplete
            fullWidth
            freeSolo
            options={suggestions}
            getOptionLabel={(option) => option.display || option}
            loading={loadingSuggestions}
            inputValue={question}
            onInputChange={(e, value) => handleSearchInput(value)}
            renderInput={(params) => (
              <TextField
                {...params}
                multiline
                rows={3}
                placeholder="Ej: ¿Qué funciones llama UserService.GetUser?"
                disabled={loading}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAdvancedSearch();
                  }
                }}
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {loadingSuggestions ? <CircularProgress size={20} /> : null}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
          />
          
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Button
              variant="contained"
              onClick={handleAdvancedSearch}
              disabled={loading || !question.trim()}
              startIcon={loading ? <CircularProgress size={20} /> : <SearchIcon />}
            >
              {loading ? 'Buscando...' : 'Buscar'}
            </Button>
            <Button
              variant="outlined"
              onClick={handleClear}
              startIcon={<ClearIcon />}
            >
              Limpiar
            </Button>
          </Box>
        </Stack>

        {/* Ejemplos de preguntas */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="caption" color="textSecondary" gutterBottom>
            Ejemplos de preguntas:
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 1 }}>
            {exampleQuestions.map((example, idx) => (
              <Chip
                key={idx}
                label={example}
                size="small"
                onClick={() => setQuestion(example)}
                sx={{ cursor: 'pointer', mb: 1 }}
              />
            ))}
          </Stack>
        </Box>

        {/* Error */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Tabs de resultados */}
        <Paper sx={{ borderTop: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
            <Tab 
              label="Búsqueda" 
              icon={<SearchIcon />} 
              iconPosition="start"
            />
            <Tab 
              label={
                <Badge 
                  badgeContent={aiResponse ? 1 : 0} 
                  color="primary"
                >
                  Respuesta IA
                </Badge>
              }
              icon={<AiIcon />} 
              iconPosition="start"
              disabled={!aiResponse}
            />
            <Tab 
              label={
                <Badge 
                  badgeContent={entityResults.length} 
                  color="secondary"
                >
                  Entidades
                </Badge>
              }
              icon={<GraphIcon />} 
              iconPosition="start"
              disabled={entityResults.length === 0}
            />
          </Tabs>

          {/* Tab 0: Búsqueda (placeholder) */}
          {activeTab === 0 && (
            <Box sx={{ p: 3, textAlign: 'center', minHeight: 200 }}>
              <SearchIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
              <Typography variant="body1" color="textSecondary">
                Realiza una búsqueda para ver resultados
              </Typography>
            </Box>
          )}

          {/* Tab 1: Respuesta IA */}
          {activeTab === 1 && aiResponse && (
            <Card sx={{ m: 2 }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <AiIcon color="primary" />
                    <Typography variant="h6">Respuesta Inteligente</Typography>
                  </Box>
                  <Stack direction="row" spacing={1}>
                    <Chip label={mode} size="small" color="primary" />
                    <Chip label="LightRAG" size="small" color="secondary" />
                    <IconButton size="small" onClick={handleExport}>
                      <DownloadIcon />
                    </IconButton>
                  </Stack>
                </Box>
                <Divider sx={{ mb: 2 }} />
                <Box sx={{ 
                  p: 2, 
                  bgcolor: 'background.default', 
                  borderRadius: 1,
                  maxHeight: 500,
                  overflow: 'auto'
                }}>
                  <ReactMarkdown>{aiResponse.content}</ReactMarkdown>
                </Box>
                
                {/* Entidades mencionadas */}
                {aiResponse.entities_mentioned && aiResponse.entities_mentioned.length > 0 && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Entidades mencionadas:
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap">
                      {aiResponse.entities_mentioned.map((entity, idx) => (
                        <Chip
                          key={idx}
                          label={entity}
                          size="small"
                          onClick={() => handleEntityClick(entity)}
                          sx={{ cursor: 'pointer', mb: 1 }}
                        />
                      ))}
                    </Stack>
                  </Box>
                )}
              </CardContent>
            </Card>
          )}

          {/* Tab 2: Entidades encontradas */}
          {activeTab === 2 && entityResults.length > 0 && (
            <Box sx={{ p: 2 }}>
              <Grid container spacing={2}>
                {entityResults.map((entity, idx) => (
                  <Grid item xs={12} md={6} key={idx}>
                    <Card 
                      sx={{ 
                        cursor: 'pointer',
                        '&:hover': { 
                          boxShadow: 4,
                          transform: 'translateY(-2px)',
                          transition: 'all 0.3s'
                        }
                      }}
                      onClick={() => handleEntityClick(entity.entity_name)}
                    >
                      <CardContent>
                        <Box display="flex" justifyContent="space-between" alignItems="start" mb={1}>
                          <Typography variant="h6" component="div">
                            {entity.entity_name}
                          </Typography>
                          <Chip 
                            label={entity.entity_type} 
                            size="small" 
                            color="primary"
                          />
                        </Box>
                        
                        <Typography variant="body2" color="textSecondary" paragraph>
                          {entity.description || 'Sin descripción'}
                        </Typography>
                        
                        <Divider sx={{ my: 1 }} />
                        
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Chip 
                            label={`Relevancia: ${(entity.relevance_score * 100).toFixed(0)}%`}
                            size="small"
                            color={entity.relevance_score > 0.7 ? 'success' : 'default'}
                          />
                          <Chip 
                            label={entity.source}
                            size="small"
                            variant="outlined"
                          />
                          {entity.context?.relationship_count > 0 && (
                            <Chip 
                              label={`${entity.context.relationship_count} relaciones`}
                              size="small"
                              icon={<GraphIcon />}
                            />
                          )}
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </Paper>

        {/* Historial (colapsable) */}
        <Collapse in={showHistory}>
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Historial de Consultas
              </Typography>
              <List>
                {history.length === 0 ? (
                  <Typography variant="body2" color="textSecondary">
                    No hay consultas previas
                  </Typography>
                ) : (
                  history.map((item, idx) => (
                    <ListItem
                      key={idx}
                      button
                      onClick={() => handleHistoryClick(item)}
                      divider
                      sx={{
                        '&:hover': {
                          bgcolor: 'action.hover'
                        }
                      }}
                    >
                      <ListItemText
                        primary={item.question}
                        secondary={
                          <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                            {item.project && (
                              <Chip label={item.project} size="small" />
                            )}
                            <Chip label={item.mode} size="small" />
                            <Chip label={`${item.entitiesFound} entidades`} size="small" />
                            <Typography variant="caption" color="textSecondary">
                              {new Date(item.timestamp).toLocaleString()}
                            </Typography>
                          </Stack>
                        }
                      />
                      <IconButton size="small">
                        <InfoIcon />
                      </IconButton>
                    </ListItem>
                  ))
                )}
              </List>
            </CardContent>
          </Card>
        </Collapse>
      </Paper>
    </Box>
  );
};

export default QueryInterfaces;