import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Stepper,
  Step,
  StepLabel,
  Alert,
  Snackbar,
  Fade,
  Chip,
  Button,
  useTheme,
  alpha,
  LinearProgress,
  IconButton
} from '@mui/material';
import {
  Storage as DatabaseIcon,
  Check as CheckIcon,
  Info as InfoIcon,
  LinkOff as DisconnectIcon,
  Refresh as RefreshIcon,
  Speed as PerformanceIcon,
  Security as SecurityIcon,
  Timeline as TimelineIcon
} from '@mui/icons-material';
import { DatabaseSelector } from './components/DatabaseSelector';
import { DatabaseConnection } from './components/DatabaseConnection';
import { DatabaseSchema } from './components/DatabaseSchema';
import { DatabaseChat } from './components/DatabaseChat';

// API Service para Database Intelligence
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';

const databaseService = {
  getAvailableDatabases: async () => {
    const response = await fetch(`${API_BASE_URL}/api/database/available`);
    return response.json();
  },
  
  testConnection: async (config) => {
    const response = await fetch(`${API_BASE_URL}/api/database/test-connection`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });
    return response.json();
  },
  
  connect: async (config) => {
    const response = await fetch(`${API_BASE_URL}/api/database/connect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });
    return response.json();
  },
  
  getConnectionStatus: async () => {
    const response = await fetch(`${API_BASE_URL}/api/database/status`);
    return response.json();
  },
  
  getSchema: async () => {
    const response = await fetch(`${API_BASE_URL}/api/database/schema`);
    return response.json();
  },
  
  disconnect: async () => {
    const response = await fetch(`${API_BASE_URL}/api/database/disconnect`, {
      method: 'POST'
    });
    return response.json();
  },
  
  chatWithDatabase: async (chatRequest) => {
    const response = await fetch(`${API_BASE_URL}/api/database/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(chatRequest)
    });
    return response.json();
  }
};

const steps = [
  'Seleccionar Base de Datos',
  'Configurar Conexión', 
  'Conectar y Explorar',
  'Chat con Base de Datos'
];

