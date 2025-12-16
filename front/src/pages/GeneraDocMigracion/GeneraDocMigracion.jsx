import React, { useState, useRef, useEffect } from 'react';
import {
  Box, Button, Typography, Paper, CircularProgress,
  TextField, Snackbar, Alert, Grid, Tabs, Tab, ButtonGroup,
  LinearProgress, Chip, Stack
} from '@mui/material';
import { 
  Upload as UploadIcon, 
  Download as DownloadIcon,
  Visibility as VisibilityIcon,
  Code as CodeIcon,
  ContentCopy as ContentCopyIcon,
  Description as DescriptionIcon,
  Transform as TransformIcon,
  Architecture as ArchitectureIcon,
  CloudSync as CloudSyncIcon
} from '@mui/icons-material';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import io from 'socket.io-client';
import AnalysisProgress from '../shared/AnalysisProgress';
import ContentViewer from '../shared/ContentViewer';
// Componente para mostrar resumen de migración completada
const MigrationCompletedSummary = ({ summary, timestamp }) => {
  return (
    <Paper sx={{ mb: 3, p: 2, bgcolor: 'success.light', color: 'success.contrastText' }}>
      <Grid container spacing={2} alignItems="center">
        <Grid item>
          <CloudSyncIcon sx={{ fontSize: 40 }} />
        </Grid>
        <Grid item xs>
          <Typography variant="h6" gutterBottom>
            Documento de migración generado exitosamente
          </Typography>
          <Typography variant="body2">
            Arquitectura adaptada según tecnologías identificadas en el contexto
          </Typography>
          <Typography variant="body2">
            Documento generado el: {new Date().toLocaleString()}
          </Typography>
          {summary?.document_type && (
            <Typography variant="body2" color="success.main">
              ✓ Tipo: {summary.document_type.replace('_', ' ')}
            </Typography>
          )}
          {summary?.generation_method && (
            <Typography variant="body2" color="success.main">
              ✓ Método: {summary.generation_method.replace('_', ' ')}
            </Typography>
          )}
          {summary?.sections && (
            <Typography variant="body2" color="success.main">
              ✓ Secciones: {summary.sections.length} especializadas
            </Typography>
          )}
        </Grid>
        <Grid item>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="success.contrastText">
                {summary?.archivos_procesados || 0}
              </Typography>
              <Typography variant="caption">
                Archivos procesados
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="success.contrastText">
                {summary?.chunks_generados || 6}
              </Typography>
              <Typography variant="caption">
                Secciones especializadas
              </Typography>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Paper>
  );
};

