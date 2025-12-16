import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Tabs,
  Tab,
  Card,
  useTheme,
  alpha,
  Chip
} from '@mui/material';
import {
  LibraryBooks as LibraryBooksIcon,
  Code as CodeIcon,
  Chat as ChatIcon,
  Dashboard as DashboardIcon
} from '@mui/icons-material';

// Importar componentes
import FuentesConocimiento from './FuentesConocimiento';
import ProyectosAnalisis from './ProyectosAnalisis';
import ChatConocimiento from './ChatConocimiento';
import DashboardConocimiento from './DashboardConocimiento';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ py: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `tab-${index}`,
    'aria-controls': `tabpanel-${index}`,
  };
}

const BaseConocimiento = () => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  const [tabValue, setTabValue] = useState(0);
  const [stats, setStats] = useState({
    sources: 0,
    projects: 0,
    chunks: 0,
    codeExamples: 0
  });

  const API_BASE_URL = 'http://127.0.0.1:5000';

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // ✅ CORREGIDO: Cargar estadísticas del BACKEND
  const loadStats = async () => {
    try {
      console.log('📊 [STATS] Cargando desde backend...');
      
      // Obtener fuentes del backend
      const sourcesResponse = await fetch(`${API_BASE_URL}/api/v1/base-conocimiento`);
      const sourcesData = await sourcesResponse.json();
      const sources = sourcesData.success ? sourcesData.items : [];
      
      // Obtener proyectos del backend (si existe el endpoint)
      let projects = [];
      try {
        const projectsResponse = await fetch(`${API_BASE_URL}/api/v1/proyectos`);
        const projectsData = await projectsResponse.json();
        projects = projectsData.success ? projectsData.items : [];
      } catch (error) {
        console.warn('⚠️ [STATS] Endpoint de proyectos no disponible');
        // Fallback a localStorage solo para proyectos
        const savedProjects = localStorage.getItem('base-conocimiento-projects');
        projects = savedProjects ? JSON.parse(savedProjects) : [];
      }
      
      // Calcular estadísticas
      const totalSources = sources.length;
      const totalProjects = projects.length;
      const totalChunks = sources.reduce((sum, source) => sum + (source.chunks || 0), 0);
      const totalCodeExamples = sources.reduce((sum, source) => {
        if (source.type === 'code' || source.type === 'api') {
          return sum + Math.floor((source.chunks || 0) * 0.3);
        }
        return sum + Math.floor((source.chunks || 0) * 0.1);
      }, 0);
      
      setStats({
        sources: totalSources,
        projects: totalProjects,
        chunks: totalChunks,
        codeExamples: totalCodeExamples
      });
      
      console.log('✅ [STATS] Actualizadas:', {
        sources: totalSources,
        projects: totalProjects,
        chunks: totalChunks,
        codeExamples: totalCodeExamples
      });
    } catch (error) {
      console.error('❌ [STATS] Error:', error);
    }
  };

  useEffect(() => {
    // Carga inicial
    loadStats();
    
    // ✅ Escuchar eventos personalizados cuando cambien las fuentes
    const handleSourcesUpdated = () => {
      console.log('🔄 [STATS] Fuentes actualizadas, recargando...');
      loadStats();
    };
    
    window.addEventListener('sources-updated', handleSourcesUpdated);
    
    // ✅ Polling cada 5 segundos como respaldo
    const interval = setInterval(loadStats, 5000);
    
    return () => {
      window.removeEventListener('sources-updated', handleSourcesUpdated);
      clearInterval(interval);
    };
  }, []);

  const tabs = [
    {
      label: 'Dashboard',
      icon: <DashboardIcon />,
      component: <DashboardConocimiento stats={stats} onStatsUpdate={loadStats} />
    },
    {
      label: 'Fuentes de Conocimiento',
      icon: <LibraryBooksIcon />,
      component: <FuentesConocimiento onUpdate={loadStats} />,
      badge: stats.sources
    },
    {
      label: 'Proyectos de Código',
      icon: <CodeIcon />,
      component: <ProyectosAnalisis onUpdate={loadStats} />,
      badge: stats.projects
    },
    {
      label: 'Chat Inteligente',
      icon: <ChatIcon />,
      component: <ChatConocimiento onStatsUpdate={loadStats} />
    }
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: isDarkMode 
          ? `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
      }}
    >
      <Container maxWidth="xl" sx={{ py: 3 }}>
        {/* Header */}
        <Box mb={4}>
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
            Base de Conocimiento
          </Typography>
          <Typography
            variant="h6"
            color="text.secondary"
            sx={{ mb: 3 }}
          >
            Gestión inteligente de fuentes de conocimiento y análisis de proyectos
          </Typography>

          {/* Estadísticas rápidas */}
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Chip
              label={`${stats.sources} Fuentes`}
              color="primary"
              variant="outlined"
              size="small"
            />
            <Chip
              label={`${stats.projects} Proyectos`}
              color="secondary"
              variant="outlined"
              size="small"
            />
            <Chip
              label={`${stats.chunks} Chunks`}
              color="info"
              variant="outlined"
              size="small"
            />
            <Chip
              label={`${stats.codeExamples} Códigos`}
              color="success"
              variant="outlined"
              size="small"
            />
          </Box>
        </Box>

        {/* Tabs */}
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
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                '& .MuiTab-root': {
                  minHeight: 64,
                  textTransform: 'none',
                  fontSize: '0.9rem',
                  fontWeight: 500
                }
              }}
            >
              {tabs.map((tab, index) => (
                <Tab
                  key={index}
                  icon={tab.icon}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {tab.label}
                      {tab.badge > 0 && (
                        <Chip
                          label={tab.badge}
                          size="small"
                          color="primary"
                          sx={{ height: 20, fontSize: '0.7rem' }}
                        />
                      )}
                    </Box>
                  }
                  iconPosition="start"
                  {...a11yProps(index)}
                />
              ))}
            </Tabs>
          </Box>

          {/* Tab Content */}
          {tabs.map((tab, index) => (
            <TabPanel key={index} value={tabValue} index={index}>
              {tab.component}
            </TabPanel>
          ))}
        </Card>
      </Container>
    </Box>
  );
};

export default BaseConocimiento;