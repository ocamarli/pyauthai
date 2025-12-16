import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  useTheme,
  alpha,
  IconButton,
  Chip,
  LinearProgress,
  Button,
  Alert
} from '@mui/material';
import {
  LibraryBooks as LibraryBooksIcon,
  Code as CodeIcon,
  Storage as StorageIcon,
  Psychology as PsychologyIcon,
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
  Speed as SpeedIcon
} from '@mui/icons-material';

const DashboardConocimiento = ({ stats, onStatsUpdate }) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  const [systemStatus, setSystemStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadSystemStatus = async () => {
    setLoading(true);
    try {
      // Simular estado del sistema usando localStorage
      const savedSources = localStorage.getItem('base-conocimiento-sources');
      const sources = savedSources ? JSON.parse(savedSources) : [];
      
      const mockStatus = {
        version: '2.1.0',
        timestamp: new Date().toISOString(),
        services: {
          embedding_service: {
            enabled: true,
            provider: 'OpenAI'
          },
          ai_chat_service: {
            enabled: true,
            provider: 'Azure OpenAI'
          },
          document_processor: true,
          search_service: true
        },
        database_stats: {
          total_documents: sources.length,
          total_chunks: sources.reduce((sum, s) => sum + (s.chunks || 0), 0),
          last_updated: sources.length > 0 ? sources[0].updatedAt : new Date().toISOString()
        }
      };
      
      setSystemStatus(mockStatus);
    } catch (error) {
      console.error('Error loading system status:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSystemStatus();
  }, []);

  const handleRefresh = () => {
    loadSystemStatus();
    onStatsUpdate();
  };

  // Tarjetas de estadísticas principales
  const statCards = [
    {
      title: 'Fuentes de Conocimiento',
      value: stats.sources,
      icon: <LibraryBooksIcon sx={{ fontSize: 40 }} />,
      color: theme.palette.primary.main,
      description: 'URLs y documentos procesados'
    },
    {
      title: 'Proyectos Analizados',
      value: stats.projects,
      icon: <CodeIcon sx={{ fontSize: 40 }} />,
      color: theme.palette.secondary.main,
      description: 'Proyectos de código cargados'
    },
    {
      title: 'Chunks de Contenido',
      value: stats.chunks,
      icon: <StorageIcon sx={{ fontSize: 40 }} />,
      color: theme.palette.info.main,
      description: 'Fragmentos de documentación'
    },
    {
      title: 'Ejemplos de Código',
      value: stats.codeExamples,
      icon: <PsychologyIcon sx={{ fontSize: 40 }} />,
      color: theme.palette.success.main,
      description: 'Código extraído y analizado'
    }
  ];

  const StatCard = ({ title, value, icon, color, description }) => (
    <Card
      sx={{
        height: '100%',
        background: isDarkMode
          ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(color, 0.1)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(color, 0.05)} 100%)`,
        border: `1px solid ${alpha(color, 0.2)}`,
        transition: 'all 0.3s ease-in-out',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: `0 8px 25px ${alpha(color, 0.2)}`,
          border: `1px solid ${alpha(color, 0.4)}`
        }
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Box sx={{ color: color, mr: 2 }}>
            {icon}
          </Box>
          <Box>
            <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: color }}>
              {value.toLocaleString()}
            </Typography>
            <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
              {title}
            </Typography>
          </Box>
        </Box>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      </CardContent>
    </Card>
  );

  const ServiceStatus = ({ name, status, description }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 1 }}>
      <Box>
        <Typography variant="body1" sx={{ fontWeight: 500 }}>
          {name}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      </Box>
      <Chip
        label={status ? 'Activo' : 'Inactivo'}
        color={status ? 'success' : 'error'}
        size="small"
        variant="outlined"
      />
    </Box>
  );

  return (
    <Box>
      {/* Header con botón de refresh */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Dashboard del Sistema
        </Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={handleRefresh}
          disabled={loading}
        >
          Actualizar
        </Button>
      </Box>

      {loading && <LinearProgress sx={{ mb: 2 }} />}

      {/* Estadísticas principales */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <StatCard {...stat} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Estado de servicios */}
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              background: isDarkMode
                ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
                : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
              border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
            }}
          >
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <SpeedIcon />
                Estado de Servicios
              </Typography>
              
              {systemStatus && (
                <Box>
                  <ServiceStatus
                    name="Servicio de Embeddings"
                    status={systemStatus.services?.embedding_service?.enabled}
                    description={`Proveedor: ${systemStatus.services?.embedding_service?.provider || 'N/A'}`}
                  />
                  <ServiceStatus
                    name="Chat con IA"
                    status={systemStatus.services?.ai_chat_service?.enabled}
                    description="Azure OpenAI para conversaciones"
                  />
                  <ServiceStatus
                    name="Procesador de Documentos"
                    status={systemStatus.services?.document_processor}
                    description="Extracción de contenido de URLs"
                  />
                  <ServiceStatus
                    name="Motor de Búsqueda"
                    status={systemStatus.services?.search_service}
                    description="Búsqueda híbrida en la base de conocimiento"
                  />
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Información del sistema */}
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              background: isDarkMode
                ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.secondary.main, 0.1)} 100%)`
                : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.secondary.main, 0.02)} 100%)`,
              border: `1px solid ${alpha(theme.palette.secondary.main, 0.1)}`
            }}
          >
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TrendingUpIcon />
                Información del Sistema
              </Typography>
              
              {systemStatus && (
                <Box>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Versión del Sistema
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {systemStatus.version}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Última Actualización
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {new Date(systemStatus.timestamp).toLocaleString()}
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Total de Elementos
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {(stats.sources + stats.projects + stats.chunks + stats.codeExamples).toLocaleString()} elementos
                    </Typography>
                  </Box>

                  {/* Estado general del sistema */}
                  <Alert 
                    severity={
                      systemStatus.services?.embedding_service?.enabled && 
                      systemStatus.services?.ai_chat_service?.enabled 
                        ? "success" 
                        : "warning"
                    }
                    sx={{ mt: 2 }}
                  >
                    {systemStatus.services?.embedding_service?.enabled && 
                     systemStatus.services?.ai_chat_service?.enabled
                      ? "Todos los servicios están operativos"
                      : "Algunos servicios están en modo degradado"
                    }
                  </Alert>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Acciones rápidas */}
      <Grid container spacing={2} sx={{ mt: 3 }}>
        <Grid item xs={12}>
          <Card
            sx={{
              background: isDarkMode
                ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.info.main, 0.1)} 100%)`
                : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.info.main, 0.02)} 100%)`,
              border: `1px solid ${alpha(theme.palette.info.main, 0.1)}`
            }}
          >
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Acciones Rápidas
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Gestiona tu base de conocimiento de manera eficiente
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="outlined"
                  startIcon={<LibraryBooksIcon />}
                  href="#fuentes"
                  size="small"
                >
                  Agregar Fuente
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<CodeIcon />}
                  href="#proyectos"
                  size="small"
                >
                  Subir Proyecto
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<PsychologyIcon />}
                  href="#chat"
                  size="small"
                >
                  Iniciar Chat
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardConocimiento;