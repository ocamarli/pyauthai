import React, { useState, useRef } from 'react';
import {
  Box, Button, Typography, Paper, CircularProgress,
  TextField, Snackbar, Alert, Grid, Tabs, Tab, ButtonGroup,
  FormControl, InputLabel, Select, MenuItem, Chip, Card,
  CardContent, useTheme, alpha, Stack, Divider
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
  Star as StarIcon
} from '@mui/icons-material';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const GeneraHistoriasUsuario = () => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  
  const [files, setFiles] = useState([]);
  const [additionalText, setAdditionalText] = useState('');
  const [creativityMode, setCreativityMode] = useState(2); // Balanceado por defecto
  const [isProcessing, setIsProcessing] = useState(false);
  const [response, setResponse] = useState('');
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'info'
  });
  const [viewMode, setViewMode] = useState(0); // 0: rendered, 1: raw
  
  const fileInputRef = useRef(null);
  
  // Configuración de modos de creatividad
  const creativityModes = {
    1: {
      name: 'Conservador',
      description: 'Solo historias basadas en el contenido proporcionado',
      color: '#1976d2'
    },
    2: {
      name: 'Balanceado',
      description: 'Contenido principal + historias complementarias comunes',
      color: '#ed6c02'
    },
    3: {
      name: 'Creativo',
      description: 'Funcionalidades completas + casos de uso avanzados',
      color: '#2e7d32'
    }
  };
  
  // Manejo de archivos
  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files);
    const validFiles = selectedFiles.filter(file => {
      const extension = file.name.toLowerCase().split('.').pop();
      return ['pdf', 'md', 'markdown', 'txt', 'doc', 'docx'].includes(extension);
    });
    
    if (validFiles.length !== selectedFiles.length) {
      showNotification('Solo archivos PDF, Markdown, TXT, DOC y DOCX', 'warning');
    }
    
    setFiles(validFiles);
  };
  
  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    
    const droppedFiles = Array.from(event.dataTransfer.files);
    const validFiles = droppedFiles.filter(file => {
      const extension = file.name.toLowerCase().split('.').pop();
      return ['pdf', 'md', 'markdown', 'txt', 'doc', 'docx'].includes(extension);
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
  
  // Generar historias de usuario
  const generateUserStories = async () => {
    // Validar que haya al menos archivos o texto
    if (files.length === 0 && !additionalText.trim()) {
      showNotification('Selecciona archivos o ingresa información adicional', 'warning');
      return;
    }
    
    setIsProcessing(true);
    setResponse('');
    
    try {
      const formData = new FormData();
      
      // Agregar archivos si existen
      files.forEach(file => {
        formData.append('files', file);
      });
      
      // Agregar parámetros
      formData.append('additional_text', additionalText.trim());
      formData.append('creativity_mode', creativityMode.toString());
      
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
      const apiResponse = await fetch(`${API_BASE_URL}/api/generar-historias-usuario`, {
        method: 'POST',
        body: formData,
      });
      
      if (!apiResponse.ok) {
        const errorData = await apiResponse.json();
        throw new Error(errorData.error || 'Error en el servidor');
      }
      
      const result = await apiResponse.json();
      setResponse(result.respuesta);
      showNotification('¡Historias de usuario generadas exitosamente!', 'success');
      
    } catch (error) {
      console.error('Error:', error);
      showNotification(`Error: ${error.message}`, 'error');
    } finally {
      setIsProcessing(false);
    }
  };
  
  // Descargar respuesta como archivo Markdown
  const downloadMarkdown = () => {
    if (!response) {
      showNotification('No hay contenido para descargar', 'warning');
      return;
    }
    
    const blob = new Blob([response], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Historias_Usuario_${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('Archivo Markdown descargado', 'success');
  };

  // Función para convertir markdown a HTML con mejor manejo de tablas
  const markdownToHtml = (markdownText) => {
    let htmlContent = markdownText;
    
    // Procesar tablas de markdown
    const tableRegex = /\|(.+)\|\s*\n\|(\s*:?-+:?\s*\|)+\s*\n((\|.+\|\s*\n)*)/gm;
    htmlContent = htmlContent.replace(tableRegex, (match, header, separator, rows) => {
      const headerCells = header.split('|')
        .map(cell => cell.trim())
        .filter(cell => cell)
        .map(cell => `<th>${cell}</th>`)
        .join('');
      
      const rowsHtml = rows.trim().split('\n')
        .map(row => {
          const cells = row.split('|')
            .map(cell => cell.trim())
            .filter(cell => cell)
            .map(cell => `<td>${cell}</td>`)
            .join('');
          return `<tr>${cells}</tr>`;
        })
        .join('');
      
      return `<table border="1" style="border-collapse: collapse; width: 100%; margin: 10px 0;">
        <thead><tr>${headerCells}</tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>`;
    });
    
    // Conversiones markdown básicas
    htmlContent = htmlContent
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/\*\*\*(.*?)\*\*\*/gim, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/gim, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2">$1</a>')
      .replace(/`([^`]+)`/gim, '<code>$1</code>')
      .replace(/```[\s\S]*?```/gim, (match) => {
        const code = match.replace(/```/g, '').trim();
        return `<pre><code>${code}</code></pre>`;
      })
      .replace(/^\* (.+$)/gim, '<li>$1</li>')
      .replace(/^- (.+$)/gim, '<li>$1</li>')
      .replace(/^\d+\. (.+$)/gim, '<li>$1</li>')
      .replace(/^---$/gim, '<hr>')
      .replace(/\n\n/gim, '</p><p>')
      .replace(/\n/gim, '<br>');

    if (htmlContent.includes('<li>')) {
      htmlContent = htmlContent.replace(/(<li>.*?<\/li>)/gis, '<ul>$1</ul>');
      htmlContent = htmlContent.replace(/<\/ul><ul>/gim, '');
    }

    htmlContent = '<p>' + htmlContent + '</p>';
    return htmlContent;
  };

  // Descargar respuesta como archivo Word
  const downloadWord = () => {
    if (!response) {
      showNotification('No hay contenido para descargar', 'warning');
      return;
    }
    
    const htmlContent = markdownToHtml(response);

    const wordContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Historias de Usuario</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            margin: 40px; 
            line-height: 1.6; 
            color: #333;
          }
          h1 { 
            color: #2c3e50; 
            border-bottom: 2px solid #3498db; 
            padding-bottom: 10px;
            page-break-after: avoid;
          }
          h2 { 
            color: #34495e; 
            margin-top: 30px;
            page-break-after: avoid;
          }
          h3 { 
            color: #7f8c8d;
            page-break-after: avoid;
          }
          code { 
            background-color: #f8f9fa; 
            padding: 2px 4px; 
            border-radius: 3px; 
            font-family: 'Courier New', monospace; 
          }
          pre {
            background-color: #f8f9fa;
            padding: 15px;
            border-radius: 5px;
            overflow-x: auto;
            border-left: 4px solid #3498db;
          }
          ul, ol { 
            padding-left: 20px; 
          }
          li { 
            margin-bottom: 5px; 
          }
          p { 
            margin-bottom: 15px; 
            text-align: justify;
          }
          strong { 
            color: #2c3e50; 
          }
          table {
            border-collapse: collapse;
            width: 100%;
            margin: 20px 0;
            page-break-inside: avoid;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 12px;
            text-align: left;
            vertical-align: top;
          }
          th {
            background-color: #f2f2f2;
            font-weight: bold;
            color: #2c3e50;
          }
          tr:nth-child(even) {
            background-color: #f9f9f9;
          }
          hr {
            border: none;
            height: 2px;
            background-color: #3498db;
            margin: 30px 0;
          }
        </style>
      </head>
      <body>
        ${htmlContent}
      </body>
      </html>
    `;
    
    const blob = new Blob([wordContent], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Historias_Usuario_${new Date().toISOString().split('T')[0]}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('Archivo Word descargado', 'success');
  };

  // Copiar contenido al portapapeles
  const copyToClipboard = async () => {
    if (!response) {
      showNotification('No hay contenido para copiar', 'warning');
      return;
    }

    try {
      await navigator.clipboard.writeText(response);
      showNotification('Contenido copiado al portapapeles', 'success');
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
          Generador de Historias de Usuario
        </Typography>
        <Typography
          variant="h6"
          color="text.secondary"
          sx={{ mb: 2 }}
        >
          Transforma documentos en historias de usuario estructuradas y profesionales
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
              <AutoStoriesIcon sx={{ fontSize: 28, color: 'primary.main' }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Configuración del Generador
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
                  accept=".pdf,.md,.markdown,.txt,.doc,.docx"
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
                  Documentos de Análisis
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 600, mx: 'auto' }}>
                  Arrastra documentos DEF, requerimientos o análisis de negocio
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
                  Formatos: PDF, Markdown (.md), TXT, Word (.doc/.docx)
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
                          Documentos Seleccionados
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
            
            {/* Modo de creatividad */}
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
                        bgcolor: alpha(creativityModes[creativityMode].color, 0.1),
                        borderRadius: '50%',
                        width: 48,
                        height: 48,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mr: 2
                      }}
                    >
                      <PsychologyIcon sx={{ fontSize: 24, color: creativityModes[creativityMode].color }} />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Nivel de Creatividad
                    </Typography>
                  </Box>
                  
                  <FormControl fullWidth sx={{ mb: 3 }}>
                    <InputLabel>Seleccionar Modo</InputLabel>
                    <Select
                      value={creativityMode}
                      onChange={(e) => setCreativityMode(e.target.value)}
                      label="Seleccionar Modo"
                      disabled={isProcessing}
                    >
                      {Object.entries(creativityModes).map(([value, config]) => (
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
                      backgroundColor: alpha(creativityModes[creativityMode].color, 0.05),
                      borderRadius: 2,
                      borderLeft: `4px solid ${creativityModes[creativityMode].color}`
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <StarIcon sx={{ color: creativityModes[creativityMode].color, mr: 1 }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                        Modo {creativityModes[creativityMode].name}
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                      {creativityModes[creativityMode].description}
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
                        Información Adicional
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Contexto opcional para mejorar las historias
                      </Typography>
                    </Box>
                  </Box>
                  
                  <TextField
                    fullWidth
                    multiline
                    rows={6}
                    variant="outlined"
                    placeholder="Ejemplo:
• Roles principales: Administrador, Cliente, Gerente
• El sistema debe ser responsive para móviles
• Integración requerida con sistema de pagos
• Reportes en tiempo real necesarios
• Soporte para máximo 50 usuarios concurrentes
• Cumplimiento de normativas GDPR..."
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
            
            {/* Botón generar */}
            <Grid item xs={12}>
              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={generateUserStories}
                disabled={isProcessing || (files.length === 0 && !additionalText.trim())}
                startIcon={
                  isProcessing ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : (
                    <TimelineIcon />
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
                  ? `Generando Historias de Usuario...` 
                  : `Generar Historias de Usuario (${files.length} archivo${files.length !== 1 ? 's' : ''})`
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
              Generando Historias de Usuario
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
              Analizando documentos y creando historias estructuradas
            </Typography>
            
            <Stack direction="row" spacing={1.5} justifyContent="center" flexWrap="wrap">
              <Chip 
                icon={<AutoStoriesIcon />} 
                label="Análisis de Contexto" 
                color="primary"
                variant="outlined"
              />
              <Chip 
                icon={<PsychologyIcon />} 
                label={creativityModes[creativityMode].name}
                sx={{ color: creativityModes[creativityMode].color }}
                variant="outlined"
              />
              <Chip 
                icon={<TimelineIcon />} 
                label="Generación en Progreso" 
                color="secondary"
                variant="outlined"
              />
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* Resultados */}
      {!isProcessing && response && (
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
                    Historias de Usuario Generadas
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Historias estructuradas y criterios de aceptación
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
                    onClick={downloadMarkdown}
                    sx={{ borderRadius: '8px 0 0 8px' }}
                  >
                    MD
                  </Button>
                  <Button
                    startIcon={<DescriptionIcon />}
                    onClick={downloadWord}
                    sx={{ borderRadius: '0 8px 8px 0' }}
                  >
                    Word
                  </Button>
                </ButtonGroup>
              </Box>
            </Box>

            <Stack direction="row" spacing={1.5} sx={{ mb: 3 }} flexWrap="wrap">
              <Chip 
                icon={<AutoStoriesIcon />} 
                label="Historias de Usuario" 
                color="success"
                variant="outlined"
              />
              <Chip 
                icon={<AccountTreeIcon />} 
                label="Épicas Organizadas" 
                color="primary"
                variant="outlined"
              />
              <Chip 
                icon={<CheckCircleIcon />} 
                label="Criterios de Aceptación" 
                color="secondary"
                variant="outlined"
              />
              <Chip 
                icon={<PsychologyIcon />} 
                label={creativityModes[creativityMode].name}
                sx={{ 
                  color: creativityModes[creativityMode].color,
                  borderColor: creativityModes[creativityMode].color 
                }}
                variant="outlined"
              />
            </Stack>

            <Divider sx={{ mb: 3 }} />
            
            {/* Tabs para cambiar entre vista renderizada y código */}
            <Tabs value={viewMode} onChange={handleViewModeChange} sx={{ mb: 3 }}>
              <Tab 
                icon={<VisibilityIcon />} 
                label="Vista Renderizada" 
                iconPosition="start"
                sx={{ borderRadius: '8px 8px 0 0' }}
              />
              <Tab 
                icon={<CodeIcon />} 
                label="Código Markdown" 
                iconPosition="start"
                sx={{ borderRadius: '8px 8px 0 0' }}
              />
            </Tabs>
            
            {viewMode === 0 ? (
              // Vista renderizada
              <Card
                variant="outlined"
                sx={{
                  maxHeight: '600px',
                  overflow: 'auto',
                  borderRadius: 2,
                  background: isDarkMode
                    ? theme.palette.background.default
                    : '#fafafa',
                  border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                  '& h1, & h2, & h3, & h4, & h5, & h6': {
                    color: 'primary.main',
                    marginTop: 2,
                    marginBottom: 1,
                    fontWeight: 600
                  },
                  '& p': {
                    marginBottom: 1,
                    lineHeight: 1.6
                  },
                  '& ul, & ol': {
                    paddingLeft: 2
                  },
                  '& li': {
                    marginBottom: 0.5
                  },
                  '& code': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.1),
                    padding: '2px 6px',
                    borderRadius: 1,
                    fontSize: '0.875rem',
                    fontFamily: 'monospace'
                  },
                  '& pre': {
                    backgroundColor: alpha(theme.palette.background.paper, 0.5),
                    padding: 2,
                    borderRadius: 1,
                    overflow: 'auto',
                    border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                    '& code': {
                      backgroundColor: 'transparent',
                      padding: 0
                    }
                  },
                  '& table': {
                    width: '100%',
                    borderCollapse: 'collapse',
                    marginTop: 2,
                    marginBottom: 2,
                    backgroundColor: theme.palette.background.paper,
                    boxShadow: `0 1px 3px ${alpha(theme.palette.common.black, 0.1)}`,
                    borderRadius: 1
                  },
                  '& th, & td': {
                    border: `1px solid ${theme.palette.divider}`,
                    padding: '12px',
                    textAlign: 'left',
                    verticalAlign: 'top'
                  },
                  '& th': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.1),
                    fontWeight: 'bold',
                    color: 'primary.main'
                  },
                  '& tbody tr:nth-of-type(even)': {
                    backgroundColor: alpha(theme.palette.action.hover, 0.5)
                  },
                  '& tbody tr:hover': {
                    backgroundColor: alpha(theme.palette.action.hover, 0.8)
                  }
                }}
              >
                <Box sx={{ p: 3 }}>
                  <Markdown remarkPlugins={[remarkGfm]}>
                    {response}
                  </Markdown>
                </Box>
              </Card>
            ) : (
              // Vista de código markdown
              <Card variant="outlined" sx={{ borderRadius: 2 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={20}
                  value={response}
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

export default GeneraHistoriasUsuario;