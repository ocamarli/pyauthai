/**
 * LegadoMain.jsx - CORREGIDO
 * Componente principal que integra GraphVisualizer, ProjectUploader y QueryInterface
 * Diseño con tabs y estado compartido entre componentes
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Tabs,
  Tab,
  Typography,
  AppBar,
  Toolbar,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  Snackbar
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  AccountTree as GraphIcon,
  Psychology as QueryIcon,
  Refresh as RefreshIcon,
  Info as InfoIcon
} from '@mui/icons-material';

import GraphVisualizer from './GrahpVisualizer';
import ProjectUploader from './ProjectUploader';
import QueryInterfaces from './QueryInterfaces'; // CORREGIDO: era QueryInterfacess

const LegadoMain = () => {
  // Estado principal
  const [activeTab, setActiveTab] = useState(0);
  const [currentProject, setCurrentProject] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'info' });
  const [backendStatus, setBackendStatus] = useState(null);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  // Verificar estado del backend al montar
  useEffect(() => {
    checkBackendHealth();
  }, []);

  const checkBackendHealth = async () => {
    try {
      const response = await fetch(`${API_URL}/legacy-graph/health`);
      const data = await response.json();
      setBackendStatus(data);
    } catch (error) {
      console.error('Error verificando backend:', error);
      setBackendStatus({ status: 'error', error: error.message });
    }
  };

  // Handlers
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleUploadComplete = (result) => {
    setCurrentProject(result.project_name);
    setNotification({
      open: true,
      message: `✅ Proyecto "${result.project_name}" indexado exitosamente`,
      severity: 'success'
    });
    
    // Cambiar automáticamente a la vista de visualización
    setTimeout(() => {
      setActiveTab(2);
    }, 1500);
  };

  const handleUploadError = (error) => {
    setNotification({
      open: true,
      message: `❌ Error: ${error.message || 'Error al subir proyecto'}`,
      severity: 'error'
    });
  };

  const handleNodeClick = (node) => {
    setSelectedNode(node);
    console.log('Nodo seleccionado:', node);
  };

  const handleEntitySelect = (entity) => {
    setSelectedNode(entity);
    // Cambiar a tab de visualización si hay un proyecto
    if (currentProject) {
      setActiveTab(2);
    }
  };

  const handleCloseNotification = () => {
    setNotification({ ...notification, open: false });
  };

  const handleRefresh = () => {
    checkBackendHealth();
    setNotification({
      open: true,
      message: 'Estado actualizado',
      severity: 'info'
    });
  };

  // Determinar color del estado
  const getStatusColor = () => {
    if (!backendStatus) return 'default';
    if (backendStatus.status === 'healthy') return 'success';
    if (backendStatus.status === 'degraded') return 'warning';
    return 'error';
  };

  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      minHeight: '100vh',
      bgcolor: 'background.default'
    }}>
      {/* Header */}
      <AppBar position="static" elevation={2}>
        <Toolbar>
          <GraphIcon sx={{ mr: 2, fontSize: 32 }} /> {/* CORREGIDO: era AccountTree */}
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Legacy Code Graph - Análisis Inteligente de Código
          </Typography>
          
          {/* Proyecto actual */}
          {currentProject && (
            <Chip
              label={`Proyecto: ${currentProject}`}
              color="secondary"
              sx={{ mr: 2 }}
              onDelete={() => setCurrentProject(null)}
            />
          )}
          
          {/* Estado del backend */}
          <Tooltip title="Estado del backend">
            <Chip
              label={backendStatus?.status || 'Verificando...'}
              color={getStatusColor()}
              size="small"
              sx={{ mr: 1 }}
            />
          </Tooltip>
          
          {/* Botón refresh */}
          <Tooltip title="Actualizar estado">
            <IconButton color="inherit" onClick={handleRefresh}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          
          {/* Info */}
          <Tooltip title="Información">
            <IconButton color="inherit">
              <InfoIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      {/* Alerta si el backend no está disponible */}
      {backendStatus?.status === 'error' && (
        <Alert severity="error" sx={{ m: 2 }}>
          No se puede conectar con el backend. Verifica que esté corriendo en {API_URL}
        </Alert>
      )}

      {/* Tabs Navigation */}
      <Paper elevation={1} sx={{ borderRadius: 0 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          centered
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab
            icon={<UploadIcon />}
            label="Subir Proyecto"
            iconPosition="start"
            sx={{ minHeight: 64 }}
          />
          <Tab
            icon={<QueryIcon />}
            label="Consultar Grafo"
            iconPosition="start"
            sx={{ minHeight: 64 }}
          />
          <Tab
            icon={<GraphIcon />}
            label="Visualizar Grafo"
            iconPosition="start"
            sx={{ minHeight: 64 }}
            disabled={!currentProject}
          />
        </Tabs>
      </Paper>

      {/* Main Content */}
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {/* Tab 0: Subir Proyecto */}
        {activeTab === 0 && (
          <Container maxWidth="lg" sx={{ py: 4 }}>
            <ProjectUploader
              onUploadComplete={handleUploadComplete}
              onError={handleUploadError}
            />
          </Container>
        )}

        {/* Tab 1: Consultar Grafo */}
        {activeTab === 1 && (
          <Container maxWidth="xl" sx={{ py: 4 }}>
            <QueryInterfaces
              projectName={currentProject}
              onEntitySelect={handleEntitySelect}
            />
          </Container>
        )}

        {/* Tab 2: Visualizar Grafo */}
        {activeTab === 2 && (
          <Box sx={{ height: 'calc(100vh - 200px)', p: 2 }}>
            {currentProject ? (
              <GraphVisualizer
                projectName={currentProject}
                onNodeClick={handleNodeClick}
              />
            ) : (
              <Paper 
                sx={{ 
                  display: 'flex', 
                  flexDirection: 'column',
                  alignItems: 'center', 
                  justifyContent: 'center',
                  height: '100%',
                  p: 4
                }}
              >
                <GraphIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" gutterBottom color="text.secondary">
                  No hay proyecto seleccionado
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Sube un proyecto primero para visualizar su grafo de conocimiento
                </Typography>
              </Paper>
            )}
          </Box>
        )}
      </Box>

      {/* Footer */}
      <Paper
        component="footer"
        elevation={3}
        sx={{
          py: 2,
          px: 3,
          mt: 'auto',
          bgcolor: 'background.paper',
          borderTop: 1,
          borderColor: 'divider'
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Legacy Code Graph System v1.0 - Powered by LightRAG, Neo4j & Azure OpenAI
          </Typography>
          {backendStatus && (
            <Typography variant="caption" color="text.secondary">
              Backend: {backendStatus.status} | 
              Neo4j: {backendStatus.components?.neo4j_connector ? '✓' : '✗'} | 
              LightRAG: {backendStatus.components?.graph_manager ? '✓' : '✗'}
            </Typography>
          )}
        </Box>
      </Paper>

      {/* Notificaciones */}
      <Snackbar
        open={notification.open}
        autoHideDuration={6000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseNotification} 
          severity={notification.severity}
          variant="filled"
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default LegadoMain;