export const DatabaseIntelligencePage = () => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  
  // Step management
  const [activeStep, setActiveStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState(new Set());
  
  // Database state
  const [availableDatabases, setAvailableDatabases] = useState([]);
  const [selectedDbType, setSelectedDbType] = useState('');
  const [connectionConfig, setConnectionConfig] = useState({});
  const [connectionStatus, setConnectionStatus] = useState({ connected: false });
  const [schemaInfo, setSchemaInfo] = useState(null);
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // Optimized callbacks
  const showSnackbar = useCallback((message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const closeSnackbar = useCallback(() => {
    setSnackbar(prev => ({ ...prev, open: false }));
  }, []);

  // Load available databases on mount
  useEffect(() => {
    loadAvailableDatabases();
    checkConnectionStatus();
  }, []);

  const loadAvailableDatabases = useCallback(async () => {
    try {
      const response = await databaseService.getAvailableDatabases();
      if (response.success) {
        setAvailableDatabases(response.databases);
        console.log('📦 Available databases:', response.databases);
      }
    } catch (error) {
      console.error('Error loading databases:', error);
      showSnackbar('Error cargando bases de datos disponibles', 'error');
    }
  }, [showSnackbar]);

  const checkConnectionStatus = useCallback(async () => {
    try {
      const response = await databaseService.getConnectionStatus();
      if (response.success) {
        setConnectionStatus(response);
        if (response.connected) {
          setSelectedDbType(response.db_type);
          setActiveStep(2);
          setCompletedSteps(new Set([0, 1]));
          loadSchema();
        }
      }
    } catch (error) {
      console.error('Error checking connection status:', error);
    }
  }, []);

  const loadSchema = useCallback(async () => {
    try {
      setLoading(true);
      const response = await databaseService.getSchema();
      if (response.success) {
        setSchemaInfo(response.schema);
        console.log('📊 Schema loaded:', response.schema);
      } else {
        showSnackbar(`Error cargando esquema: ${response.error}`, 'error');
      }
    } catch (error) {
      console.error('Error loading schema:', error);
      showSnackbar('Error cargando esquema de base de datos', 'error');
    } finally {
      setLoading(false);
    }
  }, [showSnackbar]);

  const handleDatabaseSelect = useCallback((dbType) => {
    console.log('🎯 Database selected:', dbType);
    setSelectedDbType(dbType);
    setCompletedSteps(new Set([0]));
    setActiveStep(1);
  }, []);

  const handleConnectionSuccess = useCallback((config) => {
    console.log('✅ Connection successful:', config.db_type);
    setConnectionConfig(config);
    setConnectionStatus({ connected: true, db_type: config.db_type });
    setCompletedSteps(new Set([0, 1]));
    setActiveStep(2);
    loadSchema();
    showSnackbar(`¡Conectado a ${config.db_type} exitosamente!`, 'success');
  }, [loadSchema, showSnackbar]);

  const handleConnectionError = useCallback((error) => {
    console.error('❌ Connection failed:', error);
    showSnackbar(`Conexión falló: ${error}`, 'error');
  }, [showSnackbar]);

  const handleDisconnect = useCallback(async () => {
    try {
      setLoading(true);
      const response = await databaseService.disconnect();
      if (response.success) {
        setConnectionStatus({ connected: false });
        setSchemaInfo(null);
        setSelectedDbType('');
        setConnectionConfig({});
        setActiveStep(0);
        setCompletedSteps(new Set());
        showSnackbar('Desconectado exitosamente', 'info');
      } else {
        showSnackbar(`Error al desconectar: ${response.error}`, 'error');
      }
    } catch (error) {
      console.error('Error disconnecting:', error);
      showSnackbar('Error desconectando de la base de datos', 'error');
    } finally {
      setLoading(false);
    }
  }, [showSnackbar]);

  const handleStartChat = useCallback(() => {
    setCompletedSteps(new Set([0, 1, 2]));
    setActiveStep(3);
  }, []);

  const getStepIcon = useCallback((stepIndex) => {
    if (completedSteps.has(stepIndex)) {
      return <CheckIcon color="success" />;
    }
    if (stepIndex === activeStep) {
      return <InfoIcon color="primary" />;
    }
    return null;
  }, [activeStep, completedSteps]);

  const getDbTypeColor = useCallback((dbType) => {
    switch (dbType?.toLowerCase()) {
      case 'postgresql':
        return 'primary';
      case 'mysql':
        return 'warning';
      case 'sqlite':
        return 'info';
      case 'mongodb':
        return 'success';
      case 'redis':
        return 'error';
      default:
        return 'default';
    }
  }, []);

  const renderStepContent = useCallback(() => {
    switch (activeStep) {
      case 0:
        return (
          <DatabaseSelector
            availableDatabases={availableDatabases}
            selectedDbType={selectedDbType}
            onSelect={handleDatabaseSelect}
          />
        );
      
      case 1:
        return (
          <DatabaseConnection
            dbType={selectedDbType}
            onConnectionSuccess={handleConnectionSuccess}
            onConnectionError={handleConnectionError}
            loading={loading}
            setLoading={setLoading}
          />
        );
      
      case 2:
        return (
          <DatabaseSchema
            dbType={selectedDbType}
            schema={schemaInfo}
            loading={loading}
            onStartChat={handleStartChat}
            onDisconnect={handleDisconnect}
            onRefreshSchema={loadSchema}
          />
        );
      
      case 3:
        return (
          <DatabaseChat
            dbType={selectedDbType}
            schema={schemaInfo}
            onDisconnect={handleDisconnect}
          />
        );
      
      default:
        return null;
    }
  }, [activeStep, availableDatabases, selectedDbType, handleDatabaseSelect, handleConnectionSuccess, handleConnectionError, loading, schemaInfo, handleStartChat, handleDisconnect, loadSchema]);

  // Estadísticas de conexión (simuladas para mostrar el diseño)
  const connectionStats = useMemo(() => ({
    responseTime: connectionStatus.connected ? '25ms' : 'N/A',
    uptime: connectionStatus.connected ? '99.9%' : 'N/A',
    queries: connectionStatus.connected ? '1,247' : '0'
  }), [connectionStatus.connected]);

  const StatCard = ({ title, value, icon, color, description }) => (
    <Card
      sx={{
        height: '100%',
        background: isDarkMode
          ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
        border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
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
              {value}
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

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: isDarkMode 
          ? `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
      }}
    >
      {/* Header idéntico al estilo BaseConocimiento */}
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
          Database Intelligence
        </Typography>
        <Typography
          variant="h6"
          color="text.secondary"
          sx={{ mb: 3 }}
        >
          Conecta y chatea con IA sobre tus bases de datos
        </Typography>

        {/* Estadísticas rápidas como en BaseConocimiento */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 3 }}>
          {connectionStatus.connected && (
            <>
              <Chip
                label={`${connectionStatus.db_type}`}
                color={getDbTypeColor(connectionStatus.db_type)}
                variant="outlined"
                size="small"
              />
              <Chip
                label="Conectado"
                color="success"
                variant="outlined"
                size="small"
              />
              <Button
                variant="outlined"
                size="small"
                onClick={checkConnectionStatus}
                disabled={loading}
                startIcon={<RefreshIcon />}
                sx={{ ml: 'auto' }}
              >
                Actualizar
              </Button>
              <Button
                variant="outlined"
                color="error"
                size="small"
                onClick={handleDisconnect}
                disabled={loading}
                startIcon={<DisconnectIcon />}
              >
                Desconectar
              </Button>
            </>
          )}
        </Box>
      </Box>

      {/* Estadísticas con el estilo exacto de DashboardConocimiento */}
      {connectionStatus.connected && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={4}>
            <StatCard
              title="Tiempo de Respuesta"
              value={connectionStats.responseTime}
              icon={<PerformanceIcon sx={{ fontSize: 40 }} />}
              color={theme.palette.primary.main}
              description="Latencia de consultas"
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <StatCard
              title="Disponibilidad"
              value={connectionStats.uptime}
              icon={<SecurityIcon sx={{ fontSize: 40 }} />}
              color={theme.palette.success.main}
              description="Estado del servidor"
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <StatCard
              title="Consultas"
              value={connectionStats.queries}
              icon={<TimelineIcon sx={{ fontSize: 40 }} />}
              color={theme.palette.info.main}
              description="Queries ejecutadas"
            />
          </Grid>
        </Grid>
      )}

      {/* Card principal con el estilo exacto de BaseConocimiento */}
      <Card
        sx={{
          background: isDarkMode
            ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
            : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
          borderRadius: 2,
          overflow: 'hidden'
        }}
      >
        {/* Progress Stepper */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', p: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Proceso de Conexión
          </Typography>
          
          <Stepper activeStep={activeStep} alternativeLabel>
            {steps.map((label, index) => (
              <Step key={label} completed={completedSteps.has(index)}>
                <StepLabel 
                  icon={getStepIcon(index)}
                  sx={{
                    '& .MuiStepLabel-label': {
                      color: completedSteps.has(index) 
                        ? 'success.main' 
                        : index === activeStep 
                        ? 'primary.main' 
                        : 'text.secondary',
                      fontWeight: index === activeStep ? 600 : 400,
                      fontSize: '0.875rem'
                    }
                  }}
                >
                  {label}
                </StepLabel>
              </Step>
            ))}
          </Stepper>
          
          {loading && (
            <Box sx={{ mt: 3 }}>
              <LinearProgress sx={{ mb: 1 }} />
              <Typography variant="body2" color="text.secondary" align="center">
                Procesando...
              </Typography>
            </Box>
          )}
        </Box>

        {/* Tab Content con el mismo padding que BaseConocimiento */}
        <Box sx={{ py: 3, px: 3 }}>
          <Fade in={true} timeout={500}>
            <Box>
              {renderStepContent()}
            </Box>
          </Fade>
        </Box>
      </Card>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={closeSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default DatabaseIntelligencePage;