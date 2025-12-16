import React, { useState, useRef } from 'react';
import {
  Box, Button, Typography, Paper, CircularProgress,
  TextField, Snackbar, Alert, Grid, Tabs, Tab, ButtonGroup,
  FormControl, InputLabel, Select, MenuItem, Chip, Card,
  CardContent, useTheme, alpha, Stack, Divider, Accordion,
  AccordionSummary, AccordionDetails, Badge, LinearProgress
} from '@mui/material';
import { 
  Upload as UploadIcon, 
  Download as DownloadIcon,
  Send as SendIcon,
  Visibility as VisibilityIcon,
  Code as CodeIcon,
  ContentCopy as ContentCopyIcon,
  Description as DescriptionIcon,
  Psychology as PsychologyIcon,
  AccountTree as AccountTreeIcon,
  DeleteOutline as DeleteOutlineIcon,
  InsertDriveFile as InsertDriveFileIcon,
  CheckCircle as CheckCircleIcon,
  AutoStories as AutoStoriesIcon,
  Timeline as TimelineIcon,
  Star as StarIcon,
  BugReport as BugReportIcon,
  Lightbulb as LightbulbIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  ExpandMore as ExpandMoreIcon,
  Assessment as AssessmentIcon,
  Build as BuildIcon,
  Security as SecurityIcon,
  Architecture as ArchitectureIcon,
  TrendingUp as TrendingUpIcon,
  FindInPage as FindInPageIcon
} from '@mui/icons-material';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const RefinamientoHistoriasUsuario = () => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  
  const [files, setFiles] = useState([]);
  const [additionalText, setAdditionalText] = useState('');
  const [analysisMode, setAnalysisMode] = useState(2); // Completo por defecto
  const [isProcessing, setIsProcessing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'info'
  });
  const [viewMode, setViewMode] = useState(0); // 0: analysis, 1: json
  
  const fileInputRef = useRef(null);
  
  // Configuración de modos de análisis
  const analysisModes = {
    1: {
      name: 'Básico',
      description: 'Análisis fundamental de problemas y recomendaciones esenciales',
      color: '#1976d2'
    },
    2: {
      name: 'Completo',
      description: 'Análisis detallado con recomendaciones técnicas y funcionales',
      color: '#ed6c02'
    },
    3: {
      name: 'Avanzado',
      description: 'Análisis exhaustivo con arquitectura, patrones y mejores prácticas',
      color: '#2e7d32'
    }
  };

  // Configuración de iconos por categoría
  const categoryIcons = {
    ambiguity: { icon: WarningIcon, color: '#ff9800' },
    missing_criteria: { icon: FindInPageIcon, color: '#f44336' },
    technical: { icon: BuildIcon, color: '#2196f3' },
    usability: { icon: AccountTreeIcon, color: '#9c27b0' },
    functional: { icon: AutoStoriesIcon, color: '#4caf50' },
    'non-functional': { icon: SecurityIcon, color: '#ff5722' },
    architecture: { icon: ArchitectureIcon, color: '#607d8b' }
  };

  // Configuración de colores por severidad/prioridad
  const severityColors = {
    high: '#f44336',
    medium: '#ff9800', 
    low: '#4caf50'
  };
  
  // Manejo de archivos
  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files);
    const validFiles = selectedFiles.filter(file => {
      const extension = file.name.toLowerCase().split('.').pop();
      return ['pdf', 'md', 'markdown', 'txt', 'doc', 'docx', 'json'].includes(extension);
    });
    
    if (validFiles.length !== selectedFiles.length) {
      showNotification('Solo archivos PDF, Markdown, TXT, DOC, DOCX y JSON', 'warning');
    }
    
    setFiles(validFiles);
  };
  
  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    
    const droppedFiles = Array.from(event.dataTransfer.files);
    const validFiles = droppedFiles.filter(file => {
      const extension = file.name.toLowerCase().split('.').pop();
      return ['pdf', 'md', 'markdown', 'txt', 'doc', 'docx', 'json'].includes(extension);
    });
    
    setFiles(validFiles);
  };
  
  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };
  
  // Remover archivo específico
  const removeFile = (indexToRemove) => {
    setFiles(files.filter((_, index) => index !== indexToRemove));
  };
  
  // Analizar historias de usuario
  const analyzeUserStories = async () => {
    // Validar que haya al menos archivos o texto
    if (files.length === 0 && !additionalText.trim()) {
      showNotification('Selecciona archivos o ingresa información adicional', 'warning');
      return;
    }
    
    setIsProcessing(true);
    setAnalysisResult(null);
    
    try {
      const formData = new FormData();
      
      // Agregar archivos si existen
      files.forEach(file => {
        formData.append('files', file);
      });
      
      // Agregar parámetros
      formData.append('additional_text', additionalText.trim());
      formData.append('analysis_mode', analysisMode.toString());
      
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
      const apiResponse = await fetch(`${API_BASE_URL}/api/refinar-historias-usuario`, {
        method: 'POST',
        body: formData,
      });
      
      if (!apiResponse.ok) {
        const errorData = await apiResponse.json();
        throw new Error(errorData.error || 'Error en el servidor');
      }
      
      const result = await apiResponse.json();
      setAnalysisResult(result.analysis_result);
      showNotification('¡Análisis de historias completado exitosamente!', 'success');
      
    } catch (error) {
      console.error('Error:', error);
      showNotification(`Error: ${error.message}`, 'error');
    } finally {
      setIsProcessing(false);
    }
  };
  
  // Descargar análisis como JSON
  const downloadAnalysisJson = () => {
    if (!analysisResult) {
      showNotification('No hay análisis para descargar', 'warning');
      return;
    }
    
    const blob = new Blob([JSON.stringify(analysisResult, null, 2)], { 
      type: 'application/json;charset=utf-8' 
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Analisis_Historias_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('Análisis JSON descargado', 'success');
  };

  // Descargar reporte como Markdown
  const downloadReportMarkdown = () => {
    if (!analysisResult) {
      showNotification('No hay análisis para descargar', 'warning');
      return;
    }
    
    let markdownContent = `# Análisis de Historias de Usuario\n\n`;
    markdownContent += `**Fecha:** ${new Date().toLocaleDateString()}\n`;
    markdownContent += `**Modo de Análisis:** ${analysisResult.analysisMode || 'No especificado'}\n`;
    markdownContent += `**Archivos Analizados:** ${analysisResult.filesAnalyzed || 0}\n`;
    markdownContent += `**Historias Encontradas:** ${analysisResult.totalUserStories || 0}\n`;
    markdownContent += `**Recomendaciones Generadas:** ${analysisResult.totalRecommendations || 0}\n\n`;

    // Resumen
    if (analysisResult.summary) {
      markdownContent += `## Resumen Ejecutivo\n\n`;
      markdownContent += `- **Calidad General:** ${analysisResult.summary.overallQuality || 'No evaluada'}\n`;
      markdownContent += `- **Problemas Críticos:** ${analysisResult.summary.criticalIssues || 0}\n`;
      markdownContent += `- **Total de Problemas:** ${analysisResult.summary.totalIssuesFound || 0}\n`;
      if (analysisResult.summary.improvementAreas) {
        markdownContent += `- **Áreas de Mejora:** ${analysisResult.summary.improvementAreas.join(', ')}\n`;
      }
      markdownContent += `\n`;
    }

    // Historias de Usuario
    if (analysisResult.userStories && analysisResult.userStories.length > 0) {
      markdownContent += `## Historias de Usuario Analizadas\n\n`;
      analysisResult.userStories.forEach((story, index) => {
        markdownContent += `### ${story.id || `Historia ${index + 1}`}: ${story.title}\n\n`;
        markdownContent += `**Contenido Original:**\n${story.content}\n\n`;
        if (story.analysis) {
          markdownContent += `**Análisis:**\n${story.analysis}\n\n`;
        }
        if (story.refinedVersion) {
          markdownContent += `**Versión Refinada:**\n${story.refinedVersion}\n\n`;
        }
        if (story.issues && story.issues.length > 0) {
          markdownContent += `**Problemas Identificados:**\n`;
          story.issues.forEach(issue => {
            markdownContent += `- **${issue.title}** (${issue.severity}): ${issue.description}\n`;
          });
          markdownContent += `\n`;
        }
      });
    }

    // Recomendaciones
    if (analysisResult.recommendations && analysisResult.recommendations.length > 0) {
      markdownContent += `## Recomendaciones\n\n`;
      analysisResult.recommendations.forEach((rec, index) => {
        markdownContent += `### ${rec.title}\n`;
        markdownContent += `- **Categoría:** ${rec.category}\n`;
        markdownContent += `- **Prioridad:** ${rec.priority}\n`;
        markdownContent += `- **Descripción:** ${rec.description}\n`;
        if (rec.impact) {
          markdownContent += `- **Impacto:** ${rec.impact}\n`;
        }
        markdownContent += `\n`;
      });
    }
    
    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Reporte_Analisis_${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('Reporte Markdown descargado', 'success');
  };

  // Copiar contenido al portapapeles
  const copyToClipboard = async () => {
    if (!analysisResult) {
      showNotification('No hay contenido para copiar', 'warning');
      return;
    }

    try {
      await navigator.clipboard.writeText(JSON.stringify(analysisResult, null, 2));
      showNotification('Análisis copiado al portapapeles', 'success');
    } catch (err) {
      console.error('Error al copiar:', err);
      showNotification('Error al copiar al portapapeles', 'error');
    }
  };
  
  const showNotification = (message, severity = 'info') => {
    setNotification({
      open: true,
      message,
      severity
    });
  };
  
  const handleCloseNotification = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };
  
  const handleViewModeChange = (event, newValue) => {
    setViewMode(newValue);
  };

  // Renderizar card de historia de usuario
  const renderUserStoryCard = (story, index) => {
    const issueCount = story.issues ? story.issues.length : 0;
    const criticalIssues = story.issues ? story.issues.filter(i => i.severity === 'high').length : 0;
    
    return (
      <Card 
        key={index}
        sx={{ 
          mb: 3,
          border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
          borderLeft: `4px solid ${criticalIssues > 0 ? '#f44336' : issueCount > 0 ? '#ff9800' : '#4caf50'}`
        }}
      >
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', flex: 1 }}>
              {story.id || `Historia ${index + 1}`}: {story.title}
            </Typography>
            <Stack direction="row" spacing={1}>
              {criticalIssues > 0 && (
                <Chip 
                  icon={<ErrorIcon />} 
                  label={`${criticalIssues} crítico${criticalIssues !== 1 ? 's' : ''}`}
                  size="small" 
                  color="error" 
                />
              )}
              {issueCount > 0 && (
                <Chip 
                  icon={<BugReportIcon />} 
                  label={`${issueCount} problema${issueCount !== 1 ? 's' : ''}`}
                  size="small" 
                  color="warning"
                />
              )}
              {issueCount === 0 && (
                <Chip 
                  icon={<CheckCircleIcon />} 
                  label="Sin problemas"
                  size="small" 
                  color="success" 
                />
              )}
            </Stack>
          </Box>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>Contenido Original</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-line', p: 2, bgcolor: alpha(theme.palette.background.paper, 0.5), borderRadius: 1 }}>
                {story.content}
              </Typography>
            </AccordionDetails>
          </Accordion>

          {story.analysis && (
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>Análisis</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                  {story.analysis}
                </Typography>
              </AccordionDetails>
            </Accordion>
          )}

          {story.refinedVersion && (
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <TrendingUpIcon sx={{ mr: 1, color: 'success.main' }} />
                  <Typography>Versión Refinada</Typography>
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <Paper sx={{ p: 2, bgcolor: alpha(theme.palette.success.main, 0.05), border: `1px solid ${alpha(theme.palette.success.main, 0.2)}` }}>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                    {story.refinedVersion}
                  </Typography>
                </Paper>
              </AccordionDetails>
            </Accordion>
          )}

          {story.issues && story.issues.length > 0 && (
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <BugReportIcon sx={{ mr: 1, color: 'warning.main' }} />
                  <Typography>Problemas Identificados ({story.issues.length})</Typography>
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <Stack spacing={2}>
                  {story.issues.map((issue, issueIndex) => {
                    const IconComponent = categoryIcons[issue.category]?.icon || BugReportIcon;
                    const iconColor = categoryIcons[issue.category]?.color || '#ff9800';
                    
                    return (
                      <Paper 
                        key={issueIndex}
                        sx={{ 
                          p: 2, 
                          border: `1px solid ${severityColors[issue.severity] || '#ccc'}`,
                          borderLeft: `4px solid ${severityColors[issue.severity] || '#ccc'}`
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 1 }}>
                          <IconComponent sx={{ mr: 1, color: iconColor, mt: 0.5 }} />
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                              {issue.title}
                            </Typography>
                            <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                              <Chip 
                                label={issue.severity} 
                                size="small" 
                                sx={{ 
                                  bgcolor: alpha(severityColors[issue.severity] || '#ccc', 0.1),
                                  color: severityColors[issue.severity] || '#666'
                                }}
                              />
                              <Chip 
                                label={issue.category} 
                                size="small" 
                                variant="outlined"
                              />
                            </Stack>
                          </Box>
                        </Box>
                        <Typography variant="body2">
                          {issue.description}
                        </Typography>
                      </Paper>
                    );
                  })}
                </Stack>
              </AccordionDetails>
            </Accordion>
          )}
        </CardContent>
      </Card>
    );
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
      {/* Header elegante */}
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
          Refinamiento de Historias de Usuario
        </Typography>
        <Typography
          variant="h6"
          color="text.secondary"
          sx={{ mb: 2 }}
        >
          Analiza, identifica problemas y mejora la calidad de historias de usuario existentes
        </Typography>
      </Box>
      
      {/* Card principal */}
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
            <Box
              sx={{
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                borderRadius: '50%',
                width: 56,
                height: 56,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mr: 3
              }}
            >
              <AssessmentIcon sx={{ fontSize: 28, color: 'primary.main' }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Configuración del Análisis
            </Typography>
          </Box>
          
          <Grid container spacing={3}>
            {/* Carga de documentos */}
            <Grid item xs={12}>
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
                  cursor: 'pointer',
                  '&:hover': {
                    borderColor: theme.palette.primary.main,
                    transform: 'translateY(-2px)',
                    boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.15)}`
                  }
                }}
                onClick={() => fileInputRef.current.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                  multiple
                  accept=".pdf,.md,.markdown,.txt,.doc,.docx,.json"
                />
                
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
                  <InsertDriveFileIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                </Box>
                
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                  Documentos con Historias de Usuario
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 600, mx: 'auto' }}>
                  Sube documentos que contengan historias de usuario existentes para analizar y refinar
                </Typography>
                
                <Button
                  variant="contained"
                  startIcon={<UploadIcon />}
                  size="large"
                  disabled={isProcessing}
                  sx={{ borderRadius: 2 }}
                >
                  Seleccionar Documentos
                </Button>
                
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Formatos: PDF, Markdown (.md), TXT, Word (.doc/.docx), JSON
                </Typography>
              </Card>
              
              {files.length > 0 && (
                <Card
                  variant="outlined"
                  sx={{ 
                    mt: 3,
                    borderRadius: 2,
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                    background: isDarkMode
                      ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.success.main, 0.05)} 100%)`
                      : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.success.main, 0.02)} 100%)`
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <CheckCircleIcon sx={{ mr: 1, color: 'success.main' }} />
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                          Documentos para Analizar
                        </Typography>
                        <Chip 
                          label={`${files.length} archivo${files.length !== 1 ? 's' : ''}`}
                          size="small"
                          color="success"
                          variant="outlined"
                          sx={{ ml: 2 }}
                        />
                      </Box>
                      <Button
                        variant="outlined"
                        startIcon={<DeleteOutlineIcon />}
                        onClick={() => setFiles([])}
                        size="small"
                        disabled={isProcessing}
                        color="error"
                      >
                        Limpiar
                      </Button>
                    </Box>
                    
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {files.map((file, index) => (
                        <Chip
                          key={index}
                          label={file.name}
                          onDelete={() => removeFile(index)}
                          color="success"
                          variant="outlined"
                          sx={{ maxWidth: 250 }}
                        />
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              )}
            </Grid>
            
            {/* Modo de análisis */}
            <Grid item xs={12}>
              <Card
                sx={{
                  borderRadius: 2,
                  background: isDarkMode
                    ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.secondary.main, 0.1)} 100%)`
                    : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.secondary.main, 0.02)} 100%)`,
                  border: `1px solid ${alpha(theme.palette.secondary.main, 0.2)}`
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <Box
                      sx={{
                        bgcolor: alpha(analysisModes[analysisMode].color, 0.1),
                        borderRadius: '50%',
                        width: 48,
                        height: 48,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mr: 2
                      }}
                    >
                      <PsychologyIcon sx={{ fontSize: 24, color: analysisModes[analysisMode].color }} />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Profundidad del Análisis
                    </Typography>
                  </Box>
                  
                  <FormControl fullWidth sx={{ mb: 3 }}>
                    <InputLabel>Seleccionar Modo de Análisis</InputLabel>
                    <Select
                      value={analysisMode}
                      onChange={(e) => setAnalysisMode(e.target.value)}
                      label="Seleccionar Modo de Análisis"
                      disabled={isProcessing}
                    >
                      {Object.entries(analysisModes).map(([value, config]) => (
                        <MenuItem key={value} value={parseInt(value)}>
                          <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                            <Box
                              sx={{
                                width: 12,
                                height: 12,
                                borderRadius: '50%',
                                backgroundColor: config.color,
                                mr: 2
                              }}
                            />
                            <Box sx={{ flexGrow: 1 }}>
                              <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                                {config.name}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {config.description}
                              </Typography>
                            </Box>
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  
                  <Card
                    sx={{ 
                      p: 3, 
                      backgroundColor: alpha(analysisModes[analysisMode].color, 0.05),
                      borderRadius: 2,
                      borderLeft: `4px solid ${analysisModes[analysisMode].color}`
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <StarIcon sx={{ color: analysisModes[analysisMode].color, mr: 1 }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                        Análisis {analysisModes[analysisMode].name}
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                      {analysisModes[analysisMode].description}
                    </Typography>
                  </Card>
                </CardContent>
              </Card>
            </Grid>
            
            {/* Información adicional */}
            <Grid item xs={12}>
              <Card
                sx={{
                  borderRadius: 2,
                  background: isDarkMode
                    ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.info.main, 0.1)} 100%)`
                    : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.info.main, 0.02)} 100%)`,
                  border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <Box
                      sx={{
                        bgcolor: alpha(theme.palette.info.main, 0.1),
                        borderRadius: '50%',
                        width: 48,
                        height: 48,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mr: 2
                      }}
                    >
                      <AccountTreeIcon sx={{ fontSize: 24, color: 'info.main' }} />
                    </Box>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Contexto Adicional
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Información complementaria para el análisis
                      </Typography>
                    </Box>
                  </Box>
                  
                  <TextField
                    fullWidth
                    multiline
                    rows={6}
                    variant="outlined"
                    placeholder="Ejemplo:
• Equipo de desarrollo: 5 personas (2 frontend, 2 backend, 1 QA)
• Metodología: Scrum con sprints de 2 semanas
• Stack técnico: React, Node.js, PostgreSQL
• Restricciones de tiempo: Entrega en 3 meses
• Usuarios objetivo: Empresas medianas (50-200 empleados)
• Integraciónes requeridas: CRM existente, sistema de facturación..."
                    value={additionalText}
                    onChange={(e) => setAdditionalText(e.target.value)}
                    disabled={isProcessing}
                    sx={{
                      '& .MuiInputBase-input': {
                        fontFamily: 'monospace',
                        fontSize: '0.875rem'
                      },
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: isDarkMode 
                          ? alpha(theme.palette.background.paper, 0.5) 
                          : alpha(theme.palette.background.paper, 0.8),
                      }
                    }}
                  />
                  
                  {additionalText.trim() && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Caracteres: {additionalText.length}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Palabras: {additionalText.trim().split(/\s+/).length}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
            
            {/* Botón analizar */}
            <Grid item xs={12}>
              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={analyzeUserStories}
                disabled={isProcessing || (files.length === 0 && !additionalText.trim())}
                startIcon={
                  isProcessing ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : (
                    <AssessmentIcon />
                  )
                }
                sx={{
                  py: 2,
                  borderRadius: 2,
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  background: isProcessing 
                    ? theme.palette.action.disabled
                    : `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  transition: 'all 0.3s ease-in-out',
                  '&:hover': {
                    transform: isProcessing ? 'none' : 'translateY(-2px)',
                    boxShadow: isProcessing ? 'none' : `0 6px 20px ${alpha(theme.palette.primary.main, 0.4)}`
                  }
                }}
              >
                {isProcessing 
                  ? `Analizando Historias de Usuario...` 
                  : `Analizar Historias de Usuario (${files.length} archivo${files.length !== 1 ? 's' : ''})`
                }
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Estado de procesamiento */}
      {isProcessing && (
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
              Analizando Historias de Usuario
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
              Identificando problemas y generando recomendaciones de mejora
            </Typography>
            
            <Stack direction="row" spacing={1.5} justifyContent="center" flexWrap="wrap">
              <Chip 
                icon={<FindInPageIcon />} 
                label="Detección de Problemas" 
                color="primary"
                variant="outlined"
              />
              <Chip 
                icon={<PsychologyIcon />} 
                label={analysisModes[analysisMode].name}
                sx={{ color: analysisModes[analysisMode].color }}
                variant="outlined"
              />
              <Chip 
                icon={<LightbulbIcon />} 
                label="Generando Recomendaciones" 
                color="secondary"
                variant="outlined"
              />
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* Resultados del análisis */}
      {!isProcessing && analysisResult && (
        <Card
          sx={{
            borderRadius: 2,
            background: isDarkMode
              ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.success.main, 0.1)} 100%)`
              : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.success.main, 0.02)} 100%)`,
            border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Box
                  sx={{
                    bgcolor: alpha(theme.palette.success.main, 0.1),
                    borderRadius: 2,
                    p: 2,
                    mr: 3
                  }}
                >
                  <CheckCircleIcon sx={{ fontSize: 32, color: 'success.main' }} />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                    Análisis Completado
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Problemas identificados y recomendaciones generadas
                  </Typography>
                </Box>
              </Box>
              
              <Box display="flex" gap={1}>
                <Button
                  variant="outlined"
                  startIcon={<ContentCopyIcon />}
                  onClick={copyToClipboard}
                  size="small"
                  sx={{ borderRadius: 2 }}
                >
                  Copiar
                </Button>
                <ButtonGroup variant="outlined" size="small">
                  <Button
                    startIcon={<DownloadIcon />}
                    onClick={downloadAnalysisJson}
                    sx={{ borderRadius: '8px 0 0 8px' }}
                  >
                    JSON
                  </Button>
                  <Button
                    startIcon={<DescriptionIcon />}
                    onClick={downloadReportMarkdown}
                    sx={{ borderRadius: '0 8px 8px 0' }}
                  >
                    Reporte
                  </Button>
                </ButtonGroup>
              </Box>
            </Box>

            {/* Métricas del análisis */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={6} sm={3}>
                <Card sx={{ textAlign: 'center', p: 2 }}>
                  <Typography variant="h4" color="primary.main" sx={{ fontWeight: 'bold' }}>
                    {analysisResult.filesAnalyzed || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Archivos
                  </Typography>
                </Card>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Card sx={{ textAlign: 'center', p: 2 }}>
                  <Typography variant="h4" color="secondary.main" sx={{ fontWeight: 'bold' }}>
                    {analysisResult.totalUserStories || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Historias
                  </Typography>
                </Card>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Card sx={{ textAlign: 'center', p: 2 }}>
                  <Typography variant="h4" color="warning.main" sx={{ fontWeight: 'bold' }}>
                    {analysisResult.summary?.totalIssuesFound || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Problemas
                  </Typography>
                </Card>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Card sx={{ textAlign: 'center', p: 2 }}>
                  <Typography variant="h4" color="success.main" sx={{ fontWeight: 'bold' }}>
                    {analysisResult.totalRecommendations || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Recomendaciones
                  </Typography>
                </Card>
              </Grid>
            </Grid>

            {/* Resumen ejecutivo */}
            {analysisResult.summary && (
              <Card sx={{ mb: 3, p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, display: 'flex', alignItems: 'center' }}>
                  <AssessmentIcon sx={{ mr: 1 }} />
                  Resumen Ejecutivo
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Calidad General
                    </Typography>
                    <Chip 
                      label={analysisResult.summary.overallQuality || 'No evaluada'}
                      color={
                        analysisResult.summary.overallQuality === 'excellent' ? 'success' :
                        analysisResult.summary.overallQuality === 'good' ? 'primary' :
                        analysisResult.summary.overallQuality === 'fair' ? 'warning' : 'error'
                      }
                      sx={{ mb: 1 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Problemas Críticos
                    </Typography>
                    <Typography variant="h6" color={analysisResult.summary.criticalIssues > 0 ? 'error.main' : 'success.main'}>
                      {analysisResult.summary.criticalIssues || 0}
                    </Typography>
                  </Grid>
                  {analysisResult.summary.improvementAreas && analysisResult.summary.improvementAreas.length > 0 && (
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Principales Áreas de Mejora
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {analysisResult.summary.improvementAreas.map((area, index) => (
                          <Chip key={index} label={area} variant="outlined" size="small" />
                        ))}
                      </Box>
                    </Grid>
                  )}
                </Grid>
              </Card>
            )}

            <Divider sx={{ mb: 3 }} />
            
            {/* Tabs para diferentes vistas */}
            <Tabs value={viewMode} onChange={handleViewModeChange} sx={{ mb: 3 }}>
              <Tab 
                icon={<VisibilityIcon />} 
                label="Vista de Análisis" 
                iconPosition="start"
                sx={{ borderRadius: '8px 8px 0 0' }}
              />
              <Tab 
                icon={<CodeIcon />} 
                label="JSON Completo" 
                iconPosition="start"
                sx={{ borderRadius: '8px 8px 0 0' }}
              />
            </Tabs>
            
            {viewMode === 0 ? (
              // Vista de análisis estructurada
              <Box>
                {/* Historias de Usuario */}
                {analysisResult.userStories && analysisResult.userStories.length > 0 && (
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 3, display: 'flex', alignItems: 'center' }}>
                      <AutoStoriesIcon sx={{ mr: 1 }} />
                      Historias de Usuario Analizadas ({analysisResult.userStories.length})
                    </Typography>
                    
                    {analysisResult.userStories.map((story, index) => renderUserStoryCard(story, index))}
                  </Box>
                )}

                {/* Recomendaciones */}
                {analysisResult.recommendations && analysisResult.recommendations.length > 0 && (
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 3, display: 'flex', alignItems: 'center' }}>
                      <LightbulbIcon sx={{ mr: 1 }} />
                      Recomendaciones ({analysisResult.recommendations.length})
                    </Typography>
                    
                    <Grid container spacing={2}>
                      {analysisResult.recommendations.map((rec, index) => {
                        const IconComponent = categoryIcons[rec.category]?.icon || LightbulbIcon;
                        const iconColor = categoryIcons[rec.category]?.color || '#4caf50';
                        
                        return (
                          <Grid item xs={12} md={6} key={index}>
                            <Card
                              sx={{
                                h: '100%',
                                border: `1px solid ${severityColors[rec.priority] || '#ccc'}`,
                                borderLeft: `4px solid ${severityColors[rec.priority] || '#ccc'}`
                              }}
                            >
                              <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                                  <IconComponent sx={{ mr: 1, color: iconColor, mt: 0.5 }} />
                                  <Box sx={{ flex: 1 }}>
                                    <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                                      {rec.title}
                                    </Typography>
                                    <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                                      <Chip 
                                        label={rec.priority} 
                                        size="small" 
                                        sx={{ 
                                          bgcolor: alpha(severityColors[rec.priority] || '#ccc', 0.1),
                                          color: severityColors[rec.priority] || '#666'
                                        }}
                                      />
                                      <Chip 
                                        label={rec.category} 
                                        size="small" 
                                        variant="outlined"
                                      />
                                    </Stack>
                                  </Box>
                                </Box>
                                
                                <Typography variant="body2" sx={{ mb: 2 }}>
                                  {rec.description}
                                </Typography>
                                
                                {rec.impact && (
                                  <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                    <strong>Impacto:</strong> {rec.impact}
                                  </Typography>
                                )}
                                
                                {rec.tags && rec.tags.length > 0 && (
                                  <Box sx={{ mt: 2 }}>
                                    {rec.tags.map((tag, tagIndex) => (
                                      <Chip key={tagIndex} label={tag} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                                    ))}
                                  </Box>
                                )}
                              </CardContent>
                            </Card>
                          </Grid>
                        );
                      })}
                    </Grid>
                  </Box>
                )}

                {/* Información faltante */}
                {analysisResult.missingInformation && analysisResult.missingInformation.length > 0 && (
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 3, display: 'flex', alignItems: 'center' }}>
                      <FindInPageIcon sx={{ mr: 1 }} />
                      Información Faltante ({analysisResult.missingInformation.length})
                    </Typography>
                    
                    {analysisResult.missingInformation.map((missing, index) => (
                      <Card key={index} sx={{ mb: 2, border: `1px solid ${theme.palette.warning.main}`, borderLeft: `4px solid ${theme.palette.warning.main}` }}>
                        <CardContent>
                          <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                            {missing.story} - {missing.type}
                          </Typography>
                          <Typography variant="body2" sx={{ mb: 1 }}>
                            {missing.description}
                          </Typography>
                          {missing.suggestion && (
                            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                              <strong>Sugerencia:</strong> {missing.suggestion}
                            </Typography>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </Box>
                )}

                {/* Archivos generados */}
                {analysisResult.generatedFiles && analysisResult.generatedFiles.length > 0 && (
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 3, display: 'flex', alignItems: 'center' }}>
                      <BuildIcon sx={{ mr: 1 }} />
                      Archivos de Soporte Generados ({analysisResult.generatedFiles.length})
                    </Typography>
                    
                    {analysisResult.generatedFiles.map((file, index) => (
                      <Accordion key={index} sx={{ mb: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                          <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                            <InsertDriveFileIcon sx={{ mr: 1 }} />
                            <Box>
                              <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                                {file.name}
                              </Typography>
                              {file.description && (
                                <Typography variant="body2" color="text.secondary">
                                  {file.description}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        </AccordionSummary>
                        <AccordionDetails>
                          <Card variant="outlined" sx={{ bgcolor: alpha(theme.palette.background.default, 0.5) }}>
                            <CardContent>
                              <TextField
                                fullWidth
                                multiline
                                value={file.content}
                                variant="outlined"
                                InputProps={{
                                  readOnly: true,
                                  style: { 
                                    fontFamily: 'monospace', 
                                    fontSize: '0.875rem',
                                    whiteSpace: 'pre-wrap'
                                  }
                                }}
                                minRows={10}
                                maxRows={20}
                              />
                            </CardContent>
                          </Card>
                        </AccordionDetails>
                      </Accordion>
                    ))}
                  </Box>
                )}
              </Box>
            ) : (
              // Vista de JSON completo
              <Card variant="outlined" sx={{ borderRadius: 2 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={25}
                  value={JSON.stringify(analysisResult, null, 2)}
                  variant="outlined"
                  InputProps={{
                    readOnly: true,
                    style: { 
                      fontFamily: 'monospace', 
                      fontSize: '0.875rem',
                      whiteSpace: 'pre-wrap'
                    }
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: isDarkMode 
                        ? theme.palette.background.default
                        : '#f5f5f5',
                    }
                  }}
                />
              </Card>
            )}
          </CardContent>
        </Card>
      )}
      
      {/* Notificaciones */}
      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseNotification} 
          severity={notification.severity}
          sx={{ borderRadius: 2 }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default RefinamientoHistoriasUsuario;