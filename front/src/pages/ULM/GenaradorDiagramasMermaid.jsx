import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  CircularProgress,
  Alert,
  Grid,
  Chip,
  Stack,
  Card,
  CardContent,
  useTheme,
  alpha,
  Divider,
  FormControl,
  Select,
  MenuItem,
  InputLabel,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Timeline as TimelineIcon,
  AccountTree as AccountTreeIcon,
  Psychology as PsychologyIcon,
  DeviceHub as DeviceHubIcon,
  Storage as StorageIcon,
  Assessment as AssessmentIcon,
  Architecture as ArchitectureIcon,
  Computer as ComputerIcon,
  Upload as UploadIcon,
  Delete as DeleteIcon,
  Download as DownloadIcon,
  ContentCopy as ContentCopyIcon,
  Clear as ClearIcon,
  Launch as LaunchIcon,
  Code as CodeIcon,
  Visibility as VisibilityIcon,
  CloudUpload as CloudUploadIcon,
  InsertDriveFile as InsertDriveFileIcon,
  Description as DescriptionIcon
} from '@mui/icons-material';
import mermaid from 'mermaid';

const GeneradorDiagramasMermaid = () => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  
  // Estados principales
  const [selectedDiagram, setSelectedDiagram] = useState('sequence');
  const [files, setFiles] = useState([]);
  const [additionalText, setAdditionalText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [mermaidResult, setMermaidResult] = useState('');
  const [mermaidError, setMermaidError] = useState('');
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'info'
  });
  
  const fileInputRef = useRef(null);
  const mermaidRef = useRef(null);
  
  // Configurar Mermaid
  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: isDarkMode ? 'dark' : 'default',
      securityLevel: 'loose',
      fontFamily: 'Arial, sans-serif'
    });
  }, [isDarkMode]);

  // Renderizar diagrama Mermaid
  useEffect(() => {
    if (mermaidResult && mermaidRef.current) {
      const renderDiagram = async () => {
        try {
          setMermaidError('');
          mermaidRef.current.innerHTML = '';
          
          const diagramId = `mermaid-${Date.now()}`;
          
          const isValid = await mermaid.parse(mermaidResult);
          if (isValid) {
            const { svg } = await mermaid.render(diagramId, mermaidResult);
            mermaidRef.current.innerHTML = svg;
          }
        } catch (error) {
          console.error('Error renderizando Mermaid:', error);
          setMermaidError(`Error renderizando el diagrama: ${error.message}`);
          mermaidRef.current.innerHTML = `
            <div style="padding: 20px; background: ${isDarkMode ? '#2d1b1b' : '#fee'}; border: 1px solid ${isDarkMode ? '#ff6b6b' : '#fcc'}; border-radius: 4px; color: ${isDarkMode ? '#ff6b6b' : '#c00'};">
              <strong>Error de Sintaxis:</strong><br/>
              ${error.message}
            </div>
          `;
        }
      };
      
      renderDiagram();
    }
  }, [mermaidResult, isDarkMode]);

  const diagramTypes = {
    sequence: {
      name: 'Diagrama de Secuencia',
      endpoint: 'diagramaSecuenciaMermaid',
      description: 'Interacción entre objetos a lo largo del tiempo',
      icon: <TimelineIcon />,
      color: theme.palette.primary.main,
      placeholder: `Ejemplo:
- Sistema de E-commerce
- Proceso de Compra Online
- Actores: Usuario, Frontend React, API Gateway, Servicios
- Flujo: Login → Búsqueda → Carrito → Pago → Confirmación
- Tecnologías: React.js, Node.js, PostgreSQL, Redis, Stripe
- Validaciones: JWT, Stock, Pagos, Timeouts
- Manejo de errores: Pago rechazado, Stock insuficiente`,
      mermaidPrefix: 'sequenceDiagram'
    },
    class: {
      name: 'Diagrama de Clases',
      endpoint: 'diagramaClasesMermaid',
      description: 'Estructura estática del sistema',
      icon: <AccountTreeIcon />,
      color: theme.palette.secondary.main,
      placeholder: `Ejemplo:
- Sistema de Gestión Escolar
- Clases: Estudiante, Profesor, Curso, Calificacion
- Atributos: id, nombre, email, especialidad
- Métodos: matricular(), asignarCalificacion(), crearCurso()
- Relaciones: Herencia, Composición, Agregación
- Tecnologías: Java Spring Boot, JPA, PostgreSQL`,
      mermaidPrefix: 'classDiagram'
    },
    usecase: {
      name: 'Casos de Uso',
      endpoint: 'diagramaCasosUso',
      description: 'Funcionalidades desde la perspectiva del usuario',
      icon: <PsychologyIcon />,
      color: theme.palette.success.main,
      placeholder: `Ejemplo:
- Sistema de Reservas de Hotel
- Actores: Cliente, Recepcionista, Administrador, Sistema de Pagos
- Casos de Uso: Buscar habitaciones, Hacer reserva, Check-in
- Relaciones: include, extend, generalización
- Sistema: Hotel Management System`,
      mermaidPrefix: 'graph TD'
    },
    flowchart: {
      name: 'Diagrama de Flujo',
      endpoint: 'diagramaFlujoMermaid',
      description: 'Procesos y flujos de decisión',
      icon: <DeviceHubIcon />,
      color: theme.palette.info.main,
      placeholder: `Ejemplo:
- Proceso de Autenticación de Usuario
- Pasos: Ingreso datos → Validación → Autenticación → Respuesta
- Decisiones: Datos válidos?, Usuario existe?, Credenciales correctas?
- Tecnologías: JWT, bcrypt, OAuth2, Redis
- Manejo de errores: Datos inválidos, Usuario no encontrado`,
      mermaidPrefix: 'flowchart TD'
    },
    er: {
      name: 'Diagrama Entidad-Relación',
      endpoint: 'diagramaER',
      description: 'Estructura de base de datos',
      icon: <StorageIcon />,
      color: theme.palette.warning.main,
      placeholder: `Ejemplo:
- Base de Datos E-commerce
- Entidades: Usuario, Producto, Pedido, Categoria
- Atributos: id, nombre, precio, email, fecha_creacion
- Relaciones: Usuario-Pedido (1:N), Producto-Categoria (N:1)
- Tecnologías: PostgreSQL, MySQL, MongoDB`,
      mermaidPrefix: 'erDiagram'
    },
    impact: {
      name: 'Matriz de Impacto',
      endpoint: 'matrizImpacto',
      description: 'Impacto de historias de usuario en capas arquitectónicas',
      icon: <AssessmentIcon />,
      color: theme.palette.error.main,
      placeholder: `Ejemplo:
- Sistema de Gestión de Inventarios
- Historias de Usuario: HU001-Consultar Stock, HU002-Actualizar Inventario, HU003-Generar Reportes
- Capas: Interfaz → Dominio → Proxy → Repositorio
- Servicios: ConsultarStock, ActualizarInventario, GenerarReportes
- Tecnologías: React Frontend, Spring Boot, PostgreSQL
- Arquitectura: Clean Architecture, Microservicios, API Gateway
- Componentes: Controllers, Services, Repositories, DTOs`,
      mermaidPrefix: 'flowchart TD'
    },
    architecture: {
      name: 'Diagrama de Arquitectura',
      endpoint: 'diagramaArquitectura',
      description: 'Estructura y relaciones de componentes arquitectónicos',
      icon: <ArchitectureIcon />,
      color: theme.palette.primary.main,
      placeholder: `Ejemplo:
- Sistema E-commerce en Microservicios
- Capas: Frontend, Gateway, Services, Data
- Componentes: Web App, API Gateway, User Service, Product Service
- Infraestructura: Load Balancer, Redis Cache, PostgreSQL
- Cloud: AWS/Azure services, containers, databases
- Conexiones: HTTP APIs, message queues, database connections`,
      mermaidPrefix: 'architecture-beta'
    },
    technology: {
      name: 'Diagrama Tecnológico',
      endpoint: 'diagramaTecnologia',
      description: 'Infraestructura tecnológica y stack completo',
      icon: <ComputerIcon />,
      color: theme.palette.secondary.main,
      placeholder: `Ejemplo:
- Stack Tecnológico: JDK 21, SpringBoot 3.2, Angular 17, PostgreSQL 15
- Cloud Platform: GCP (GKE, Cloud SQL, Cloud Storage, Cloud Armor)
- Infraestructura: Kubernetes clusters, Load Balancers, Ingress Controllers
- Microservicios: User Management, Product Catalog, Order Processing
- Bases de Datos: PostgreSQL, Redis Cache, Cloud Spanner, BigQuery
- Seguridad: Cloud IAM, SSL/TLS, Firewall rules
- Integración: APIs REST, Pub/Sub messaging, External services
- Monitoreo: Cloud Logging, Cloud Monitoring, Distributed Tracing
- Red: VPC, Subnets, DNS, CDN
- On-Premise: Legacy systems, File servers, Mainframe connections`,
      mermaidPrefix: 'flowchart TD'
    }
  };
  
  // Funciones de manejo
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
  
  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
    showNotification('Archivo removido', 'info');
  };
  
  const generateDiagram = async () => {
    if (files.length === 0 && !additionalText.trim()) {
      showNotification('Selecciona archivos o ingresa información adicional', 'warning');
      return;
    }
    
    setIsProcessing(true);
    setMermaidResult('');
    
    try {
      const formData = new FormData();
      files.forEach(file => formData.append('files', file));
      formData.append('additional_text', additionalText.trim());
      
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
      const endpoint_url = `${API_BASE_URL}/api/${diagramTypes[selectedDiagram].endpoint}/generate`;
      
      const apiResponse = await fetch(endpoint_url, {
        method: 'POST',
        body: formData,
      });
      
      if (!apiResponse.ok) {
        const errorData = await apiResponse.json();
        throw new Error(errorData.error || 'Error en el servidor');
      }
      
      const result = await apiResponse.json();
      
      if (result.success) {
        setMermaidResult(result.mermaid_content);
        showNotification(`${diagramTypes[selectedDiagram].name} generado exitosamente`, 'success');
      } else {
        throw new Error(result.error || 'Error al generar el diagrama');
      }
      
    } catch (error) {
      console.error('Error:', error);
      showNotification(`Error: ${error.message}`, 'error');
    } finally {
      setIsProcessing(false);
    }
  };
  
  const downloadMermaid = () => {
    if (!mermaidResult) {
      showNotification('No hay contenido para descargar', 'warning');
      return;
    }
    
    const blob = new Blob([mermaidResult], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `diagrama_${selectedDiagram}_${new Date().toISOString().split('T')[0]}.mmd`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('Archivo Mermaid descargado', 'success');
  };
  
  const openInMermaidLive = () => {
    if (!mermaidResult) {
      showNotification('No hay contenido Mermaid para abrir', 'warning');
      return;
    }
    
    const mermaidUrl = `https://mermaid.live/edit#pako:${btoa(mermaidResult)}`;
    window.open(mermaidUrl, '_blank');
    showNotification('Abriendo en Mermaid Live Editor', 'success');
  };

  const copyToClipboard = async () => {
    if (!mermaidResult) {
      showNotification('No hay contenido para copiar', 'warning');
      return;
    }
    
    try {
      await navigator.clipboard.writeText(mermaidResult);
      showNotification('Código copiado al portapapeles', 'success');
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = mermaidResult;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      showNotification('Código copiado al portapapeles', 'success');
    }
  };

  const clearResults = () => {
    setMermaidResult('');
    setMermaidError('');
    showNotification('Vista previa limpiada', 'info');
  };
  
  const showNotification = (message, severity = 'info') => {
    setNotification({ open: true, message, severity });
    setTimeout(() => {
      setNotification(prev => ({ ...prev, open: false }));
    }, 4000);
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
      {/* Header */}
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
          Generador de Diagramas Mermaid
        </Typography>
        <Typography
          variant="h6"
          color="text.secondary"
          sx={{ mb: 3 }}
        >
          Genera diagramas técnicos profesionales desde especificaciones y documentación
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Chip
            label={`${diagramTypes[selectedDiagram].name}`}
            color="primary"
            variant="outlined"
            size="small"
          />
          {files.length > 0 && (
            <Chip
              label={`${files.length} Archivos`}
              color="info"
              variant="outlined"
              size="small"
            />
          )}
          {mermaidResult && (
            <Chip
              label="Diagrama Generado"
              color="success"
              variant="outlined"
              size="small"
            />
          )}
        </Box>
      </Box>

      {/* Selector de Tipo de Diagrama */}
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
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <Box
              sx={{
                bgcolor: alpha(diagramTypes[selectedDiagram].color, 0.1),
                borderRadius: '50%',
                p: 2,
                mr: 3
              }}
            >
              {React.cloneElement(diagramTypes[selectedDiagram].icon, { 
                sx: { fontSize: 32, color: diagramTypes[selectedDiagram].color } 
              })}
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Tipo de Diagrama
            </Typography>
          </Box>
          
          <FormControl fullWidth sx={{ mb: 3 }}>
            <InputLabel>Seleccionar tipo de diagrama</InputLabel>
            <Select
              value={selectedDiagram}
              label="Seleccionar tipo de diagrama"
              onChange={(e) => setSelectedDiagram(e.target.value)}
            >
              {Object.entries(diagramTypes).map(([key, diagram]) => (
                <MenuItem key={key} value={key}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box sx={{ mr: 2, color: diagram.color }}>
                      {diagram.icon}
                    </Box>
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        {diagram.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {diagram.description}
                      </Typography>
                    </Box>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Chip
              label={`Endpoint: /api/${diagramTypes[selectedDiagram].endpoint}/generate`}
              size="small"
              variant="outlined"
            />
            <Chip
              label={`Sintaxis: ${diagramTypes[selectedDiagram].mermaidPrefix}`}
              size="small"
              color="primary"
              variant="outlined"
            />
          </Box>
        </CardContent>
      </Card>

      {/* Carga de Archivos */}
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
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <CloudUploadIcon sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Archivos de Especificación
            </Typography>
          </Box>

          <Card
            sx={{
              border: `2px dashed ${alpha(theme.palette.primary.main, 0.3)}`,
              borderRadius: 2,
              p: 4,
              textAlign: 'center',
              transition: 'all 0.3s ease-in-out',
              cursor: 'pointer',
              background: isDarkMode
                ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`
                : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
              '&:hover': {
                borderColor: theme.palette.primary.main,
                transform: 'translateY(-2px)',
                boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.15)}`
              }
            }}
            onClick={() => fileInputRef.current?.click()}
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
              Seleccionar Archivos de Documentación
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 600, mx: 'auto' }}>
              Arrastra archivos o haz clic para seleccionar especificaciones, documentación técnica o requerimientos
            </Typography>
            
            <Button
              variant="contained"
              component="span"
              startIcon={<UploadIcon />}
              size="large"
              sx={{ borderRadius: 2 }}
            >
              Explorar Archivos
            </Button>
            
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              Formatos soportados: PDF, Markdown (.md), Texto (.txt)
            </Typography>
          </Card>

          {/* Lista de archivos seleccionados */}
          {files.length > 0 && (
            <Card
              variant="outlined"
              sx={{ 
                mt: 3,
                borderRadius: 2,
                border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <DescriptionIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Archivos Seleccionados
                    </Typography>
                    <Chip 
                      label={`${files.length} archivo${files.length !== 1 ? 's' : ''}`}
                      size="small"
                      color="primary"
                      variant="outlined"
                      sx={{ ml: 2 }}
                    />
                  </Box>
                </Box>
                <Stack direction="row" spacing={1} flexWrap="wrap">
                  {files.map((file, index) => (
                    <Chip
                      key={index}
                      label={file.name}
                      onDelete={() => removeFile(index)}
                      deleteIcon={<DeleteIcon />}
                      variant="outlined"
                      sx={{ mb: 1 }}
                    />
                  ))}
                </Stack>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      {/* Información Técnica Adicional */}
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
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <CodeIcon sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Información Técnica Adicional
            </Typography>
          </Box>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Proporciona detalles técnicos específicos, arquitectura, tecnologías, o cualquier información que complemente las especificaciones del diagrama.
          </Typography>

          <TextField
            fullWidth
            multiline
            rows={6}
            value={additionalText}
            onChange={(e) => setAdditionalText(e.target.value)}
            placeholder={diagramTypes[selectedDiagram].placeholder}
            variant="outlined"
            sx={{ 
              '& .MuiInputBase-input': {
                fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
                fontSize: '14px'
              }
            }}
          />
          
          {additionalText.trim() && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              Caracteres: {additionalText.length}
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Botón Generar */}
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
        <CardContent sx={{ p: 4 }}>
          <Button
            variant="contained"
            color="primary"
            size="large"
            onClick={generateDiagram}
            disabled={isProcessing || (files.length === 0 && !additionalText.trim())}
            startIcon={isProcessing ? <CircularProgress size={20} color="inherit" /> : <TimelineIcon />}
            fullWidth
            sx={{
              py: 2,
              borderRadius: 2,
              fontSize: '1.1rem',
              fontWeight: 600
            }}
          >
            {isProcessing 
              ? 'Generando diagrama...' 
              : `Generar ${diagramTypes[selectedDiagram].name}`
            }
          </Button>
        </CardContent>
      </Card>

      {/* Notificaciones */}
      {notification.open && (
        <Alert 
          severity={notification.severity} 
          sx={{ 
            mb: 3, 
            borderRadius: 2,
            position: 'fixed',
            bottom: 20,
            right: 20,
            zIndex: 1000
          }}
          onClose={() => setNotification(prev => ({ ...prev, open: false }))}
        >
          {notification.message}
        </Alert>
      )}

      {/* Resultados */}
      {mermaidResult && (
        <Grid container spacing={4}>
          {/* Panel izquierdo: Código */}
          <Grid item xs={12} lg={6}>
            <Card
              sx={{
                background: isDarkMode
                  ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
                  : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
                border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                borderRadius: 2
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <Box
                    sx={{
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      borderRadius: 2,
                      p: 2,
                      mr: 3
                    }}
                  >
                    <CodeIcon sx={{ fontSize: 32, color: 'primary.main' }} />
                  </Box>
                  <Typography variant="h5" sx={{ fontWeight: 600 }}>
                    Código Mermaid
                  </Typography>
                </Box>

                <TextField
                  fullWidth
                  multiline
                  rows={20}
                  value={mermaidResult}
                  InputProps={{
                    readOnly: true,
                  }}
                  variant="outlined"
                  sx={{
                    '& .MuiInputBase-input': {
                      fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
                      fontSize: '13px',
                      backgroundColor: isDarkMode ? '#1e1e1e' : '#f9f9f9'
                    }
                  }}
                />

                <Stack direction="row" spacing={1} sx={{ mt: 3 }} flexWrap="wrap">
                  <Button
                    variant="outlined"
                    startIcon={<ContentCopyIcon />}
                    onClick={copyToClipboard}
                    size="small"
                  >
                    Copiar
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<DownloadIcon />}
                    onClick={downloadMermaid}
                    size="small"
                  >
                    Descargar
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<LaunchIcon />}
                    onClick={openInMermaidLive}
                    size="small"
                  >
                    Abrir en Mermaid Live
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Panel derecho: Vista Previa */}
          <Grid item xs={12} lg={6}>
            <Card
              sx={{
                background: isDarkMode
                  ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
                  : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
                border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                borderRadius: 2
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
                      <VisibilityIcon sx={{ fontSize: 32, color: 'success.main' }} />
                    </Box>
                    <Typography variant="h5" sx={{ fontWeight: 600 }}>
                      Vista Previa del Diagrama
                    </Typography>
                  </Box>
                  <IconButton
                    onClick={clearResults}
                    color="error"
                    size="small"
                  >
                    <ClearIcon />
                  </IconButton>
                </Box>

                <Divider sx={{ mb: 3 }} />

                {mermaidError && (
                  <Alert 
                    severity="error" 
                    sx={{ mb: 3, borderRadius: 2 }}
                  >
                    <Typography variant="body2">
                      <strong>Error de sintaxis Mermaid:</strong><br/>
                      {mermaidError}
                    </Typography>
                  </Alert>
                )}

                <Card
                  variant="outlined"
                  sx={{
                    p: 3,
                    minHeight: '400px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isDarkMode ? '#1a1a1a' : '#fafafa',
                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    borderRadius: 2,
                    overflow: 'auto'
                  }}
                >
                  <div 
                    ref={mermaidRef} 
                    style={{ 
                      width: '100%', 
                      textAlign: 'center',
                      minHeight: '300px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {!mermaidResult && (
                      <Typography 
                        variant="body2" 
                        color="text.secondary" 
                        sx={{ fontStyle: 'italic' }}
                      >
                        El diagrama se mostrará aquí una vez generado
                      </Typography>
                    )}
                  </div>
                </Card>

                <Box sx={{ mt: 3, textAlign: 'center' }}>
                  <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap">
                    <Chip
                      icon={React.cloneElement(diagramTypes[selectedDiagram].icon, { sx: { fontSize: 18 } })}
                      label={diagramTypes[selectedDiagram].name}
                      color="primary"
                      variant="outlined"
                    />
                    <Chip
                      label={`Sintaxis: ${diagramTypes[selectedDiagram].mermaidPrefix}`}
                      variant="outlined"
                      size="small"
                    />
                    {mermaidResult && (
                      <Chip
                        label={`${mermaidResult.split('\n').length} líneas`}
                        color="success"
                        variant="outlined"
                        size="small"
                      />
                    )}
                  </Stack>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Información sobre tipos de diagramas */}
      {!mermaidResult && (
        <Card
          sx={{
            background: isDarkMode
              ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
              : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
            border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            borderRadius: 2
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <TimelineIcon sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                Tipos de Diagramas Disponibles
              </Typography>
            </Box>

            <Grid container spacing={3}>
              {Object.entries(diagramTypes).map(([key, diagram]) => (
                <Grid item xs={12} sm={6} md={4} key={key}>
                  <Card
                    variant="outlined"
                    sx={{
                      height: '100%',
                      transition: 'all 0.3s ease-in-out',
                      cursor: 'pointer',
                      border: selectedDiagram === key 
                        ? `2px solid ${diagram.color}`
                        : `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: `0 8px 25px ${alpha(diagram.color, 0.15)}`,
                        border: `2px solid ${diagram.color}`
                      }
                    }}
                    onClick={() => setSelectedDiagram(key)}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Box
                          sx={{
                            bgcolor: alpha(diagram.color, 0.1),
                            borderRadius: '50%',
                            p: 1.5,
                            mr: 2
                          }}
                        >
                          {React.cloneElement(diagram.icon, { 
                            sx: { fontSize: 24, color: diagram.color } 
                          })}
                        </Box>
                        <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1rem' }}>
                          {diagram.name}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {diagram.description}
                      </Typography>
                      <Chip
                        label={diagram.mermaidPrefix}
                        size="small"
                        variant="outlined"
                        sx={{ 
                          fontSize: '0.75rem',
                          borderColor: alpha(diagram.color, 0.3),
                          color: diagram.color
                        }}
                      />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Box sx={{ mt: 4, p: 3, backgroundColor: alpha(theme.palette.info.main, 0.05), borderRadius: 2 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                <strong>Cómo usar el generador:</strong>
              </Typography>
              <Typography variant="body2" color="text.secondary" component="div">
                1. Selecciona el tipo de diagrama que necesitas<br/>
                2. Carga archivos de especificación (PDF, Markdown, TXT) o ingresa información técnica<br/>
                3. El sistema analiza el contenido y genera código Mermaid automáticamente<br/>
                4. Visualiza el diagrama y exporta o edita según tus necesidades
              </Typography>
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default GeneradorDiagramasMermaid;