import React, { useState, useRef } from 'react';
import {
  Box, Button, Typography, Paper, CircularProgress,
  TextField, Snackbar, Alert, Grid, Tabs, Tab,
  Card, CardContent, Chip, Stack,
  Stepper, Step, StepLabel, StepButton,
  FormControl, FormLabel, RadioGroup,
  FormControlLabel, Radio, Dialog, DialogTitle,
  DialogContent, DialogActions, IconButton, Tooltip,
  Badge, Select, MenuItem, InputLabel,
  Slider, Switch, Divider, List, ListItem,
  ListItemText, ListItemIcon, Collapse,
  LinearProgress, Avatar, AvatarGroup
} from '@mui/material';
import {
  Upload as UploadIcon,
  Download as DownloadIcon,
  Assessment as AssessmentIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  AccountTree as AccountTreeIcon,
  LightbulbOutlined as LightbulbIcon,
  Schedule as ScheduleIcon,
  Settings as SettingsIcon,
  Build as BuildIcon,
  RocketLaunch as RocketLaunchIcon,
  Groups as GroupsIcon,
  Description as DescriptionIcon,
  Analytics as AnalyticsIcon,
  AutoAwesome as AutoAwesomeIcon,
  Engineering as EngineeringIcon,
  AttachMoney as AttachMoneyIcon,
  Timeline as TimelineIcon,
  Speed as SpeedIcon,
  Person as PersonIcon,
  Code as CodeIcon,
  BugReport as BugReportIcon
} from '@mui/icons-material';

