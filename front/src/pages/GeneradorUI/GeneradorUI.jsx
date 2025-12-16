import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Tabs,
  Tab,
  IconButton,
  Chip,
  Stack,
  Alert,
  CircularProgress,
  ToggleButton,
  ToggleButtonGroup
} from '@mui/material';
import {
  Brush as BrushIcon,
  Code as CodeIcon,
  Visibility as VisibilityIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  PhoneIphone as PhoneIcon,
  TabletMac as TabletIcon,
  DesktopMac as DesktopIcon
} from '@mui/icons-material';
import axios from 'axios';

const GeneradorUI = () => {
  // Estados principales
  const [prompt, setPrompt] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [generatedHTML, setGeneratedHTML] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [viewMode, setViewMode] = useState('desktop');
  const [componentsList, setComponentsList] = useState([]);
  
  // Referencias para iframes
  const desktopIframeRef = useRef(null);
  const tabletIframeRef = useRef(null);
  const mobileIframeRef = useRef(null);
  const previewIframeRef = useRef(null);

  // Dimensiones de los frames
  const frameSizes = {
    desktop: { width: 1200, height: 800, label: 'Desktop (1200px)' },
    tablet: { width: 768, height: 1024, label: 'Tablet (768px)' },
    mobile: { width: 375, height: 667, label: 'Mobile (375px)' }
  };

  // Renderizar HTML en todos los frames cuando cambia
  useEffect(() => {
    if (generatedHTML) {
      renderInFrames(generatedHTML);
    }
  }, [generatedHTML]);

  // Analizar prompt y generar HTML
  const handleAnalyze = async () => {
    if (!prompt.trim()) {
      setError('Por favor, describe la interfaz que quieres crear');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
      
      console.log('Enviando análisis al backend...');
      const response = await axios.post(`${API_BASE_URL}/api/generadorUI/analyze`, {
        prompt: prompt
      });

      console.log('Respuesta del análisis:', response.data);
      
      setAnalysis(response.data.analysis);
      
      // Extraer lista de componentes
      const components = response.data.canvas_components || [];
      setComponentsList(components.map(c => ({
        id: c.id,
        type: c.type,
        label: c.label || c.type
      })));
      
      // Generar el HTML inmediatamente después del análisis
      console.log('Generando HTML...');
      const htmlResponse = await axios.post(`${API_BASE_URL}/api/generadorUI/generate`, {
        analysis: response.data.analysis
      });

      console.log('HTML generado exitosamente');
      
      const htmlCode = htmlResponse.data.code.html;
      setGeneratedHTML(htmlCode);
      
      // Cambiar a la tab de frames
      setActiveTab(1);
      
    } catch (err) {
      console.error('Error completo:', err);
      setError(err.response?.data?.error || err.message || 'Error al generar la interfaz');
    } finally {
      setLoading(false);
    }
  };

  // Renderizar HTML en todos los frames
  const renderInFrames = (htmlCode) => {
    console.log('Renderizando HTML en frames...');
    
    // Pequeño delay para asegurar que los iframes están montados
    setTimeout(() => {
      if (desktopIframeRef.current) {
        console.log('Renderizando en desktop iframe');
        desktopIframeRef.current.srcdoc = htmlCode;
      }
      
      if (tabletIframeRef.current) {
        console.log('Renderizando en tablet iframe');
        tabletIframeRef.current.srcdoc = htmlCode;
      }
      
      if (mobileIframeRef.current) {
        console.log('Renderizando en mobile iframe');
        mobileIframeRef.current.srcdoc = htmlCode;
      }
      
      if (previewIframeRef.current) {
        console.log('Renderizando en preview iframe');
        previewIframeRef.current.srcdoc = htmlCode;
      }
    }, 100);
  };

  // Regenerar código
  const handleRegenerate = async () => {
    if (!analysis) return;
    
    setLoading(true);
    try {
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
      
      const response = await axios.post(`${API_BASE_URL}/api/generadorUI/generate`, {
        analysis: analysis
      });

      const htmlCode = response.data.code.html;
      setGeneratedHTML(htmlCode);
      
    } catch (err) {
      console.error('Error regenerando:', err);
      setError('Error al regenerar el código');
    } finally {
      setLoading(false);
    }
  };

  // Descargar HTML
  const handleDownload = () => {
    if (!generatedHTML) return;
    
    const blob = new Blob([generatedHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interfaz-${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Limpiar todo
  const handleClear = () => {
    setPrompt('');
    setAnalysis(null);
    setGeneratedHTML('');
    setError(null);
    setComponentsList([]);
    setActiveTab(0);
  };

  // Copiar código al portapapeles
  const handleCopyCode = () => {
    if (!generatedHTML) return;
    
    navigator.clipboard.writeText(generatedHTML).then(() => {
      alert('✅ Código copiado al portapapeles');
    }).catch(err => {
      console.error('Error copiando:', err);
      alert('❌ Error al copiar el código');
    });
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <BrushIcon sx={{ mr: 2, color: 'primary.main', fontSize: 40 }} />
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Generador de Interfaces UX/UI - Vista Multi-Frame
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Describe tu interfaz y visualízala en diferentes dispositivos simultáneamente
          </Typography>
        </Box>
      </Box>

      {/* Tabs principales */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={activeTab} onChange={(e, val) => setActiveTab(val)}>
          <Tab icon={<BrushIcon />} label="1. Describir" />
          <Tab icon={<DesktopIcon />} label="2. Frames Preview" disabled={!generatedHTML} />
          <Tab icon={<CodeIcon />} label="3. Código" disabled={!generatedHTML} />
          <Tab icon={<VisibilityIcon />} label="4. Preview Full" disabled={!generatedHTML} />
        </Tabs>
      </Paper>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* TAB 1: DESCRIBIR INTERFAZ */}
      <Box sx={{ display: activeTab === 0 ? 'block' : 'none' }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Describe la interfaz que quieres crear
              </Typography>
              
              <TextField
                fullWidth
                multiline
                rows={8}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ejemplo: Crea una landing page moderna para un producto SaaS con:
- Header azul oscuro con logo y navegación
- Hero section morado con título grande y botón verde
- 3 cards blancas con iconos y descripciones
- Formulario de contacto con campos y botón azul
- Footer gris oscuro con copyright"
                sx={{ mb: 3 }}
              />

              <Stack direction="row" spacing={2}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleAnalyze}
                  disabled={loading || !prompt.trim()}
                  startIcon={loading ? <CircularProgress size={20} /> : <BrushIcon />}
                >
                  {loading ? 'Generando...' : 'Generar Interfaz'}
                </Button>

                <Button
                  variant="outlined"
                  onClick={handleClear}
                  startIcon={<RefreshIcon />}
                  disabled={loading}
                >
                  Limpiar
                </Button>
              </Stack>

              {loading && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  <CircularProgress size={20} sx={{ mr: 2 }} />
                  Generando tu interfaz... esto puede tomar unos segundos.
                </Alert>
              )}
            </Paper>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  💡 Ejemplos Rápidos
                </Typography>
                <Stack spacing={1}>
                  <Chip 
                    label="Landing Page SaaS"
                    onClick={() => setPrompt('Crea una landing page moderna para SaaS con header azul oscuro, hero section morado con título "Transforma tu Negocio", 3 cards de características con iconos, y footer gris')}
                    clickable
                    color="primary"
                    variant="outlined"
                  />
                  <Chip 
                    label="Dashboard Admin"
                    onClick={() => setPrompt('Dashboard administrativo con header, 4 tarjetas de estadísticas con números grandes, tabla de usuarios con estados (activo/inactivo) y badges de colores')}
                    clickable
                    color="primary"
                    variant="outlined"
                  />
                  <Chip 
                    label="Página de Contacto"
                    onClick={() => setPrompt('Página de contacto profesional con header, formulario centrado (nombre, email, teléfono, mensaje) y botón azul de envío')}
                    clickable
                    color="primary"
                    variant="outlined"
                  />
                  <Chip 
                    label="Portfolio Creativo"
                    onClick={() => setPrompt('Portfolio personal con header transparente, sección hero con nombre, grid de 6 proyectos en cards, sección sobre mí y formulario de contacto')}
                    clickable
                    color="primary"
                    variant="outlined"
                  />
                </Stack>
              </CardContent>
            </Card>

            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  ✨ Características
                </Typography>
                <Typography variant="body2" gutterBottom>
                  ✓ Vista multi-dispositivo simultánea
                </Typography>
                <Typography variant="body2" gutterBottom>
                  ✓ HTML/CSS responsive automático
                </Typography>
                <Typography variant="body2" gutterBottom>
                  ✓ Componentes profesionales y modernos
                </Typography>
                <Typography variant="body2" gutterBottom>
                  ✓ Colores y tipografía de calidad
                </Typography>
                <Typography variant="body2" gutterBottom>
                  ✓ Código listo para producción
                </Typography>
                <Typography variant="body2">
                  ✓ Exportación y copia de código
                </Typography>
              </CardContent>
            </Card>

            {componentsList.length > 0 && (
              <Card sx={{ mt: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    📦 Componentes Generados
                  </Typography>
                  <Stack spacing={1}>
                    {componentsList.map((comp, idx) => (
                      <Chip
                        key={idx}
                        label={comp.label}
                        size="small"
                        color="default"
                      />
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            )}
          </Grid>
        </Grid>
      </Box>

      {/* TAB 2: FRAMES PREVIEW - SIEMPRE MONTADO */}
      <Box sx={{ display: activeTab === 1 ? 'block' : 'none' }}>
        {/* Controles superiores */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">
              Vista Multi-Frame - Responsive Preview
            </Typography>
            
            <Stack direction="row" spacing={2}>
              <Button
                variant="outlined"
                onClick={handleRegenerate}
                disabled={loading}
                startIcon={<RefreshIcon />}
              >
                Regenerar
              </Button>
              
              <Button
                variant="contained"
                onClick={handleDownload}
                startIcon={<DownloadIcon />}
              >
                Descargar HTML
              </Button>
            </Stack>
          </Box>
        </Paper>

        {/* Selector de vista */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(e, val) => val && setViewMode(val)}
            aria-label="view mode"
          >
            <ToggleButton value="desktop" aria-label="desktop">
              <DesktopIcon sx={{ mr: 1 }} />
              Desktop
            </ToggleButton>
            <ToggleButton value="tablet" aria-label="tablet">
              <TabletIcon sx={{ mr: 1 }} />
              Tablet
            </ToggleButton>
            <ToggleButton value="mobile" aria-label="mobile">
              <PhoneIcon sx={{ mr: 1 }} />
              Mobile
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {/* Vista Desktop */}
        <Box sx={{ display: viewMode === 'desktop' ? 'block' : 'none' }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <DesktopIcon sx={{ mr: 1 }} />
              {frameSizes.desktop.label}
            </Typography>
            <Box 
              sx={{ 
                border: '2px solid #E5E7EB',
                borderRadius: 2,
                overflow: 'auto',
                width: '100%',
                height: '800px',
                backgroundColor: '#F5F5F5'
              }}
            >
              <iframe
                ref={desktopIframeRef}
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  display: 'block'
                }}
                title="Desktop Preview"
                sandbox="allow-same-origin"
              />
            </Box>
          </Paper>
        </Box>

        {/* Vista Tablet */}
        <Box sx={{ display: viewMode === 'tablet' ? 'flex' : 'none', justifyContent: 'center' }}>
          <Paper sx={{ p: 3 }}>
            <Box>
              <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <TabletIcon sx={{ mr: 1 }} />
                {frameSizes.tablet.label}
              </Typography>
              <Box 
                sx={{ 
                  border: '2px solid #E5E7EB',
                  borderRadius: 2,
                  overflow: 'auto',
                  width: frameSizes.tablet.width,
                  height: frameSizes.tablet.height,
                  backgroundColor: '#F5F5F5',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                }}
              >
                <iframe
                  ref={tabletIframeRef}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    display: 'block'
                  }}
                  title="Tablet Preview"
                  sandbox="allow-same-origin"
                />
              </Box>
            </Box>
          </Paper>
        </Box>

        {/* Vista Mobile */}
        <Box sx={{ display: viewMode === 'mobile' ? 'flex' : 'none', justifyContent: 'center' }}>
          <Paper sx={{ p: 3 }}>
            <Box>
              <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <PhoneIcon sx={{ mr: 1 }} />
                {frameSizes.mobile.label}
              </Typography>
              <Box 
                sx={{ 
                  border: '2px solid #E5E7EB',
                  borderRadius: 3,
                  overflow: 'auto',
                  width: frameSizes.mobile.width,
                  height: frameSizes.mobile.height,
                  backgroundColor: '#F5F5F5',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
                }}
              >
                <iframe
                  ref={mobileIframeRef}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    display: 'block'
                  }}
                  title="Mobile Preview"
                  sandbox="allow-same-origin"
                />
              </Box>
            </Box>
          </Paper>
        </Box>

        {/* Información adicional */}
        <Alert severity="info" sx={{ mt: 3 }}>
          <strong>💡 Consejo:</strong> El HTML generado es completamente responsive. 
          Prueba cambiar entre los diferentes dispositivos para ver cómo se adapta automáticamente.
        </Alert>
      </Box>

      {/* TAB 3: CÓDIGO HTML/CSS */}
      <Box sx={{ display: activeTab === 2 ? 'block' : 'none' }}>
        <Paper sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6">
              Código HTML/CSS Generado
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                onClick={handleCopyCode}
                size="small"
              >
                📋 Copiar
              </Button>
              <Button
                variant="contained"
                onClick={handleDownload}
                startIcon={<DownloadIcon />}
                size="small"
              >
                Descargar
              </Button>
            </Stack>
          </Box>

          <Box
            component="pre"
            sx={{
              backgroundColor: '#1E293B',
              color: '#E2E8F0',
              p: 3,
              borderRadius: 2,
              overflow: 'auto',
              maxHeight: '700px',
              fontFamily: 'Consolas, Monaco, "Courier New", monospace',
              fontSize: '13px',
              lineHeight: 1.6,
              whiteSpace: 'pre-wrap',
              wordWrap: 'break-word'
            }}
          >
            {generatedHTML || 'No hay código generado'}
          </Box>

          <Alert severity="success" sx={{ mt: 2 }}>
            <strong>✅ Código listo para usar:</strong> Puedes copiar este código y pegarlo directamente en tu proyecto. 
            Es completamente funcional y responsive.
          </Alert>
        </Paper>
      </Box>

      {/* TAB 4: PREVIEW FULLSCREEN - SIEMPRE MONTADO */}
      <Box sx={{ display: activeTab === 3 ? 'block' : 'none' }}>
        <Paper sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6">
              Preview Completo
            </Typography>
            <Button
              variant="outlined"
              onClick={() => renderInFrames(generatedHTML)}
              startIcon={<RefreshIcon />}
            >
              Refrescar
            </Button>
          </Box>

          <Box
            sx={{
              border: '2px solid #E5E7EB',
              borderRadius: 2,
              overflow: 'auto',
              height: '800px',
              backgroundColor: '#F5F5F5'
            }}
          >
            <iframe
              ref={previewIframeRef}
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
                display: 'block'
              }}
              title="Full Preview"
              sandbox="allow-same-origin"
              srcdoc={generatedHTML}
            />
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default GeneradorUI;