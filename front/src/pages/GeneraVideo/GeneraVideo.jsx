import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Paper,
  Grid,
  LinearProgress,
  Divider,
  IconButton
} from '@mui/material';
import { 
  Video, 
  Send, 
  CheckCircle, 
  AlertCircle, 
  Download, 
  ExternalLink 
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';

const GeneraVideo = () => {
  const theme = useTheme();
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [jobId, setJobId] = useState(null);
  const [jobStatus, setJobStatus] = useState(null);
  const [isPolling, setIsPolling] = useState(false);
  const [videoSettings, setVideoSettings] = useState({
    height: '1080',
    width: '1080',
    n_seconds: '5',
    n_variants: '1'
  });

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  // Función para verificar el estado del trabajo
  const checkJobStatus = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/video-status/${id}`);
      const data = await response.json();
      
      if (data.success) {
        const status = data.data.status;
        setJobStatus(status);
        
        if (status === 'completed') {
          setResult(data);
          setIsPolling(false);
          setLoading(false);
        } else if (status === 'failed') {
          setError(`Error en la generación: ${data.data.failure_reason || 'Error desconocido'}`);
          setIsPolling(false);
          setLoading(false);
        }
        // Si está 'preprocessing' o 'running', continúa el polling
      }
    } catch (err) {
      console.error('Error checking job status:', err);
    }
  };

  // Polling para verificar el estado
  React.useEffect(() => {
    let interval;
    if (isPolling && jobId) {
      interval = setInterval(() => {
        checkJobStatus(jobId);
      }, 3000); // Verificar cada 3 segundos
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPolling, jobId]);

  const handleSettingChange = (field, value) => {
    setVideoSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const generateVideo = async () => {
    if (!prompt.trim()) {
      setError('Por favor ingresa una descripción para el video');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setJobId(null);
    setJobStatus(null);
    setIsPolling(false);

    try {
      const response = await fetch(`${API_BASE_URL}/api/generate-video`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          ...videoSettings
        }),
      });

      const data = await response.json();

      if (data.success) {
        const id = data.data.id;
        const status = data.data.status;
        
        setJobId(id);
        setJobStatus(status);
        
        if (status === 'completed') {
          // Video ya completado
          setResult(data);
          setLoading(false);
        } else if (status === 'failed') {
          // Error en la generación
          setError(`Error en la generación: ${data.data.failure_reason || 'Error desconocido'}`);
          setLoading(false);
        } else {
          // Iniciar polling para estados como 'preprocessing' o 'running'
          setIsPolling(true);
        }
      } else {
        setError(data.message || 'Error al generar el video');
        setLoading(false);
      }
    } catch (err) {
      setError('Error de conexión. Verifica que el servidor esté ejecutándose.');
      console.error('Error:', err);
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      generateVideo();
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'failed': return 'error';
      case 'preprocessing': return 'info';
      case 'running': return 'warning';
      default: return 'default';
    }
  };

  const renderVideoPlayer = (generation, index) => (
    <Paper key={index} elevation={2} sx={{ p: 2, mb: 2 }}>
      {generation.url ? (
        <Box>
          <video 
            controls 
            style={{ 
              width: '100%', 
              maxWidth: '400px', 
              height: 'auto',
              borderRadius: theme.shape.borderRadius 
            }}
          >
            <source src={generation.url} type="video/mp4" />
            Tu navegador no soporta video HTML5.
          </video>
          
          <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<ExternalLink size={16} />}
              href={generation.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Abrir
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<Download size={16} />}
              href={generation.url}
              download={`sora-video-${index + 1}.mp4`}
            >
              Descargar
            </Button>
          </Box>
        </Box>
      ) : (
        <Typography color="text.secondary">
          Video {index + 1}: URL no disponible
        </Typography>
      )}
    </Paper>
  );

  return (
    <Box sx={{ maxWidth: 1000, mx: 'auto', p: 3 }}>
      <Card elevation={3}>
        <CardHeader
          avatar={
            <Box 
              sx={{ 
                p: 1, 
                borderRadius: '50%', 
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Video size={24} />
            </Box>
          }
          title={
            <Typography variant="h4" component="h1" fontWeight="bold">
              Generador de Videos Sora
            </Typography>
          }
          subheader={
            <Typography variant="subtitle1" color="text.secondary">
              Crea videos increíbles usando IA de última generación
            </Typography>
          }
        />
        
        <CardContent>
          {/* Campo de prompt */}
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Describe el video que quieres crear"
            placeholder="Ej: Un gato jugando en un jardín lleno de flores durante el atardecer"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
            sx={{ mb: 3 }}
            variant="outlined"
          />

          {/* Configuraciones del video */}
          <Typography variant="h6" gutterBottom sx={{ mt: 2, mb: 2 }}>
            Configuraciones del Video
          </Typography>
          
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Duración</InputLabel>
                <Select
                  value={videoSettings.n_seconds}
                  label="Duración"
                  onChange={(e) => handleSettingChange('n_seconds', e.target.value)}
                  disabled={loading}
                >
                  <MenuItem value="3">3 segundos</MenuItem>
                  <MenuItem value="5">5 segundos</MenuItem>
                  <MenuItem value="10">10 segundos</MenuItem>
                  <MenuItem value="15">15 segundos</MenuItem>
                  <MenuItem value="20">20 segundos</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Resolución</InputLabel>
                <Select
                  value={`${videoSettings.width}x${videoSettings.height}`}
                  label="Resolución"
                  onChange={(e) => {
                    const [width, height] = e.target.value.split('x');
                    handleSettingChange('width', width);
                    handleSettingChange('height', height);
                  }}
                  disabled={loading}
                >
                  <MenuItem value="720x720">720x720 (1:1)</MenuItem>
                  <MenuItem value="1080x1080">1080x1080 (1:1)</MenuItem>
                  <MenuItem value="1920x1080">1920x1080 (16:9)</MenuItem>
                  <MenuItem value="1080x1920">1080x1920 (9:16)</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Variantes</InputLabel>
                <Select
                  value={videoSettings.n_variants}
                  label="Variantes"
                  onChange={(e) => handleSettingChange('n_variants', e.target.value)}
                  disabled={loading}
                >
                  <MenuItem value="1">1 variante</MenuItem>
                  <MenuItem value="2">2 variantes</MenuItem>
                  <MenuItem value="3">3 variantes</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {/* Botón de generar */}
          <Button
            variant="contained"
            size="large"
            fullWidth
            onClick={generateVideo}
            disabled={loading || !prompt.trim()}
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Send size={20} />}
            sx={{ 
              mb: 3, 
              py: 1.5,
              background: loading ? undefined : `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              '&:hover': {
                background: loading ? undefined : `linear-gradient(45deg, ${theme.palette.primary.dark}, ${theme.palette.secondary.dark})`,
              }
            }}
          >
            {loading ? (
              jobStatus ? `Procesando (${jobStatus})...` : 'Generando Video...'
            ) : (
              'Generar Video'
            )}
          </Button>

          {/* Estado del trabajo en progreso */}
          {jobId && loading && (
            <Alert 
              severity="info" 
              sx={{ mb: 3 }}
              icon={<CircularProgress size={20} />}
            >
              <Box>
                <Typography variant="subtitle2" fontWeight="bold">
                  Procesando video...
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  <strong>ID:</strong> {jobId}
                </Typography>
                <Typography variant="body2">
                  <strong>Estado:</strong> {jobStatus || 'Iniciando...'}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  El proceso puede tomar varios minutos. No cierres esta ventana.
                </Typography>
                <LinearProgress sx={{ mt: 2 }} color="info" />
              </Box>
            </Alert>
          )}

          {/* Mensajes de error */}
          {error && (
            <Alert severity="error" icon={<AlertCircle size={20} />} sx={{ mb: 3 }}>
              <Typography variant="body2">{error}</Typography>
            </Alert>
          )}

          {/* Resultados exitosos */}
          {result && (
            <Paper elevation={1} sx={{ p: 3, bgcolor: 'success.light', color: 'success.contrastText', mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <CheckCircle size={20} style={{ marginRight: 8 }} />
                <Typography variant="h6" fontWeight="bold">
                  ¡Video generado exitosamente!
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                <Chip 
                  label={`ID: ${result.data.id || jobId}`}
                  size="small" 
                  color="primary"
                  variant="filled"
                />
                <Chip 
                  label={`Estado: ${result.data.status || 'Completado'}`}
                  size="small" 
                  color={getStatusColor(result.data.status)}
                  variant="filled"
                />
              </Box>

              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Prompt:</strong> {prompt}
              </Typography>
              
              <Typography variant="body2" sx={{ mb: 2 }}>
                <strong>Configuración:</strong> {videoSettings.width}x{videoSettings.height}, {videoSettings.n_seconds}s, {videoSettings.n_variants} variante(s)
              </Typography>

              <Divider sx={{ my: 2, bgcolor: 'success.contrastText', opacity: 0.3 }} />

              {/* Mostrar videos generados */}
              {result.data.generations && result.data.generations.length > 0 && (
                <Box>
                  <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
                    Videos generados:
                  </Typography>
                  <Grid container spacing={2}>
                    {result.data.generations.map((generation, index) => (
                      <Grid item xs={12} md={6} key={index}>
                        {renderVideoPlayer(generation, index)}
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}

              {result.data.url && (
                <Button
                  variant="outlined"
                  href={result.data.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  startIcon={<ExternalLink size={16} />}
                  sx={{ 
                    mt: 2,
                    color: 'success.contrastText', 
                    borderColor: 'success.contrastText',
                    '&:hover': {
                      borderColor: 'success.contrastText',
                      bgcolor: 'success.contrastText',
                      color: 'success.light'
                    }
                  }}
                >
                  Ver Video
                </Button>
              )}
            </Paper>
          )}

          {/* Información adicional */}
          <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
            <Typography variant="body2" color="text.secondary">
              💡 <strong>Consejos:</strong> Sé específico en tu descripción. Incluye detalles sobre el escenario, 
              iluminación, movimientos y estilo visual que deseas para obtener mejores resultados.
            </Typography>
          </Paper>
        </CardContent>
      </Card>
    </Box>
  );
};

export default GeneraVideo;