const GeneradorDocMigracion = () => {
  // Estados básicos (funciones de descarga eliminadas - ContentViewer las maneja)
  const [files, setFiles] = useState([]);
  const [additionalText, setAdditionalText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [response, setResponse] = useState('');
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'info'
  });
  const [viewMode, setViewMode] = useState(0); // Para ContentViewer
  
  // Estados para progreso WebSocket (siguiendo tu línea exitosa)
  const [socket, setSocket] = useState(null);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  
  // Estados de progreso simplificados (copiando tu implementación)
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [progressTitle, setProgressTitle] = useState('');
  const [progressSubtitle, setProgressSubtitle] = useState('');
  
  // Estado para modo de creatividad
  const [creativityMode, setCreativityMode] = useState(1);
  
  // Estado para resumen de resultados
  const [migrationSummary, setMigrationSummary] = useState(null);
  
  const fileInputRef = useRef(null);
  const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
  
  // WebSocket para progreso en tiempo real (COPIANDO TU IMPLEMENTACIÓN EXITOSA)
  useEffect(() => {
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
    console.log('🔌 Conectando WebSocket MIGRACIÓN a:', API_BASE_URL);
    const newSocket = io(API_BASE_URL, {
      transports: ['websocket', 'polling'], // Asegurar transporte
      timeout: 20000,
      forceNew: true
    });
    
    // LOGS DE CONEXIÓN DETALLADOS (copiando tu debugging)
    newSocket.on('connect', () => {
      console.log('🟢 WebSocket MIGRACIÓN CONECTADO exitosamente a:', API_BASE_URL);
      console.log('🆔 Socket ID:', newSocket.id);
      setIsSocketConnected(true);
    });

    newSocket.on('disconnect', (reason) => {
      console.log('🔴 WebSocket MIGRACIÓN DESCONECTADO. Razón:', reason);
      setIsSocketConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('❌ ERROR de conexión WebSocket MIGRACIÓN:', error);
      setIsSocketConnected(false);
    });

    newSocket.on('error', (error) => {
      console.error('❌ ERROR general WebSocket MIGRACIÓN:', error);
      setIsSocketConnected(false);
    });

    // ESCUCHAR TODOS LOS EVENTOS POSIBLES (copiando tu debugging extremo)
    newSocket.onAny((eventName, ...args) => {
      console.log('🎯 EVENTO WebSocket MIGRACIÓN recibido:', eventName, 'Datos:', args);
    });

    // Evento específico progress_update (copiando tu implementación)
    newSocket.on('progress_update', (data) => {
      console.log('📊 ===== EVENTO PROGRESS_UPDATE MIGRACIÓN RECIBIDO =====');
      console.log('📊 Datos completos:', JSON.stringify(data, null, 2));
      console.log('📊 Tipo de datos:', typeof data);
      console.log('📊 ================================================');
      
      if (data && typeof data === 'object') {
        console.log('✅ Estructura válida detectada en MIGRACIÓN');
        console.log('📈 progress:', data.progress, '(tipo:', typeof data.progress, ')');
        console.log('📋 title:', data.title, '(tipo:', typeof data.title, ')');
        console.log('📝 subtitle:', data.subtitle, '(tipo:', typeof data.subtitle, ')');
        console.log('🔑 session_id:', data.session_id);
        
        // Actualizar progreso solo si coincide con nuestra sesión
        if (data.session_id === sessionId || !sessionId) {
          // Actualizar progreso
          if (typeof data.progress === 'number') {
            const newProgress = Math.min(100, Math.max(0, data.progress));
            setProgressPercent(newProgress);
            console.log('✅ PROGRESO MIGRACIÓN ACTUALIZADO:', newProgress, '%');
          }
          
          // Actualizar título
          if (data.title && typeof data.title === 'string') {
            setProgressTitle(data.title);
            console.log('✅ TÍTULO MIGRACIÓN ACTUALIZADO:', data.title);
          }
          
          // Actualizar subtítulo
          if (data.subtitle && typeof data.subtitle === 'string') {
            setProgressSubtitle(data.subtitle);
            console.log('✅ SUBTÍTULO MIGRACIÓN ACTUALIZADO:', data.subtitle);
          }
          
          // Completar al 100%
          if (data.progress >= 100) {
            console.log('🎉 MIGRACIÓN COMPLETADA AL 100%');
            setTimeout(() => {
              setIsAnalyzing(false);
              setProgressPercent(0);
              setProgressTitle('');
              setProgressSubtitle('');
              console.log('🔄 Estados MIGRACIÓN resetados después de completion');
            }, 3000);
          }
        } else {
          console.log('⚠️ Session ID no coincide, ignorando progreso:', data.session_id, 'vs', sessionId);
        }
      } else {
        console.warn('❌ Estructura de datos inválida en MIGRACIÓN:', data);
      }
    });

    setSocket(newSocket);
    
    return () => {
      console.log('🔌 Desconectando WebSocket MIGRACIÓN...');
      newSocket.disconnect();
    };
  }, [sessionId]); // Dependencia de sessionId añadida
  
  // Manejo de archivos
  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files);
    const validFiles = selectedFiles.filter(file => 
      file.type === 'application/pdf' || 
      file.name.toLowerCase().endsWith('.md') ||
      file.name.toLowerCase().endsWith('.markdown') ||
      file.name.toLowerCase().endsWith('.txt')
    );
    
    if (validFiles.length !== selectedFiles.length) {
      showNotification('Solo archivos PDF, Markdown y TXT', 'warning');
    }
    
    setFiles(validFiles);
  };
  
  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    
    const droppedFiles = Array.from(event.dataTransfer.files);
    const validFiles = droppedFiles.filter(file => 
      file.type === 'application/pdf' || 
      file.name.toLowerCase().endsWith('.md') ||
      file.name.toLowerCase().endsWith('.markdown') ||
      file.name.toLowerCase().endsWith('.txt')
    );
    
    setFiles(validFiles);
  };
  
  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };
  
  // Generar documento de migración CON WEBSOCKET (siguiendo tu patrón exitoso)
  const generateMigrationDoc = async () => {
    // Validar que haya al menos archivos o texto
    if (files.length === 0 && !additionalText.trim()) {
      showNotification('Selecciona archivos o ingresa información técnica adicional', 'warning');
      return;
    }
    
    // Generar session ID (siguiendo tu patrón exacto)
    const newSessionId = `migration-session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    console.log('🚀 ===== INICIANDO GENERACIÓN DE MIGRACIÓN =====');
    console.log('🆔 Session ID generado:', newSessionId);
    console.log('📁 Archivos:', files.length);
    console.log('📝 Texto adicional:', additionalText.length, 'caracteres');
    console.log('🎨 Modo creatividad:', creativityMode);
    console.log('🔌 WebSocket conectado:', isSocketConnected);
    console.log('=============================================');
    
    setSessionId(newSessionId);
    setIsProcessing(true);
    setIsAnalyzing(true);
    setResponse('');
    setMigrationSummary(null);
    
    // Estados iniciales de progreso (siguiendo tu línea)
    setProgressPercent(0);
    setProgressTitle('Iniciando análisis de migración tecnológica');
    setProgressSubtitle('Preparando archivos técnicos...');
    console.log('📊 Estados iniciales MIGRACIÓN configurados');
    
    try {
      const formData = new FormData();
      
      // Agregar archivos si existen
      files.forEach(file => {
        formData.append('files', file);
      });
      
      // Agregar parámetros (siguiendo tu estructura)
      formData.append('additional_text', additionalText.trim());
      formData.append('session_id', newSessionId); // CRÍTICO para WebSocket
      formData.append('creativity_mode', creativityMode.toString());
      
      console.log('📤 FormData MIGRACIÓN preparado con session_id:', newSessionId);
      console.log('🎨 Modo creatividad enviado:', creativityMode);
      
      // Progreso local mínimo
      setProgressPercent(5);
      setProgressSubtitle('Enviando al servidor...');
      console.log('📊 Progreso local MIGRACIÓN: 5% - Enviando al servidor');
      
      console.log('🌐 Enviando POST a:', `${API_BASE_URL}/api/generar-doc-migracion`);
      
      // A partir de aquí, SOLO WebSocket debe controlar el progreso
      console.log('⏳ Enviando solicitud HTTP MIGRACIÓN... El progreso debe venir vía WebSocket');
      
      const apiResponse = await fetch(`${API_BASE_URL}/api/generar-doc-migracion`, {
        method: 'POST',
        body: formData,
      });
      
      if (!apiResponse.ok) {
        const errorData = await apiResponse.json();
        throw new Error(errorData.error || 'Error en el servidor');
      }
      
      const result = await apiResponse.json();
      
      console.log('✅ ===== RESPUESTA HTTP MIGRACIÓN RECIBIDA =====');
      console.log('📋 Status:', apiResponse.status);
      console.log('📄 Data keys:', Object.keys(result));
      console.log('🆔 Session ID en respuesta:', result.session_id);
      console.log('🎨 Modo creatividad utilizado:', result.creativity_mode);
      console.log('🚀 Enfoque mejorado:', result.generation_approach);
      console.log('==============================================');
      
      // Guardar resultados finales
      setResponse(result.respuesta);
      setMigrationSummary(result.summary || {
        archivos_procesados: result.archivos_procesados,
        chunks_generados: result.metadata?.chunks_generados,
        document_type: result.summary?.document_type,
        generation_method: result.summary?.generation_method,
        sections: result.summary?.sections
      });
      
      showNotification('¡Documento de migración generado exitosamente!', 'success');
      
      console.log('💾 Datos de MIGRACIÓN guardados exitosamente');
      console.log('⏭️ Esperando completion automático vía WebSocket...');
      
    } catch (error) {
      console.error('❌ ===== ERROR EN MIGRACIÓN =====');
      console.error('❌ Error:', error.message);
      console.error('===============================');
      
      showNotification(`Error: ${error.message}`, 'error');
      
      // Resetear estados en caso de error
      setIsAnalyzing(false);
      setProgressPercent(0);
      setProgressTitle('');
      setProgressSubtitle('');
    } finally {
      setIsProcessing(false);
      console.log('🏁 generateMigrationDoc completado');
    }
  };
  
  // Descargar respuesta como archivo Markdown (simplificado ya que ContentViewer lo maneja)
  const downloadMarkdown = () => {
    if (!response) {
      showNotification('No hay contenido para descargar', 'warning');
      return;
    }
    
    const blob = new Blob([response], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Documento_Migracion_${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('Archivo Markdown descargado', 'success');
  };

  // Función mejorada para convertir markdown a HTML con mejor manejo de tablas
  const markdownToHtml = (markdownText) => {
    let htmlContent = markdownText;
    
    // Procesar tablas de markdown - patrón más robusto
    const tableRegex = /\|(.+)\|\s*\n\|(\s*:?-+:?\s*\|)+\s*\n((\|.+\|\s*\n)*)/gm;
    htmlContent = htmlContent.replace(tableRegex, (match, header, separator, rows) => {
      // Procesar headers
      const headerCells = header.split('|')
        .map(cell => cell.trim())
        .filter(cell => cell)
        .map(cell => `<th>${cell}</th>`)
        .join('');
      
      // Procesar filas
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
    
    // Resto de conversiones markdown
    htmlContent = htmlContent
      // Encabezados
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      // Texto en negrita y cursiva
      .replace(/\*\*\*(.*?)\*\*\*/gim, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/gim, '<em>$1</em>')
      // Enlaces
      .replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2">$1</a>')
      // Código inline
      .replace(/`([^`]+)`/gim, '<code>$1</code>')
      // Bloques de código
      .replace(/```[\s\S]*?```/gim, (match) => {
        const code = match.replace(/```/g, '').trim();
        return `<pre><code>${code}</code></pre>`;
      })
      // Listas no ordenadas
      .replace(/^\* (.+$)/gim, '<li>$1</li>')
      .replace(/^- (.+$)/gim, '<li>$1</li>')
      // Listas ordenadas
      .replace(/^\d+\. (.+$)/gim, '<li>$1</li>')
      // Líneas horizontales
      .replace(/^---$/gim, '<hr>')
      // Párrafos
      .replace(/\n\n/gim, '</p><p>')
      // Saltos de línea
      .replace(/\n/gim, '<br>');

    // Envolver listas en tags ul/ol
    if (htmlContent.includes('<li>')) {
      htmlContent = htmlContent.replace(/(<li>.*?<\/li>)/gis, '<ul>$1</ul>');
      htmlContent = htmlContent.replace(/<\/ul><ul>/gim, '');
    }

    // Envolver en párrafos
    htmlContent = '<p>' + htmlContent + '</p>';
    
    return htmlContent;
  };

  // Descargar respuesta como archivo Word mejorado
  const downloadWord = () => {
    if (!response) {
      showNotification('No hay contenido para descargar', 'warning');
      return;
    }
    
    const htmlContent = markdownToHtml(response);

    // Plantilla HTML para Word con estilos mejorados para tablas
    const wordContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Documento Técnico de Migración a Microservicios</title>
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
          a {
            color: #3498db;
            text-decoration: none;
          }
          a:hover {
            text-decoration: underline;
          }
          @media print {
            table {
              page-break-inside: auto;
            }
            tr {
              page-break-inside: avoid;
              page-break-after: auto;
            }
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
    link.download = `Documento_Migracion_${new Date().toISOString().split('T')[0]}.doc`;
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
  
  // Limpiar selección
  const clearSelection = () => {
    setFiles([]);
    setAdditionalText('');
    setResponse('');
    setMigrationSummary(null);
    setSessionId(null);
    setIsAnalyzing(false);
    setProgressPercent(0);
    setProgressTitle('');
    setProgressSubtitle('');
  };
  
  return (
    <Box sx={{ p: 3, maxWidth: 1200, margin: '0 auto' }}>
      {/* Cabecera mejorada */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <ArchitectureIcon sx={{ mr: 2, color: 'primary.main', fontSize: 40 }} />
        <Box>
          <Typography variant="h4" gutterBottom align="center">
            Generador de Documento de Migración Tecnológica
          </Typography>
          <Typography variant="subtitle1" color="text.secondary" align="center">
            Análisis técnico automatizado con IA • Arquitectura adaptativa • Microservicios • Session Tracking
          </Typography>
          
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1, textAlign: 'center' }}>
            WebSocket: {isSocketConnected ? '🟢 Conectado' : '🔴 Desconectado'}
            {sessionId && ` | Session: ${sessionId.split('-').pop()}`}
          </Typography>
        </Box>
      </Box>
      
      {/* Componente de progreso mejorado (usando componente compartido) */}
      <AnalysisProgress 
        progress={progressPercent}
        title={progressTitle}
        subtitle={progressSubtitle}
        isVisible={isAnalyzing || isProcessing} 
        isConnected={isSocketConnected}
      />
      
      {/* Resumen de migración completada */}
      {migrationSummary && response && (
        <MigrationCompletedSummary summary={migrationSummary} timestamp={new Date().toISOString()} />
      )}
      
      <Grid container spacing={3}>
        {/* Carga de archivos */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Documentación Técnica del Sistema
            </Typography>
            
            <Paper
              elevation={0}
              sx={{
                p: 4,
                border: '2px dashed #ccc',
                textAlign: 'center',
                cursor: 'pointer',
                mb: 2,
                '&:hover': { borderColor: 'primary.main' }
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
                accept=".pdf,.md,.markdown,.txt"
              />
              <UploadIcon sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
              <Typography variant="body1" gutterBottom>
                Arrastra archivos o haz clic para seleccionar
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Formatos: PDF, Markdown (.md), TXT | Arquitecturas, especificaciones técnicas
              </Typography>
            </Paper>
            
            {files.length > 0 && (
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  Archivos seleccionados:
                </Typography>
                {files.map((file, index) => (
                  <Typography key={index} variant="body2" sx={{ ml: 2 }}>
                    • {file.name}
                  </Typography>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>
        
        {/* Configuración de migración */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Configuración de Migración
            </Typography>
            
            {/* Selector de modo de creatividad */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                Modo de Generación:
              </Typography>
              <ButtonGroup variant="outlined" fullWidth>
                <Button
                  variant={creativityMode === 0 ? 'contained' : 'outlined'}
                  onClick={() => setCreativityMode(0)}
                  size="small"
                >
                  Estricto
                </Button>
                <Button
                  variant={creativityMode === 1 ? 'contained' : 'outlined'}
                  onClick={() => setCreativityMode(1)}
                  size="small"
                >
                  Conservador
                </Button>
                <Button
                  variant={creativityMode === 2 ? 'contained' : 'outlined'}
                  onClick={() => setCreativityMode(2)}
                  size="small"
                >
                  Balanceado
                </Button>
                <Button
                  variant={creativityMode === 3 ? 'contained' : 'outlined'}
                  onClick={() => setCreativityMode(3)}
                  size="small"
                >
                  Creativo
                </Button>
              </ButtonGroup>
              
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                {creativityMode === 0 && "Solo información del documento"}
                {creativityMode === 1 && "Información + inferencias básicas"}
                {creativityMode === 2 && "Información + ejemplos estándar"}
                {creativityMode === 3 && "Información + generación inteligente completa"}
              </Typography>
            </Box>
          </Paper>
        </Grid>
        
        {/* Caja de texto adicional */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Contexto Técnico de la Migración (Opcional)
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Puedes agregar detalles sobre las tecnologías actuales, componentes críticos, o cualquier información técnica que complemente los documentos.
            </Typography>
            
            <TextField
              fullWidth
              multiline
              rows={6}
              variant="outlined"
              placeholder="Ejemplo: 
SISTEMA ACTUAL:
- Frontend: MFC C++ (Windows Desktop)
- Backend: C++ con APIs COM/DCOM
- Base de Datos: SQL Server 2008
- Deploy: Instalación manual MSI

CONTEXTO FUNCIONAL:
- Sistema de facturación (componente principal)
- Módulo de inventarios (50+ pantallas)
- Reportes en tiempo real (Crystal Reports)
- Integración con 10+ APIs externas

REQUERIMIENTOS ESPECIALES:
- Debe mantener compatibilidad con sistema X
- Migración sin downtime
- Soporte para 1000+ usuarios concurrentes..."
              value={additionalText}
              onChange={(e) => setAdditionalText(e.target.value)}
              sx={{
                '& .MuiInputBase-input': {
                  fontFamily: 'monospace',
                  fontSize: '0.875rem'
                }
              }}
              disabled={isProcessing}
            />
            
            {additionalText.trim() && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Caracteres: {additionalText.length}
              </Typography>
            )}
          </Paper>
        </Grid>
        
        {/* Botones de acción */}
        <Grid item xs={12}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              size="large"
              onClick={generateMigrationDoc}
              disabled={isProcessing || (files.length === 0 && !additionalText.trim())}
              startIcon={isProcessing ? <CircularProgress size={20} color="inherit" /> : <TransformIcon />}
              sx={{ flex: 1, py: 1.5 }}
            >
              {isProcessing ? 'Generando documento de migración...' : 'Generar Documento de Migración'}
            </Button>
            
            {(files.length > 0 || additionalText.trim() || response) && (
              <Button
                variant="outlined"
                onClick={clearSelection}
                disabled={isProcessing}
                sx={{ py: 1.5 }}
              >
                Limpiar
              </Button>
            )}
          </Box>
        </Grid>
        
        {/* Respuesta usando ContentViewer compartido - SIN botones duplicados */}
        {response && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              {/* Header simple sin botones (ContentViewer los maneja) */}
              <Box sx={{ mb: 2 }}>
                <Typography variant="h6">
                  Documento de Migración Generado
                </Typography>
              </Box>
              
              {/* Chips informativos sobre las secciones generadas */}
              <Stack direction="row" spacing={1} sx={{ mb: 3 }} flexWrap="wrap">
                <Chip 
                  icon={<ArchitectureIcon />} 
                  label="Contexto Adaptativo" 
                  color="primary" 
                  variant="outlined" 
                  size="small" 
                />
                <Chip 
                  icon={<CodeIcon />} 
                  label="Backend Especializado" 
                  color="secondary" 
                  variant="outlined" 
                  size="small" 
                />
                <Chip 
                  icon={<VisibilityIcon />} 
                  label="Frontend Especializado" 
                  color="info" 
                  variant="outlined" 
                  size="small" 
                />
                <Chip 
                  icon={<CloudSyncIcon />} 
                  label="DevOps + CI/CD" 
                  color="success" 
                  variant="outlined" 
                  size="small" 
                />
                <Chip 
                  icon={<TransformIcon />} 
                  label="Plan Detallado" 
                  color="warning" 
                  variant="outlined" 
                  size="small" 
                />
              </Stack>

              {/* ContentViewer maneja todo: tabs, botones, renderizado */}
              <ContentViewer
                content={response}
                title="Documento Técnico de Migración"
                filename={`documento-migracion-${new Date().toISOString().split('T')[0]}.md`}
                viewMode={viewMode}
                setViewMode={setViewMode}
              />
            </Paper>
          </Grid>
        )}
        
        {/* Mensaje informativo cuando no hay archivos */}
        {!files.length && !additionalText.trim() && !response && (
          <Grid item xs={12}>
            <Alert severity="info">
              <Typography variant="body2">
                <strong>¿Cómo funciona el generador de migración adaptativo?</strong>
              </Typography>
              <Typography variant="body2">
                1. Sube documentos técnicos (PDFs, Markdown, TXT) o describe tu sistema actual
              </Typography>
              <Typography variant="body2">
                2. El sistema <strong>analiza las tecnologías actuales</strong> y determina la arquitectura objetivo más apropiada
              </Typography>
              <Typography variant="body2">
                3. Se generan <strong>6 secciones especializadas</strong> (48,000 tokens vs 8,000 del enfoque anterior):
              </Typography>
              <Typography variant="body2" sx={{ ml: 2 }}>
                • <strong>Contexto general detallado</strong> con tecnologías identificadas y arquitectura objetivo
              </Typography>
              <Typography variant="body2" sx={{ ml: 2 }}>
                • <strong>Arquitectura backend especializada</strong> (Spring Boot/FastAPI/Go según contexto)
              </Typography>
              <Typography variant="body2" sx={{ ml: 2 }}>
                • <strong>Arquitectura frontend especializada</strong> (React/Angular/Vue según contexto)
              </Typography>
              <Typography variant="body2" sx={{ ml: 2 }}>
                • <strong>Estrategia DevOps detallada</strong> con Docker + Kubernetes + CI/CD
              </Typography>
              <Typography variant="body2" sx={{ ml: 2 }}>
                • <strong>Plan de migración específico</strong> con fases y timeline detallados
              </Typography>
              <Typography variant="body2" sx={{ ml: 2 }}>
                • <strong>Código de ejemplo funcional</strong> para implementación inmediata
              </Typography>
              <Typography variant="body2">
                4. Cada sección es <strong>especializada</strong> y usa el contexto compartido para mantener consistencia
              </Typography>
              <Typography variant="body2">
                5. Progreso en tiempo real con WebSockets para las 6 secciones
              </Typography>
            </Alert>
          </Grid>
        )}
      </Grid>
      
      {/* Notificaciones */}
      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseNotification} severity={notification.severity}>
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default GeneradorDocMigracion;