import React, { useState, useRef, useEffect } from 'react';
import {
  Button, TextField, Grid, Typography, Box, Paper, CircularProgress, IconButton,
  Tabs, Tab, Snackbar, Alert, Divider, List, ListItem, ListItemIcon, ListItemText,
  Tooltip, Menu, MenuItem, Chip, Stack, ButtonGroup
} from '@mui/material';
import {
  MicRounded as MicIcon,
  ContentCopyRounded as CopyIcon,
  SaveRounded as SaveIcon,
  FolderRounded as FolderIcon,
  DownloadRounded as DownloadIcon,
  CreateNewFolderRounded as CreateNewFolderIcon,
  FileDownloadRounded as FileDownloadIcon,
  ArrowBackRounded as ArrowBackIcon,
  DataUsageRounded as DataUsageIcon,
  SmartToy as SmartToyIcon,
  Architecture as ArchitectureIcon
} from '@mui/icons-material';
import CodeIcon from '@mui/icons-material/Code';
import FolderZipIcon from '@mui/icons-material/FolderZip';
import Editor from '@monaco-editor/react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import io from 'socket.io-client';
import AnalysisProgress from '../../shared/AnalysisProgress';
import ContentViewer from '../../shared/ContentViewer';

const CodeGenerator = () => {
  // Estados existentes mantenidos
  const [isGenerating, setIsGenerating] = useState(false);
  const [response, setResponse] = useState("");
  
  // Estados para archivos y texto adicional (como en migración)
  const [files, setFiles] = useState([]);
  const [additionalText, setAdditionalText] = useState('');
  
  // Estados para progreso WebSocket (agregando funcionalidad por secciones)
  const [socket, setSocket] = useState(null);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [progressTitle, setProgressTitle] = useState('');
  const [progressSubtitle, setProgressSubtitle] = useState('');
  
  // Estados para configuración (agregando controles solicitados)
  const [projectType, setProjectType] = useState('auto');
  const [complexity, setComplexity] = useState('auto');
  const [generationSummary, setGenerationSummary] = useState(null);
  
  // Estados existentes mantenidos
  const [tokenUsage, setTokenUsage] = useState({
    prompt_tokens: 0,
    completion_tokens: 0,
    total_tokens: 0
  });
  const [generatedFiles, setGeneratedFiles] = useState([]);
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [fileStructure, setFileStructure] = useState({
    name: 'proyecto',
    type: 'folder',
    children: []
  });
  const [currentPath, setCurrentPath] = useState([]);
  const [showFileExplorer, setShowFileExplorer] = useState(true);
  const [contextMenu, setContextMenu] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success"
  });

  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
  
  // WebSocket para progreso en tiempo real
  useEffect(() => {
    console.log('🔌 Conectando WebSocket CÓDIGO a:', API_BASE_URL);
    const newSocket = io(API_BASE_URL, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
      forceNew: true
    });
    
    newSocket.on('connect', () => {
      console.log('🟢 WebSocket CÓDIGO CONECTADO exitosamente');
      setIsSocketConnected(true);
    });

    newSocket.on('disconnect', (reason) => {
      console.log('🔴 WebSocket CÓDIGO DESCONECTADO. Razón:', reason);
      setIsSocketConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('❌ ERROR de conexión WebSocket CÓDIGO:', error);
      setIsSocketConnected(false);
    });

    // Evento para progreso de generación por secciones
    newSocket.on('progress_update', (data) => {
      console.log('📊 Progreso recibido:', data);
      
      // Solo procesar si es del servicio de código
      if (data && typeof data === 'object' && data.service_type === 'code_generator') {
        // Actualizar progreso solo si coincide con nuestra sesión
        if (data.session_id === sessionId || !sessionId) {
          if (typeof data.progress === 'number') {
            const newProgress = Math.min(100, Math.max(0, data.progress));
            setProgressPercent(newProgress);
          }
          
          if (data.title && typeof data.title === 'string') {
            setProgressTitle(data.title);
          }
          
          if (data.subtitle && typeof data.subtitle === 'string') {
            setProgressSubtitle(data.subtitle);
          }
          
          // Completar al 100%
          if (data.progress >= 100) {
            setTimeout(() => {
              setIsAnalyzing(false);
              setProgressPercent(0);
              setProgressTitle('');
              setProgressSubtitle('');
            }, 3000);
          }
        }
      }
    });

    setSocket(newSocket);
    
    return () => {
      newSocket.disconnect();
    };
  }, [sessionId]);
  
  // Manejo de archivos (como en migración)
  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files);
    const validFiles = selectedFiles.filter(file => 
      file.type === 'application/pdf' || 
      file.name.toLowerCase().endsWith('.md') ||
      file.name.toLowerCase().endsWith('.markdown') ||
      file.name.toLowerCase().endsWith('.txt') ||
      file.name.toLowerCase().endsWith('.json') ||
      file.name.toLowerCase().endsWith('.xml') ||
      file.name.toLowerCase().endsWith('.yaml') ||
      file.name.toLowerCase().endsWith('.yml')
    );
    
    if (validFiles.length !== selectedFiles.length) {
      handleOpenSnackbar('Solo se aceptan archivos PDF, Markdown, TXT, JSON, XML, YAML', 'warning');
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
      file.name.toLowerCase().endsWith('.txt') ||
      file.name.toLowerCase().endsWith('.json') ||
      file.name.toLowerCase().endsWith('.xml') ||
      file.name.toLowerCase().endsWith('.yaml') ||
      file.name.toLowerCase().endsWith('.yml')
    );
    
    setFiles(validFiles);
  };
  
  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleTabChange = (event, newValue) => {
    setCurrentFileIndex(newValue);
  };

  const copyToClipboard = () => {
    if (generatedFiles.length > 0 && currentFileIndex < generatedFiles.length) {
      navigator.clipboard.writeText(generatedFiles[currentFileIndex].content)
        .then(() => {
          handleOpenSnackbar("Código copiado al portapapeles", "success");
        })
        .catch(err => {
          handleOpenSnackbar("Error al copiar: " + err, "error");
        });
    }
  };

  const handleOpenSnackbar = (message, severity = "success") => {
    setNotification({
      open: true,
      message,
      severity
    });
  };

  const handleCloseSnackbar = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    
    monaco.editor.defineTheme('codeTheme', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#1e1e1e',
      }
    });
    
    monaco.editor.setTheme('codeTheme');
  };

  const updateFileContent = (value) => {
    if (generatedFiles.length > 0 && currentFileIndex < generatedFiles.length) {
      setGeneratedFiles(prev => 
        prev.map((file, idx) => 
          idx === currentFileIndex ? {...file, content: value} : file
        )
      );
      
      const updatedFile = generatedFiles[currentFileIndex];
      updateFileInStructure(fileStructure, updatedFile.path, value);
    }
  };
  
  const updateFileInStructure = (node, path, content) => {
    if (path.length === 0) return node;
    
    const [current, ...rest] = path;
    
    if (node.type === 'folder') {
      const updatedChildren = node.children.map(child => {
        if (child.name === current) {
          if (rest.length === 0 && child.type === 'file') {
            return { ...child, content };
          } else {
            return updateFileInStructure(child, rest, content);
          }
        }
        return child;
      });
      
      return { ...node, children: updatedChildren };
    }
    
    return node;
  };

  // Función generateCode con archivos + contexto adicional (siguiendo patrón de migración)
  const generateCode = async () => {
    // Validación igual que migración
    if (files.length === 0 && !additionalText.trim()) {
      handleOpenSnackbar('Selecciona archivos de referencia o proporciona contexto técnico adicional', 'warning');
      return;
    }
    
    // Generar session ID para seguimiento por secciones
    const newSessionId = `code-session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    console.log('🚀 Iniciando generación con session:', newSessionId);
    console.log('📁 Archivos:', files.length);
    console.log('📝 Texto adicional:', additionalText.length);
    
    setSessionId(newSessionId);
    setIsGenerating(true);
    setIsAnalyzing(true);
    setResponse("");
    setGeneratedFiles([]);
    setGenerationSummary(null);
    
    // Estados iniciales de progreso
    setProgressPercent(0);
    setProgressTitle('Iniciando generación de código por secciones');
    setProgressSubtitle('Procesando archivos técnicos...');
    
    setTokenUsage({
      prompt_tokens: 0,
      completion_tokens: 0,
      total_tokens: 0
    });
    
    try {
      // Preparar FormData exactamente como migración
      const formData = new FormData();
      
      // Agregar archivos si existen
      files.forEach(file => {
        formData.append('files', file);
      });
      
      // Agregar parámetros (igual que migración)
      formData.append('additional_text', additionalText.trim());
      formData.append('session_id', newSessionId);
      formData.append('project_type', projectType === 'auto' ? '' : projectType);
      formData.append('complexity', complexity);
      
      // Progreso inicial
      setProgressPercent(5);
      setProgressSubtitle('Enviando al servidor...');
      
      const response = await fetch(`${API_BASE_URL}/api/generate-code`, {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Error al generar código: ${response.statusText}`);
      }
      
      const responseData = await response.json();
      
      console.log('✅ Respuesta recibida:', {
        session_id: responseData.session_id,
        approach: responseData.generation_approach?.method,
        sections: responseData.generation_approach?.sections_generated,
        files_count: responseData.files?.length,
        files_processed: responseData.archivos_procesados
      });
      
      // Guardar información de tokens (mantenido)
      if (responseData.token_usage) {
        setTokenUsage(responseData.token_usage);
      }
      
      // Construir estructura de archivos (lógica existente mantenida)
      const structure = {
        name: 'proyecto',
        type: 'folder',
        children: []
      };
      
      const processedFiles = responseData.files.map(file => {
        const pathParts = file.name.split('/');
        const fileName = pathParts.pop();
        
        let currentLevel = structure;
        
        for (const part of pathParts) {
          let folder = currentLevel.children.find(child => child.name === part && child.type === 'folder');
          
          if (!folder) {
            folder = {
              name: part,
              type: 'folder',
              children: []
            };
            currentLevel.children.push(folder);
          }
          
          currentLevel = folder;
        }
        
        const fileObj = {
          name: fileName,
          type: 'file',
          language: file.language,
          content: file.content,
          path: pathParts.concat(fileName)
        };
        
        currentLevel.children.push(fileObj);
        
        return {
          ...file,
          path: pathParts.concat(fileName)
        };
      });
      
      // Actualizar estados (lógica existente mantenida)
      setResponse(responseData.respuesta || responseData.explanation);
      setGeneratedFiles(processedFiles);
      setFileStructure(structure);
      setCurrentPath([]);
      setGenerationSummary(responseData.generation_approach || {});
      
      if (processedFiles.length > 0) {
        setCurrentFileIndex(0);
      }
      
      // Mensaje de éxito mejorado
      const sectionsUsed = responseData.generation_approach?.sections_generated || 'múltiples';
      const filesProcessed = responseData.archivos_procesados || 0;
      handleOpenSnackbar(
        `¡Código generado exitosamente! ${sectionsUsed} secciones, ${filesProcessed} archivos procesados`, 
        'success'
      );
      
    } catch (error) {
      console.error("Error al generar código:", error);
      handleOpenSnackbar("Error al generar código: " + error.message, "error");
      
      // Resetear estados en caso de error
      setIsAnalyzing(false);
      setProgressPercent(0);
      setProgressTitle('');
      setProgressSubtitle('');
    } finally {
      setIsGenerating(false);
    }
  };

  // Función para limpiar todo
  const clearAll = () => {
    setFiles([]);
    setAdditionalText('');
    setResponse('');
    setGeneratedFiles([]);
    setFileStructure({ name: 'proyecto', type: 'folder', children: [] });
    setGenerationSummary(null);
    setSessionId(null);
    setIsAnalyzing(false);
    setProgressPercent(0);
    setProgressTitle('');
    setProgressSubtitle('');
    setTokenUsage({ prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 });
  };

  // Funciones existentes mantenidas (colores, navegación, menú contextual, etc.)
  const getLanguageColor = (language) => {
    const colors = {
      javascript: "#f0db4f",
      typescript: "#007acc",
      python: "#306998",
      java: "#b07219",
      go: "#00ADD8",
      html: "#e34c26",
      css: "#563d7c",
      csharp: "#178600",
      php: "#4F5D95",
      ruby: "#CC342D",
      json: "#000000",
      markdown: "#083fa1",
      yaml: "#cb171e",
      dockerfile: "#384d54"
    };
    
    return colors[language?.toLowerCase()] || "#777";
  };
  
  const getCurrentFolder = () => {
    let folder = fileStructure;
    
    for (const part of currentPath) {
      folder = folder.children.find(child => child.name === part);
      if (!folder || folder.type !== 'folder') break;
    }
    
    return folder;
  };
  
  const navigateToFolder = (folderName) => {
    setCurrentPath(prev => [...prev, folderName]);
  };
  
  const navigateBack = () => {
    setCurrentPath(prev => prev.slice(0, -1));
  };
  
  const openFile = (file, path) => {
    const fileIndex = generatedFiles.findIndex(f => 
      JSON.stringify(f.path) === JSON.stringify(path.concat(file.name))
    );
    
    if (fileIndex !== -1) {
      setCurrentFileIndex(fileIndex);
    } else {
      const newFile = {
        name: path.concat(file.name).join('/'),
        language: file.language || 'plaintext',
        content: file.content || '',
        path: path.concat(file.name)
      };
      
      setGeneratedFiles(prev => [...prev, newFile]);
      setCurrentFileIndex(prev => prev.length);
    }
  };
  
  const handleContextMenu = (event, item, path) => {
    event.preventDefault();
    setContextMenu({ x: event.clientX, y: event.clientY });
    setSelectedItem({ item, path });
  };
  
  const handleCloseContextMenu = () => {
    setContextMenu(null);
    setSelectedItem(null);
  };

  const downloadAsZip = () => {
    const zip = new JSZip();
    
    const addFilesToZip = (node, path = '') => {
      if (node.type === 'folder') {
        node.children.forEach(child => {
          const childPath = path ? `${path}/${node.name}` : node.name;
          addFilesToZip(child, childPath);
        });
      } else {
        const filePath = path ? `${path}/${node.name}` : node.name;
        zip.file(filePath, node.content || '');
      }
    };
    
    fileStructure.children.forEach(child => {
      addFilesToZip(child, '');
    });
    
    zip.generateAsync({ type: 'blob' })
      .then(content => {
        saveAs(content, 'codigo-generado.zip');
        handleOpenSnackbar('Código descargado como ZIP', 'success');
      })
      .catch(error => {
        console.error('Error al generar ZIP:', error);
        handleOpenSnackbar('Error al descargar el código', 'error');
      });
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Cabecera simplificada */}
      <Paper elevation={2} sx={{ p: 2, borderRadius: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <SmartToyIcon sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
            <Box>
              <Typography variant="h5" component="div">
                Generador de Código Inteligente
              </Typography>
              <Typography variant="subtitle2" color="text.secondary">
                Secciones especializadas • Sin límites de tokens • WebSocket tracking
              </Typography>
              <Typography variant="caption" color="text.secondary">
                WebSocket: {isSocketConnected ? '🟢 Conectado' : '🔴 Desconectado'}
                {sessionId && ` | Session: ${sessionId.split('-').pop()}`}
              </Typography>
            </Box>
          </Box>
          
          {/* Controles de configuración compactos */}
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
            <Box>
              <Typography variant="caption" display="block" sx={{ mb: 0.5 }}>Tipo:</Typography>
              <ButtonGroup size="small" variant="outlined">
                <Button
                  variant={projectType === 'auto' ? 'contained' : 'outlined'}
                  onClick={() => setProjectType('auto')}
                  sx={{ minWidth: 'auto', px: 1, fontSize: '0.75rem' }}
                >
                  Auto
                </Button>
                <Button
                  variant={projectType === 'fullstack' ? 'contained' : 'outlined'}
                  onClick={() => setProjectType('fullstack')}
                  sx={{ minWidth: 'auto', px: 1, fontSize: '0.75rem' }}
                >
                  Full
                </Button>
                <Button
                  variant={projectType === 'backend' ? 'contained' : 'outlined'}
                  onClick={() => setProjectType('backend')}
                  sx={{ minWidth: 'auto', px: 1, fontSize: '0.75rem' }}
                >
                  BE
                </Button>
                <Button
                  variant={projectType === 'frontend' ? 'contained' : 'outlined'}
                  onClick={() => setProjectType('frontend')}
                  sx={{ minWidth: 'auto', px: 1, fontSize: '0.75rem' }}
                >
                  FE
                </Button>
              </ButtonGroup>
            </Box>
            
            <Box>
              <Typography variant="caption" display="block" sx={{ mb: 0.5 }}>Complejidad:</Typography>
              <ButtonGroup size="small" variant="outlined">
                <Button
                  variant={complexity === 'auto' ? 'contained' : 'outlined'}
                  onClick={() => setComplexity('auto')}
                  sx={{ minWidth: 'auto', px: 1, fontSize: '0.75rem' }}
                >
                  Auto
                </Button>
                <Button
                  variant={complexity === 'simple' ? 'contained' : 'outlined'}
                  onClick={() => setComplexity('simple')}
                  sx={{ minWidth: 'auto', px: 1, fontSize: '0.75rem' }}
                >
                  S
                </Button>
                <Button
                  variant={complexity === 'medium' ? 'contained' : 'outlined'}
                  onClick={() => setComplexity('medium')}
                  sx={{ minWidth: 'auto', px: 1, fontSize: '0.75rem' }}
                >
                  M
                </Button>
                <Button
                  variant={complexity === 'complex' ? 'contained' : 'outlined'}
                  onClick={() => setComplexity('complex')}
                  sx={{ minWidth: 'auto', px: 1, fontSize: '0.75rem' }}
                >
                  C
                </Button>
              </ButtonGroup>
            </Box>
          </Box>
        </Box>
      </Paper>
      
      {/* Componente de progreso */}
      <AnalysisProgress 
        progress={progressPercent}
        title={progressTitle}
        subtitle={progressSubtitle}
        isVisible={isAnalyzing || isGenerating} 
        isConnected={isSocketConnected}
      />
      
      {/* Resumen de generación completada */}
      {generationSummary && response && (
        <Paper sx={{ mb: 2, mx: 2, p: 2, bgcolor: 'success.light', color: 'success.contrastText' }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item>
              <ArchitectureIcon sx={{ fontSize: 40 }} />
            </Grid>
            <Grid item xs>
              <Typography variant="h6" gutterBottom>
                Código generado con secciones especializadas
              </Typography>
              <Typography variant="body2">
                Método: {generationSummary.method?.replace('_', ' ') || 'Secciones especializadas'}
              </Typography>
              <Typography variant="body2">
                Secciones: {generationSummary.sections_generated || 6} especializadas
              </Typography>
            </Grid>
            <Grid item>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="success.contrastText">
                    {generatedFiles.length}
                  </Typography>
                  <Typography variant="caption">
                    Archivos
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="success.contrastText">
                    {generationSummary.sections_generated || 6}
                  </Typography>
                  <Typography variant="caption">
                    Secciones
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      )}
      
      <Grid container sx={{ flexGrow: 1, overflow: 'hidden' }}>
        {/* Panel izquierdo: Carga de archivos y configuración mejorado */}
        <Grid item xs={12} md={3} sx={{ 
          borderRight: 1, 
          borderColor: 'divider',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          overflow: 'hidden'
        }}>
          {/* Carga de archivos */}
          <Paper elevation={0} sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
            <Typography variant="subtitle1" gutterBottom>
              Documentación de Referencia
            </Typography>
            
            <Paper
              elevation={0}
              sx={{
                p: 2,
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
                accept=".pdf,.md,.markdown,.txt,.json,.xml,.yaml,.yml"
              />
              <DownloadIcon sx={{ fontSize: 30, color: 'text.secondary', mb: 1 }} />
              <Typography variant="body2" gutterBottom>
                Arrastra archivos o haz clic
              </Typography>
              <Typography variant="caption" color="text.secondary">
                PDF, Markdown, TXT, JSON, XML, YAML
              </Typography>
            </Paper>
            
            {files.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Archivos seleccionados:
                </Typography>
                {files.map((file, index) => (
                  <Typography key={index} variant="body2" sx={{ ml: 1, fontSize: '0.75rem' }}>
                    • {file.name}
                  </Typography>
                ))}
              </Box>
            )}

            {/* Contexto Técnico Adicional - MOVIDO AQUÍ */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Contexto Técnico Adicional (Opcional)
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                Describe tecnologías, arquitectura, funcionalidades específicas...
              </Typography>
              
              <TextField
                fullWidth
                multiline
                rows={4}
                variant="outlined"
                placeholder="Ejemplo: 
- Backend: Spring Boot con PostgreSQL
- Frontend: React + TypeScript
- Funcionalidades: CRUD usuarios, dashboard
- Autenticación: JWT + Spring Security"
                value={additionalText}
                onChange={(e) => setAdditionalText(e.target.value)}
                sx={{
                  '& .MuiInputBase-input': {
                    fontFamily: 'monospace',
                    fontSize: '0.75rem'
                  }
                }}
                disabled={isGenerating}
              />
              
              {additionalText.trim() && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                  Caracteres: {additionalText.length}
                </Typography>
              )}
            </Box>

            {/* Botón de generación - MOVIDO AQUÍ */}
            <Box sx={{ mb: 2 }}>
              <Button
                variant="contained"
                size="large"
                onClick={generateCode}
                disabled={isGenerating || (files.length === 0 && !additionalText.trim())}
                startIcon={isGenerating ? <CircularProgress size={20} color="inherit" /> : <SmartToyIcon />}
                fullWidth
                sx={{ py: 1.5, mb: 1 }}
              >
                {isGenerating ? 'Generando código...' : 'Generar Código Inteligente'}
              </Button>
              
              {(files.length > 0 || additionalText.trim() || response) && (
                <Button
                  variant="outlined"
                  onClick={clearAll}
                  disabled={isGenerating}
                  fullWidth
                  size="small"
                >
                  Limpiar Todo
                </Button>
              )}
            </Box>

            {/* Explicación del código - MOVIDO AQUÍ */}
            {response && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Explicación del Código
                </Typography>
                
                <Box sx={{ 
                  maxHeight: 200, 
                  overflow: 'auto', 
                  border: 1, 
                  borderColor: 'divider', 
                  borderRadius: 1,
                  p: 1
                }}>
                  <ContentViewer
                    content={response}
                    title="Explicación del Código"
                    filename={`explicacion-codigo-${new Date().toISOString().split('T')[0]}.md`}
                    viewMode={0}
                    setViewMode={() => {}}
                    showTabs={false}
                  />
                </Box>
              </Box>
            )}
          </Paper>

          {/* Explorador de archivos generados */}
          <Box sx={{ 
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}>
            <Box sx={{ 
              p: 1, 
              borderBottom: 1, 
              borderColor: 'divider', 
              display: 'flex', 
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <Typography variant="subtitle2">Archivos Generados</Typography>
              <Tooltip title="Descargar proyecto">
                <IconButton size="small" onClick={downloadAsZip} disabled={generatedFiles.length === 0}>
                  <FolderZipIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
            
            <Box sx={{ p: 1, borderBottom: 1, borderColor: 'divider' }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {currentPath.length > 0 && (
                  <IconButton size="small" onClick={navigateBack}>
                    <ArrowBackIcon fontSize="small" />
                  </IconButton>
                )}
                <Typography variant="body2" noWrap>
                  /{currentPath.join('/')}
                </Typography>
              </Box>
            </Box>
            
            <List dense sx={{ overflow: 'auto', flexGrow: 1 }}>
              {getCurrentFolder()?.children?.map((item, index) => (
                <ListItem 
                  key={index}
                  button
                  onClick={() => item.type === 'folder' ? navigateToFolder(item.name) : openFile(item, currentPath)}
                  onContextMenu={(e) => handleContextMenu(e, item, currentPath)}
                  sx={{ 
                    py: 0.5,
                    pl: 1,
                    borderLeft: item.type === 'file' ? `3px solid ${getLanguageColor(item.language)}` : 'none'
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 30 }}>
                    {item.type === 'folder' ? (
                      <FolderIcon fontSize="small" color="primary" />
                    ) : (
                      <CodeIcon fontSize="small" color="default" />
                    )}
                  </ListItemIcon>
                  <ListItemText 
                    primary={item.name}
                    primaryTypographyProps={{ 
                      variant: 'body2',
                      noWrap: true
                    }}
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        </Grid>
        
        {/* Panel central: Solo área del editor ampliada */}
        <Grid item xs={12} md={9} sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          height: '100%',
          overflow: 'hidden',
          borderLeft: { md: 1, xs: 0 },
          borderColor: 'divider'
        }}>
          {/* Pestañas de archivos RESPONSIVAS */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="subtitle2">
                  Archivos Generados ({generatedFiles.length})
                </Typography>
                
                {/* Información de tokens compacta aquí */}
                {tokenUsage.total_tokens > 0 && (
                  <Box sx={{ ml: 2, display: 'flex', gap: 1 }}>
                    <Chip 
                      label={`Total: ${tokenUsage.total_tokens.toLocaleString()}`}
                      size="small"
                      color="info"
                      variant="outlined"
                    />
                  </Box>
                )}
              </Box>
              
              <Box>
                <Tooltip title="Copiar código">
                  <IconButton onClick={copyToClipboard} disabled={generatedFiles.length === 0} size="small">
                    <CopyIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Descargar archivo actual">
                  <IconButton 
                    onClick={() => {
                      if (generatedFiles.length > 0 && currentFileIndex < generatedFiles.length) {
                        const file = generatedFiles[currentFileIndex];
                        const blob = new Blob([file.content], { type: 'text/plain' });
                        saveAs(blob, file.name.split('/').pop());
                      }
                    }} 
                    disabled={generatedFiles.length === 0} 
                    size="small"
                  >
                    <FileDownloadIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Descargar proyecto completo">
                  <IconButton onClick={downloadAsZip} disabled={generatedFiles.length === 0} size="small">
                    <DownloadIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
            
            {/* Tabs responsivos */}
            <Box sx={{ 
              overflow: 'hidden',
              '& .MuiTabs-root': {
                minHeight: '36px'
              }
            }}>
              <Tabs 
                value={currentFileIndex} 
                onChange={handleTabChange}
                variant="scrollable"
                scrollButtons="auto"
                allowScrollButtonsMobile
                sx={{ 
                  minHeight: '36px',
                  '& .MuiTabs-flexContainer': {
                    gap: 0.5,
                  },
                  '& .MuiTab-root': {
                    minHeight: '36px',
                    textTransform: 'none',
                    fontSize: '0.75rem',
                    py: 0.5,
                    px: 1,
                    minWidth: 'auto',
                    opacity: 1,
                    borderBottom: `3px solid transparent`,
                    '&.Mui-selected': {
                      borderBottomColor: 'primary.main'
                    }
                  },
                  '& .MuiTabs-scrollButtons': {
                    width: 32,
                    '&.Mui-disabled': {
                      opacity: 0.3
                    }
                  }
                }}
              >
                {generatedFiles.map((file, index) => (
                  <Tab 
                    key={index} 
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Box 
                          sx={{ 
                            width: 8, 
                            height: 8, 
                            borderRadius: '50%', 
                            bgcolor: getLanguageColor(file.language),
                            flexShrink: 0
                          }} 
                        />
                        <Typography 
                          variant="caption" 
                          noWrap 
                          sx={{ 
                            maxWidth: { xs: 80, sm: 120, md: 150 },
                            fontSize: '0.75rem'
                          }}
                        >
                          {file.name.split('/').pop()}
                        </Typography>
                      </Box>
                    }
                  />
                ))}
              </Tabs>
            </Box>
          </Box>
          
          {/* Editor de código - ÁREA AMPLIADA */}
          <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
            {generatedFiles.length > 0 ? (
              <Editor
                height="100%"
                language={generatedFiles[currentFileIndex]?.language || 'plaintext'}
                value={generatedFiles[currentFileIndex]?.content || ''}
                theme="vs-dark"
                onMount={handleEditorDidMount}
                onChange={updateFileContent}
                options={{
                  minimap: { enabled: true },
                  scrollBeyondLastLine: false,
                  fontSize: 14,
                  wordWrap: 'on',
                  readOnly: false,
                  automaticLayout: true,
                  lineNumbers: 'on',
                  folding: true
                }}
              />
            ) : (
              <Box 
                sx={{ 
                  height: '100%',
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  flexDirection: 'column',
                  bgcolor: '#1e1e1e',
                  color: '#cccccc',
                }}
              >
                <SmartToyIcon sx={{ fontSize: 60, opacity: 0.5, mb: 2 }} />
                <Typography variant="body1">
                  {isGenerating ? "Generando código por secciones especializadas..." : "El código generado aparecerá aquí"}
                </Typography>
                {!isGenerating && (
                  <Typography variant="body2" sx={{ mt: 1, opacity: 0.7 }}>
                    Secciones especializadas • Sin truncado • WebSocket tracking
                  </Typography>
                )}
              </Box>
            )}
          </Box>
        </Grid>
      </Grid>
      
      {/* Menú contextual */}
      <Menu
        open={Boolean(contextMenu)}
        onClose={handleCloseContextMenu}
        anchorReference="anchorPosition"
        anchorPosition={contextMenu ? { top: contextMenu.y, left: contextMenu.x } : undefined}
      >
        {selectedItem?.item.type === 'file' ? (
          [
            <MenuItem key="open" onClick={() => {
              openFile(selectedItem.item, selectedItem.path);
              handleCloseContextMenu();
            }}>
              Abrir
            </MenuItem>,
            <MenuItem key="download" onClick={() => {
              const blob = new Blob([selectedItem.item.content], { type: 'text/plain' });
              saveAs(blob, selectedItem.item.name);
              handleCloseContextMenu();
            }}>
              Descargar
            </MenuItem>
          ]
        ) : (
          <MenuItem key="open" onClick={() => {
            navigateToFolder(selectedItem.item.name);
            handleCloseContextMenu();
          }}>
            Abrir
          </MenuItem>
        )}
      </Menu>
      
      {/* Notificaciones */}
      <Snackbar 
        open={notification.open} 
        autoHideDuration={4000} 
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={notification.severity}>
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default CodeGenerator;