const DocumentacionCoppel = () => {
  // Estados principales
  const [activeStep, setActiveStep] = useState(0);
  const [tipoProyecto, setTipoProyecto] = useState('');
  const [nombreProyecto, setNombreProyecto] = useState('');
  const [contextoProyecto, setContextoProyecto] = useState('');
  const [incluyeQA, setIncluyeQA] = useState(true);
  const [modoConfiguracion, setModoConfiguracion] = useState('');
  const [recursosManual, setRecursosManual] = useState({
    desarrolladores: 4,
    seniority: { senior: 1, mid: 2, junior: 1 },
    qa_automation: 1,
    qa_manual: 1
  });
  const [fechaLimite, setFechaLimite] = useState('');
  const [documentosSubidos, setDocumentosSubidos] = useState([]);
  const [analisisComplejidad, setAnalisisComplejidad] = useState(null);
  const [estimacionCompleta, setEstimacionCompleta] = useState(null);
  const [escenarios, setEscenarios] = useState(null);
  const [dialogoDetalles, setDialogoDetalles] = useState(false);
  const [tabActivo, setTabActivo] = useState(0);
  const [expandedSprint, setExpandedSprint] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'info'
  });
  
  const fileInputRef = useRef(null);
  
  const steps = [
    'Tipo de Proyecto',
    'Documentación',
    'Configurar Recursos', 
    'Generar Estimación',
    'Resultados'
  ];
  
  // Funciones auxiliares
  const showNotification = (message, severity = 'info') => {
    setNotification({ open: true, message, severity });
  };
  
  const handleCloseNotification = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };
  
  // Manejo de archivos
  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files);
    setDocumentosSubidos(prev => [...prev, ...selectedFiles]);
    showNotification(`${selectedFiles.length} archivos agregados`, 'success');
  };
  
  // Análisis inicial del proyecto
  const analizarProyecto = async () => {
    setIsProcessing(true);
    try {
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
      
      // Preparar documentos
      const documentos = {
        tiene_discovery_completo: tipoProyecto === 'solo_adm',
        historias_usuario: { cantidad: 15 }, // Ejemplo
        integraciones: { sistemas: ['SSFF', 'Party Identity'] },
        arquitectura: { es_legacy: false, microservicios: true }
      };
      
      const response = await fetch(`${API_BASE_URL}/api/analizar-proyecto`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre_proyecto: nombreProyecto,
          tipo_proyecto: tipoProyecto,
          incluye_qa: incluyeQA,
          documentos: documentos,
          contexto_adicional: contextoProyecto
        })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error analizando proyecto');
      }
      
      const result = await response.json();
      setAnalisisComplejidad(result.analisis_complejidad);
      showNotification('Proyecto analizado exitosamente', 'success');
      setActiveStep(2);
      
    } catch (error) {
      showNotification(error.message, 'error');
    } finally {
      setIsProcessing(false);
    }
  };
  
  // Configurar recursos
  const configurarRecursos = async () => {
    setIsProcessing(true);
    try {
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
      
      const config = {
        modo: modoConfiguracion,
        proyecto_info: {
          nombre: nombreProyecto,
          tipo: tipoProyecto
        },
        analisis_complejidad: analisisComplejidad,
        incluye_qa: incluyeQA
      };
      
      if (modoConfiguracion === 'manual') {
        config.recursos_manuales = recursosManual;
      } else if (modoConfiguracion === 'tiempo_fijo') {
        config.fecha_limite = fechaLimite;
        config.acepta_crunch = true;
      }
      
      const response = await fetch(`${API_BASE_URL}/api/configurar-recursos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      
      if (!response.ok) throw new Error('Error configurando recursos');
      
      showNotification('Recursos configurados', 'success');
      setActiveStep(3);
      
    } catch (error) {
      showNotification(error.message, 'error');
    } finally {
      setIsProcessing(false);
    }
  };
  
  // Generar estimación completa
  const generarEstimacion = async () => {
    setIsProcessing(true);
    try {
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
      
      const response = await fetch(`${API_BASE_URL}/api/generar-estimacion-completa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre_proyecto: nombreProyecto,
          tipo_proyecto: tipoProyecto,
          analisis_complejidad: analisisComplejidad,
          recursos: modoConfiguracion === 'manual' ? recursosManual : {},
          restricciones: modoConfiguracion === 'tiempo_fijo' ? { fecha_limite: fechaLimite } : {},
          documentacion_completa: documentosSubidos.length > 5,
          requiere_ux: true,
          num_historias: 15,
          complejidad_promedio: 5
        })
      });
      
      if (!response.ok) throw new Error('Error generando estimación');
      
      const result = await response.json();
      setEstimacionCompleta(result);
      showNotification('Estimación generada exitosamente', 'success');
      setActiveStep(4);
      
      // Simular escenarios
      await simularEscenarios();
      
    } catch (error) {
      showNotification(error.message, 'error');
    } finally {
      setIsProcessing(false);
    }
  };
  
  // Simular escenarios
  const simularEscenarios = async () => {
    try {
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
      
      const response = await fetch(`${API_BASE_URL}/api/simular-escenarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          configuracion_base: {
            analisis_complejidad: analisisComplejidad,
            num_historias: 15,
            complejidad_promedio: 5
          }
        })
      });
      
      if (!response.ok) throw new Error('Error simulando escenarios');
      
      const result = await response.json();
      setEscenarios(result.escenarios);
      
    } catch (error) {
      console.error('Error simulando escenarios:', error);
    }
  };
  
  // Descargar propuesta
  const descargarPropuesta = () => {
    if (!estimacionCompleta?.propuesta_markdown) {
      showNotification('No hay propuesta para descargar', 'warning');
      return;
    }
    
    const blob = new Blob([estimacionCompleta.propuesta_markdown], { 
      type: 'text/markdown;charset=utf-8' 
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Propuesta_${nombreProyecto}_${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('Propuesta descargada', 'success');
  };
  
  const getColorByLevel = (nivel) => {
    const colors = {
      'simple': 'success',
      'medio': 'warning', 
      'complejo': 'error',
      'muy_complejo': 'error'
    };
    return colors[nivel] || 'info';
  };
  
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };
  
  return (
    <Box sx={{ p: 3, maxWidth: 1400, margin: '0 auto' }}>
      <Typography variant="h4" gutterBottom align="center" sx={{ mb: 1 }}>
        Sistema de Estimación Inteligente v2.0
      </Typography>
      <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
        Framework Coppel - Estimación adaptativa con IA
      </Typography>
      
      {/* Stepper */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((label, index) => (
            <Step key={label}>
              <StepButton onClick={() => index < activeStep && setActiveStep(index)}>
                {label}
              </StepButton>
            </Step>
          ))}
        </Stepper>
      </Paper>
      
      {/* Paso 0: Tipo de Proyecto */}
      {activeStep === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                <AccountTreeIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Configuración del Proyecto
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Nombre del Proyecto"
                    variant="outlined"
                    value={nombreProyecto}
                    onChange={(e) => setNombreProyecto(e.target.value)}
                    placeholder="Ej: Préstamos NPV"
                  />
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Tipo de Proyecto</InputLabel>
                    <Select
                      value={tipoProyecto}
                      onChange={(e) => setTipoProyecto(e.target.value)}
                      label="Tipo de Proyecto"
                    >
                      <MenuItem value="solo_adm">
                        Solo ADM (Coppel ya hizo Discovery)
                      </MenuItem>
                      <MenuItem value="completo">
                        Proyecto Completo (Discovery + ADM + Liberación)
                      </MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Contexto del Proyecto"
                    variant="outlined"
                    value={contextoProyecto}
                    onChange={(e) => setContextoProyecto(e.target.value)}
                    placeholder="Describe el proyecto, objetivos, restricciones..."
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={incluyeQA}
                        onChange={(e) => setIncluyeQA(e.target.checked)}
                      />
                    }
                    label="Incluir QA en el equipo"
                  />
                </Grid>
              </Grid>
              
              {tipoProyecto === 'solo_adm' && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  <Typography variant="subtitle2">
                    Documentación requerida de Discovery:
                  </Typography>
                  <ul>
                    <li>Arquitectura general de solución</li>
                    <li>Historias de usuario completas</li>
                    <li>Historias técnicas</li>
                    <li>Matriz de impacto</li>
                    <li>Documento de integración</li>
                  </ul>
                </Alert>
              )}
              
              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  onClick={() => setActiveStep(1)}
                  disabled={!nombreProyecto || !tipoProyecto}
                  endIcon={<ExpandMoreIcon />}
                >
                  Continuar
                </Button>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}
      
      {/* Paso 1: Documentación */}
      {activeStep === 1 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                <UploadIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Documentación del Proyecto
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
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                  multiple
                  accept=".pdf,.md,.txt,.docx"
                />
                <UploadIcon sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
                <Typography variant="body1" gutterBottom>
                  Arrastra archivos o haz clic
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  PDF, Markdown, TXT, DOCX
                </Typography>
              </Paper>
              
              {documentosSubidos.length > 0 && (
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Documentos ({documentosSubidos.length}):
                  </Typography>
                  {documentosSubidos.map((file, index) => (
                    <Chip
                      key={index}
                      label={file.name}
                      onDelete={() => setDocumentosSubidos(prev => 
                        prev.filter((_, i) => i !== index)
                      )}
                      sx={{ m: 0.5 }}
                      icon={<DescriptionIcon />}
                    />
                  ))}
                </Box>
              )}
              
              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                <Button
                  variant="outlined"
                  onClick={() => setActiveStep(0)}
                  startIcon={<ExpandLessIcon />}
                >
                  Anterior
                </Button>
                <Button
                  variant="contained"
                  onClick={analizarProyecto}
                  disabled={isProcessing}
                  endIcon={isProcessing ? 
                    <CircularProgress size={20} color="inherit" /> : 
                    <AssessmentIcon />
                  }
                >
                  {isProcessing ? 'Analizando...' : 'Analizar Proyecto'}
                </Button>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}
      
      {/* Paso 2: Configurar Recursos */}
      {activeStep === 2 && (
        <Grid container spacing={3}>
          {analisisComplejidad && (
            <Grid item xs={12}>
              <Alert severity={getColorByLevel(analisisComplejidad.nivel)}>
                <Typography variant="subtitle2">
                  Complejidad detectada: {analisisComplejidad.nivel.toUpperCase()}
                </Typography>
                <Typography variant="body2">
                  Factores: {analisisComplejidad.factores.join(', ')}
                </Typography>
              </Alert>
            </Grid>
          )}
          
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                <GroupsIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Configuración de Recursos
              </Typography>
              
              <FormControl component="fieldset" sx={{ mb: 3 }}>
                <FormLabel component="legend">
                  ¿Cómo deseas configurar los recursos?
                </FormLabel>
                <RadioGroup
                  value={modoConfiguracion}
                  onChange={(e) => setModoConfiguracion(e.target.value)}
                >
                  <FormControlLabel 
                    value="ia_recomendado" 
                    control={<Radio />} 
                    label={
                      <Box>
                        <Typography variant="body1">
                          <AutoAwesomeIcon sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                          IA Recomienda
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Configuración óptima basada en complejidad
                        </Typography>
                      </Box>
                    } 
                  />
                  <FormControlLabel 
                    value="manual" 
                    control={<Radio />} 
                    label={
                      <Box>
                        <Typography variant="body1">
                          <EngineeringIcon sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                          Configuración Manual
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Define tu equipo específico
                        </Typography>
                      </Box>
                    } 
                  />
                  <FormControlLabel 
                    value="tiempo_fijo" 
                    control={<Radio />} 
                    label={
                      <Box>
                        <Typography variant="body1">
                          <ScheduleIcon sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                          Tiempo Fijo
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Tienes una fecha límite
                        </Typography>
                      </Box>
                    } 
                  />
                </RadioGroup>
              </FormControl>
              
              {/* Configuración Manual */}
              {modoConfiguracion === 'manual' && (
                <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Configura tu equipo:
                  </Typography>
                  
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Typography gutterBottom>
                        Total de Desarrolladores: {recursosManual.desarrolladores}
                      </Typography>
                      <Slider
                        value={recursosManual.desarrolladores}
                        onChange={(e, val) => setRecursosManual(prev => ({
                          ...prev,
                          desarrolladores: val
                        }))}
                        min={2}
                        max={8}
                        marks
                        valueLabelDisplay="auto"
                      />
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Typography gutterBottom>Mix de Seniority</Typography>
                      <Stack spacing={1}>
                        <Box display="flex" alignItems="center">
                          <Typography variant="body2" sx={{ minWidth: 60 }}>Senior:</Typography>
                          <Slider
                            value={recursosManual.seniority.senior}
                            onChange={(e, val) => setRecursosManual(prev => ({
                              ...prev,
                              seniority: { ...prev.seniority, senior: val }
                            }))}
                            min={0}
                            max={3}
                            marks
                            valueLabelDisplay="auto"
                            sx={{ ml: 2 }}
                          />
                        </Box>
                        <Box display="flex" alignItems="center">
                          <Typography variant="body2" sx={{ minWidth: 60 }}>Mid:</Typography>
                          <Slider
                            value={recursosManual.seniority.mid}
                            onChange={(e, val) => setRecursosManual(prev => ({
                              ...prev,
                              seniority: { ...prev.seniority, mid: val }
                            }))}
                            min={0}
                            max={4}
                            marks
                            valueLabelDisplay="auto"
                            sx={{ ml: 2 }}
                          />
                        </Box>
                        <Box display="flex" alignItems="center">
                          <Typography variant="body2" sx={{ minWidth: 60 }}>Junior:</Typography>
                          <Slider
                            value={recursosManual.seniority.junior}
                            onChange={(e, val) => setRecursosManual(prev => ({
                              ...prev,
                              seniority: { ...prev.seniority, junior: val }
                            }))}
                            min={0}
                            max={3}
                            marks
                            valueLabelDisplay="auto"
                            sx={{ ml: 2 }}
                          />
                        </Box>
                      </Stack>
                    </Grid>
                    
                    {incluyeQA && (
                      <>
                        <Grid item xs={12} md={6}>
                          <Typography gutterBottom>QA Automation: {recursosManual.qa_automation}</Typography>
                          <Slider
                            value={recursosManual.qa_automation}
                            onChange={(e, val) => setRecursosManual(prev => ({
                              ...prev,
                              qa_automation: val
                            }))}
                            min={0}
                            max={2}
                            marks
                            valueLabelDisplay="auto"
                          />
                        </Grid>
                        
                        <Grid item xs={12} md={6}>
                          <Typography gutterBottom>QA Manual: {recursosManual.qa_manual}</Typography>
                          <Slider
                            value={recursosManual.qa_manual}
                            onChange={(e, val) => setRecursosManual(prev => ({
                              ...prev,
                              qa_manual: val
                            }))}
                            min={0}
                            max={2}
                            marks
                            valueLabelDisplay="auto"
                          />
                        </Grid>
                      </>
                    )}
                  </Grid>
                </Box>
              )}
              
              {/* Tiempo Fijo */}
              {modoConfiguracion === 'tiempo_fijo' && (
                <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Define tu fecha límite:
                  </Typography>
                  <TextField
                    type="date"
                    fullWidth
                    label="Fecha límite del proyecto"
                    value={fechaLimite}
                    onChange={(e) => setFechaLimite(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    helperText="El sistema calculará los recursos necesarios"
                  />
                </Box>
              )}
              
              {/* IA Recomendado */}
              {modoConfiguracion === 'ia_recomendado' && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  La IA configurará el equipo óptimo basándose en la complejidad detectada
                  ({analisisComplejidad?.nivel || 'medio'})
                </Alert>
              )}
              
              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                <Button
                  variant="outlined"
                  onClick={() => setActiveStep(1)}
                  startIcon={<ExpandLessIcon />}
                >
                  Anterior
                </Button>
                <Button
                  variant="contained"
                  onClick={configurarRecursos}
                  disabled={!modoConfiguracion || isProcessing}
                  endIcon={<SettingsIcon />}
                >
                  Configurar Recursos
                </Button>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}
      
      {/* Paso 3: Generar Estimación */}
      {activeStep === 3 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Paper sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="h6" gutterBottom>
                <TimelineIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Generar Estimación
              </Typography>
              
              <Box sx={{ my: 4 }}>
                <Typography variant="body1" gutterBottom>
                  Todo está listo para generar tu estimación
                </Typography>
                
                <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 3 }}>
                  <Chip
                    icon={<AccountTreeIcon />}
                    label={tipoProyecto === 'completo' ? 'Proyecto Completo' : 'Solo ADM'}
                    color="primary"
                  />
                  <Chip
                    icon={<SpeedIcon />}
                    label={`Complejidad: ${analisisComplejidad?.nivel || 'Por determinar'}`}
                    color={getColorByLevel(analisisComplejidad?.nivel)}
                  />
                  <Chip
                    icon={<GroupsIcon />}
                    label={modoConfiguracion.replace('_', ' ').toUpperCase()}
                    color="secondary"
                  />
                </Stack>
              </Box>
              
              <Button
                variant="contained"
                size="large"
                onClick={generarEstimacion}
                disabled={isProcessing}
                startIcon={isProcessing ? 
                  <CircularProgress size={20} color="inherit" /> : 
                  <AutoAwesomeIcon />
                }
              >
                {isProcessing ? 'Generando Estimación...' : 'Generar Estimación Completa'}
              </Button>
            </Paper>
          </Grid>
        </Grid>
      )}
      
      {/* Paso 4: Resultados */}
      {activeStep === 4 && estimacionCompleta && (
        <>
          <Grid container spacing={3}>
            {/* Resumen Ejecutivo */}
            <Grid item xs={12}>
              <Card sx={{ bgcolor: 'primary.main', color: 'white' }}>
                <CardContent>
                  <Typography variant="h5" gutterBottom>
                    {nombreProyecto}
                  </Typography>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={3}>
                      <Box textAlign="center">
                        <ScheduleIcon sx={{ fontSize: 40, mb: 1 }} />
                        <Typography variant="h4">
                          {estimacionCompleta.duracion_total_semanas}
                        </Typography>
                        <Typography variant="body2">Semanas</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <Box textAlign="center">
                        <AttachMoneyIcon sx={{ fontSize: 40, mb: 1 }} />
                        <Typography variant="h4">
                          {formatCurrency(estimacionCompleta.costo_total)}
                        </Typography>
                        <Typography variant="body2">Inversión Total</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <Box textAlign="center">
                        <GroupsIcon sx={{ fontSize: 40, mb: 1 }} />
                        <Typography variant="h4">
                          {estimacionCompleta.fases?.length || 0}
                        </Typography>
                        <Typography variant="body2">Fases</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <Box textAlign="center">
                        <SpeedIcon sx={{ fontSize: 40, mb: 1 }} />
                        <Typography variant="h4">
                          {Math.round(estimacionCompleta.nivel_confianza_global * 100)}%
                        </Typography>
                        <Typography variant="body2">Confianza</Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
            
            {/* Tabs de Detalles */}
            <Grid item xs={12}>
              <Paper>
                <Tabs value={tabActivo} onChange={(e, v) => setTabActivo(v)}>
                  <Tab label="Fases" icon={<AccountTreeIcon />} iconPosition="start" />
                  <Tab label="Sprints" icon={<TimelineIcon />} iconPosition="start" />
                  <Tab label="Equipo" icon={<GroupsIcon />} iconPosition="start" />
                  <Tab label="Escenarios" icon={<AnalyticsIcon />} iconPosition="start" />
                  <Tab label="Riesgos" icon={<WarningIcon />} iconPosition="start" />
                </Tabs>
                
                <Box sx={{ p: 3 }}>
                  {/* Tab 0: Fases */}
                  {tabActivo === 0 && (
                    <Grid container spacing={2}>
                      {estimacionCompleta.fases?.map((fase, index) => (
                        <Grid item xs={12} key={index}>
                          <Card>
                            <CardContent>
                              <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Box>
                                  <Typography variant="h6">{fase.nombre}</Typography>
                                  <Typography variant="body2" color="text.secondary">
                                    {fase.duracion_semanas} semanas ({fase.duracion_dias} días)
                                  </Typography>
                                </Box>
                                <Typography variant="h6" color="primary">
                                  {formatCurrency(fase.costo)}
                                </Typography>
                              </Stack>
                              
                              {fase.entregables && (
                                <Box sx={{ mt: 2 }}>
                                  <Typography variant="subtitle2" gutterBottom>
                                    Entregables:
                                  </Typography>
                                  <Stack direction="row" flexWrap="wrap" gap={1}>
                                    {fase.entregables.map((ent, i) => (
                                      <Chip key={i} label={ent} size="small" />
                                    ))}
                                  </Stack>
                                </Box>
                              )}
                            </CardContent>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>
                  )}
                  
                  {/* Tab 1: Sprints */}
                  {tabActivo === 1 && estimacionCompleta.plan_sprints && (
                    <List>
                      {estimacionCompleta.plan_sprints.map((sprint, index) => (
                        <React.Fragment key={index}>
                          <ListItem
                            button
                            onClick={() => setExpandedSprint(expandedSprint === index ? null : index)}
                          >
                            <ListItemIcon>
                              <Badge badgeContent={sprint.puntos || 0} color="primary">
                                <TimelineIcon />
                              </Badge>
                            </ListItemIcon>
                            <ListItemText
                              primary={sprint.nombre}
                              secondary={`${sprint.duracion_dias} días`}
                            />
                            {expandedSprint === index ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                          </ListItem>
                          <Collapse in={expandedSprint === index}>
                            <Box sx={{ pl: 6, pr: 2, pb: 2 }}>
                              <Typography variant="subtitle2" gutterBottom>
                                Objetivos:
                              </Typography>
                              <List dense>
                                {sprint.objetivos?.map((obj, i) => (
                                  <ListItem key={i}>
                                    <ListItemIcon>
                                      <CheckCircleIcon fontSize="small" color="success" />
                                    </ListItemIcon>
                                    <ListItemText primary={obj} />
                                  </ListItem>
                                ))}
                              </List>
                            </Box>
                          </Collapse>
                          {index < estimacionCompleta.plan_sprints.length - 1 && <Divider />}
                        </React.Fragment>
                      ))}
                    </List>
                  )}
                  
                  {/* Tab 2: Equipo */}
                  {tabActivo === 2 && (
                    <Grid container spacing={2}>
                      {estimacionCompleta.fases?.map((fase, index) => (
                        <Grid item xs={12} md={4} key={index}>
                          <Card>
                            <CardContent>
                              <Typography variant="h6" gutterBottom>
                                {fase.nombre}
                              </Typography>
                              <List dense>
                                {Object.entries(fase.equipo || {}).map(([rol, cantidad]) => (
                                  cantidad > 0 && (
                                    <ListItem key={rol}>
                                      <ListItemIcon>
                                        <Avatar sx={{ width: 30, height: 30 }}>
                                          {cantidad}
                                        </Avatar>
                                      </ListItemIcon>
                                      <ListItemText 
                                        primary={rol.replace('_', ' ').toUpperCase()}
                                      />
                                    </ListItem>
                                  )
                                ))}
                              </List>
                            </CardContent>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>
                  )}
                  
                  {/* Tab 3: Escenarios */}
                  {tabActivo === 3 && escenarios && (
                    <Grid container spacing={2}>
                      {escenarios.map((escenario, index) => (
                        <Grid item xs={12} md={4} key={index}>
                          <Card sx={{ 
                            border: escenario.nombre === 'Realista' ? 2 : 1,
                            borderColor: escenario.nombre === 'Realista' ? 'primary.main' : 'grey.300'
                          }}>
                            <CardContent>
                              <Typography variant="h6" gutterBottom>
                                {escenario.nombre}
                              </Typography>
                              <Typography variant="body2" color="text.secondary" gutterBottom>
                                {escenario.descripcion}
                              </Typography>
                              <Divider sx={{ my: 2 }} />
                              <Stack spacing={1}>
                                <Box display="flex" justifyContent="space-between">
                                  <Typography variant="body2">Duración:</Typography>
                                  <Typography variant="body2" fontWeight="bold">
                                    {escenario.duracion_dias} días
                                  </Typography>
                                </Box>
                                <Box display="flex" justifyContent="space-between">
                                  <Typography variant="body2">Costo:</Typography>
                                  <Typography variant="body2" fontWeight="bold">
                                    {formatCurrency(escenario.costo)}
                                  </Typography>
                                </Box>
                                <Box display="flex" justifyContent="space-between">
                                  <Typography variant="body2">Confianza:</Typography>
                                  <Typography variant="body2" fontWeight="bold">
                                    {Math.round(escenario.confianza * 100)}%
                                  </Typography>
                                </Box>
                              </Stack>
                            </CardContent>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>
                  )}
                  
                  {/* Tab 4: Riesgos */}
                  {tabActivo === 4 && estimacionCompleta.riesgos && (
                    <List>
                      {estimacionCompleta.riesgos.map((riesgo, index) => (
                        <ListItem key={index}>
                          <ListItemIcon>
                            <WarningIcon 
                              color={riesgo.impacto === 'ALTO' ? 'error' : 'warning'}
                            />
                          </ListItemIcon>
                          <ListItemText
                            primary={riesgo.riesgo}
                            secondary={
                              <Box>
                                <Chip 
                                  label={`Probabilidad: ${riesgo.probabilidad}`} 
                                  size="small"
                                  sx={{ mr: 1 }}
                                />
                                <Chip 
                                  label={`Impacto: ${riesgo.impacto}`}
                                  size="small"
                                  color={riesgo.impacto === 'ALTO' ? 'error' : 'warning'}
                                />
                                <Typography variant="body2" sx={{ mt: 1 }}>
                                  Mitigación: {riesgo.mitigacion}
                                </Typography>
                              </Box>
                            }
                          />
                        </ListItem>
                      ))}
                    </List>
                  )}
                </Box>
              </Paper>
            </Grid>
            
            {/* Acciones */}
            <Grid item xs={12}>
              <Stack direction="row" spacing={2} justifyContent="center">
                <Button
                  variant="contained"
                  startIcon={<DownloadIcon />}
                  onClick={descargarPropuesta}
                  size="large"
                >
                  Descargar Propuesta
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<SettingsIcon />}
                  onClick={() => {
                    setActiveStep(0);
                    setEstimacionCompleta(null);
                    setEscenarios(null);
                  }}
                >
                  Nueva Estimación
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </>
      )}
      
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

export default DocumentacionCoppel;