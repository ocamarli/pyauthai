import React, { useState, useRef } from 'react';
import {
  Box, Button, Typography, Paper, Grid, TextField,
  Stepper, Step, StepLabel, Card, CardContent,
  Divider, List, ListItem, ListItemText, Chip,
  Alert, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, Tab, Tabs,
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, CircularProgress,
  FormControl, InputLabel, Select, MenuItem,
  InputAdornment, Snackbar, Stack, Accordion,
  AccordionSummary, AccordionDetails, Tooltip
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Download as DownloadIcon,
  Description as DescriptionIcon,
  AttachMoney as MoneyIcon,
  Timeline as TimelineIcon,
  Assessment as AssessmentIcon,
  Build as BuildIcon,
  Group as GroupIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  ExpandMore as ExpandMoreIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Calculate as CalculateIcon,
  TableChart as TableIcon,
  Article as ArticleIcon,
  Code as CodeIcon,
  Security as SecurityIcon
} from '@mui/icons-material';

const GeneraPropuestaCoppel = () => {
  // Estados principales
  const [activeStep, setActiveStep] = useState(0);
  const [planFile, setPlanFile] = useState(null);
  const [planAnalisis, setPlanAnalisis] = useState(null);
  const [tablaMarkdown, setTablaMarkdown] = useState('');
  const [propuestaConfig, setPropuestaConfig] = useState({
    cliente: 'Coppel',
    nombre_proyecto: '',
    contexto: '',
    objetivos: [''],
    tipo_proyecto: 'desarrollo',
    duracion_semanas: 0,
    inversion: 0,
    forma_pago: '40% anticipo, 60% contra entrega'
  });
  const [recursos, setRecursos] = useState({
    arquitecto: 0,
    lt: 1,
    dev_senior: 1,
    dev_mid: 2,
    dev_junior: 1,
    qa_lead: 0,
    qa_automation: 0,
    qa_manual: 1,
    sm: 1,
    ux: 0
  });
  const [historias, setHistorias] = useState({
    usuario: [{ id: 'HU001', descripcion: '' }],
    tecnicas: [{ id: 'HT001', descripcion: '' }]
  });
  const [inversionCalculada, setInversionCalculada] = useState(null);
  const [propuestaGenerada, setPropuestaGenerada] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [tabActivo, setTabActivo] = useState(0);
  const [dialogoPropuesta, setDialogoPropuesta] = useState(false);
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  const fileInputRef = useRef(null);

  const steps = [
    'Cargar Plan de Proyecto',
    'Configuración General',
    'Alcance y Entregables',
    'Recursos y Costos',
    'Generar Documentos'
  ];

  // Manejadores
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const validTypes = ['.xlsx', '.xls', '.csv'];
      const fileExt = file.name.substring(file.name.lastIndexOf('.'));
      
      if (!validTypes.includes(fileExt)) {
        showNotification('Por favor sube un archivo Excel o CSV', 'error');
        return;
      }
      
      setPlanFile(file);
      procesarArchivoPlan(file);
    }
  };

  const procesarArchivoPlan = async (file) => {
    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
      const response = await fetch(`${API_BASE_URL}/api/procesar-plan-proyecto`, {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error('Error procesando archivo');
      }
      
      const result = await response.json();
      setPlanAnalisis(result.analisis);
      setTablaMarkdown(result.tabla_markdown);
      
      // Actualizar duración en la config
      if (result.analisis.duracion_total_semanas) {
        setPropuestaConfig(prev => ({
          ...prev,
          duracion_semanas: Math.ceil(result.analisis.duracion_total_semanas)
        }));
      }
      
      showNotification('Plan de proyecto procesado exitosamente', 'success');
      
    } catch (error) {
      showNotification(`Error: ${error.message}`, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const calcularInversion = async () => {
    setIsProcessing(true);
    try {
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
      
      const duracionDias = propuestaConfig.duracion_semanas * 5;
      
      const response = await fetch(`${API_BASE_URL}/api/calcular-inversion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recursos: recursos,
          duracion_dias: duracionDias
        })
      });
      
      if (!response.ok) {
        throw new Error('Error calculando inversión');
      }
      
      const result = await response.json();
      setInversionCalculada(result);
      setPropuestaConfig(prev => ({
        ...prev,
        inversion: result.inversion_total
      }));
      
      showNotification('Inversión calculada exitosamente', 'success');
      
    } catch (error) {
      showNotification(`Error: ${error.message}`, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const generarPropuesta = async () => {
    setIsProcessing(true);
    try {
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
      
      // Preparar alcance
      const alcance = {
        historias_usuario: historias.usuario.filter(h => h.descripcion),
        historias_tecnicas: historias.tecnicas.filter(h => h.descripcion)
      };
      
      const response = await fetch(`${API_BASE_URL}/api/generar-propuesta`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...propuestaConfig,
          alcance: alcance,
          recursos: recursos,
          analisis_proyecto: planAnalisis
        })
      });
      
      if (!response.ok) {
        throw new Error('Error generando propuesta');
      }
      
      const result = await response.json();
      setPropuestaGenerada(result.propuesta);
      setDialogoPropuesta(true);
      
      showNotification('Propuesta generada exitosamente', 'success');
      
    } catch (error) {
      showNotification(`Error: ${error.message}`, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const descargarMarkdown = (content, filename) => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const showNotification = (message, severity = 'info') => {
    setNotification({ open: true, message, severity });
  };

  const agregarObjetivo = () => {
    setPropuestaConfig(prev => ({
      ...prev,
      objetivos: [...prev.objetivos, '']
    }));
  };

  const actualizarObjetivo = (index, valor) => {
    setPropuestaConfig(prev => ({
      ...prev,
      objetivos: prev.objetivos.map((obj, i) => i === index ? valor : obj)
    }));
  };

  const agregarHistoria = (tipo) => {
    const nuevaHistoria = tipo === 'usuario' ? 
      { id: `HU${String(historias.usuario.length + 1).padStart(3, '0')}`, descripcion: '' } :
      { id: `HT${String(historias.tecnicas.length + 1).padStart(3, '0')}`, descripcion: '' };
    
    setHistorias(prev => ({
      ...prev,
      [tipo]: [...prev[tipo], nuevaHistoria]
    }));
  };

  const actualizarHistoria = (tipo, index, campo, valor) => {
    setHistorias(prev => ({
      ...prev,
      [tipo]: prev[tipo].map((h, i) => 
        i === index ? { ...h, [campo]: valor } : h
      )
    }));
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(amount);
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1400, margin: '0 auto' }}>
      <Typography variant="h4" gutterBottom align="center">
        Generador de Propuestas Comerciales
      </Typography>
      <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
        Sistema para generar propuestas y extraer planes de proyecto
      </Typography>

      {/* Stepper */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Stepper activeStep={activeStep}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      {/* Paso 0: Cargar Plan */}
      {activeStep === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  <TableIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Cargar Plan de Proyecto
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Sube un archivo Excel o CSV con el cronograma del proyecto
                </Typography>

                <Paper
                  sx={{
                    p: 4,
                    textAlign: 'center',
                    border: '2px dashed',
                    borderColor: 'primary.main',
                    bgcolor: 'background.default',
                    cursor: 'pointer',
                    mb: 3
                  }}
                  onClick={() => fileInputRef.current.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    hidden
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileUpload}
                  />
                  <UploadIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                  <Typography variant="h6">
                    {planFile ? planFile.name : 'Seleccionar archivo'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Formatos soportados: Excel (.xlsx, .xls) o CSV
                  </Typography>
                </Paper>

                {isProcessing && (
                  <Box sx={{ textAlign: 'center', my: 2 }}>
                    <CircularProgress />
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      Procesando archivo...
                    </Typography>
                  </Box>
                )}

                {planAnalisis && (
                  <Alert severity="success" sx={{ mb: 2 }}>
                    <Typography variant="subtitle2">Análisis del Proyecto:</Typography>
                    <List dense>
                      {planAnalisis.num_fases && (
                        <ListItem>
                          <ListItemText primary={`Fases identificadas: ${planAnalisis.num_fases}`} />
                        </ListItem>
                      )}
                      {planAnalisis.duracion_total_dias && (
                        <ListItem>
                          <ListItemText primary={`Duración: ${planAnalisis.duracion_total_dias} días (${planAnalisis.duracion_total_semanas} semanas)`} />
                        </ListItem>
                      )}
                      {planAnalisis.num_recursos && (
                        <ListItem>
                          <ListItemText primary={`Recursos: ${planAnalisis.num_recursos}`} />
                        </ListItem>
                      )}
                    </List>
                  </Alert>
                )}

                {tablaMarkdown && (
                  <Accordion>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Typography>Vista previa de tabla Markdown</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Paper sx={{ p: 2, bgcolor: 'grey.100', overflow: 'auto' }}>
                        <pre style={{ fontSize: '0.875rem' }}>
                          {tablaMarkdown.substring(0, 1000)}...
                        </pre>
                      </Paper>
                      <Button
                        sx={{ mt: 2 }}
                        variant="outlined"
                        startIcon={<DownloadIcon />}
                        onClick={() => descargarMarkdown(tablaMarkdown, 'plan_proyecto.md')}
                      >
                        Descargar Tabla Markdown
                      </Button>
                    </AccordionDetails>
                  </Accordion>
                )}

                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    variant="contained"
                    onClick={() => setActiveStep(1)}
                    disabled={!planFile}
                    endIcon={<ExpandMoreIcon />}
                  >
                    Continuar
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Paso 1: Configuración General */}
      {activeStep === 1 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  <InfoIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Configuración General del Proyecto
                </Typography>

                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Cliente"
                      value={propuestaConfig.cliente}
                      onChange={(e) => setPropuestaConfig(prev => ({
                        ...prev,
                        cliente: e.target.value
                      }))}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Nombre del Proyecto"
                      value={propuestaConfig.nombre_proyecto}
                      onChange={(e) => setPropuestaConfig(prev => ({
                        ...prev,
                        nombre_proyecto: e.target.value
                      }))}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      multiline
                      rows={4}
                      label="Contexto del Proyecto"
                      value={propuestaConfig.contexto}
                      onChange={(e) => setPropuestaConfig(prev => ({
                        ...prev,
                        contexto: e.target.value
                      }))}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth>
                      <InputLabel>Tipo de Proyecto</InputLabel>
                      <Select
                        value={propuestaConfig.tipo_proyecto}
                        onChange={(e) => setPropuestaConfig(prev => ({
                          ...prev,
                          tipo_proyecto: e.target.value
                        }))}
                        label="Tipo de Proyecto"
                      >
                        <MenuItem value="desarrollo">Solo ADM (Desarrollo)</MenuItem>
                        <MenuItem value="completo">Proyecto Completo (3 Fases)</MenuItem>
                        <MenuItem value="consultoria">Consultoría</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Duración (semanas)"
                      value={propuestaConfig.duracion_semanas}
                      onChange={(e) => setPropuestaConfig(prev => ({
                        ...prev,
                        duracion_semanas: parseInt(e.target.value) || 0
                      }))}
                      InputProps={{
                        endAdornment: <InputAdornment position="end">semanas</InputAdornment>
                      }}
                    />
                  </Grid>
                </Grid>

                <Typography variant="subtitle1" sx={{ mt: 3, mb: 2 }}>
                  Objetivos del Proyecto
                </Typography>
                {propuestaConfig.objetivos.map((objetivo, index) => (
                  <TextField
                    key={index}
                    fullWidth
                    label={index === 0 ? "Objetivo Principal" : `Objetivo Específico ${index}`}
                    value={objetivo}
                    onChange={(e) => actualizarObjetivo(index, e.target.value)}
                    sx={{ mb: 1 }}
                  />
                ))}
                <Button
                  variant="outlined"
                  onClick={agregarObjetivo}
                  startIcon={<EditIcon />}
                  sx={{ mb: 2 }}
                >
                  Agregar Objetivo
                </Button>

                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                  <Button
                    variant="outlined"
                    onClick={() => setActiveStep(0)}
                  >
                    Anterior
                  </Button>
                  <Button
                    variant="contained"
                    onClick={() => setActiveStep(2)}
                    endIcon={<ExpandMoreIcon />}
                  >
                    Continuar
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Paso 2: Alcance y Entregables */}
      {activeStep === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  <CodeIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Alcance y Entregables
                </Typography>

                <Tabs value={tabActivo} onChange={(e, v) => setTabActivo(v)} sx={{ mb: 2 }}>
                  <Tab label="Historias de Usuario" />
                  <Tab label="Historias Técnicas" />
                  <Tab label="Entregables" />
                </Tabs>

                {tabActivo === 0 && (
                  <Box>
                    {historias.usuario.map((hu, index) => (
                      <Grid container spacing={2} key={index} sx={{ mb: 2 }}>
                        <Grid item xs={2}>
                          <TextField
                            label="ID"
                            value={hu.id}
                            onChange={(e) => actualizarHistoria('usuario', index, 'id', e.target.value)}
                          />
                        </Grid>
                        <Grid item xs={10}>
                          <TextField
                            fullWidth
                            label="Descripción"
                            value={hu.descripcion}
                            onChange={(e) => actualizarHistoria('usuario', index, 'descripcion', e.target.value)}
                          />
                        </Grid>
                      </Grid>
                    ))}
                    <Button
                      variant="outlined"
                      onClick={() => agregarHistoria('usuario')}
                      startIcon={<EditIcon />}
                    >
                      Agregar Historia de Usuario
                    </Button>
                  </Box>
                )}

                {tabActivo === 1 && (
                  <Box>
                    {historias.tecnicas.map((ht, index) => (
                      <Grid container spacing={2} key={index} sx={{ mb: 2 }}>
                        <Grid item xs={2}>
                          <TextField
                            label="ID"
                            value={ht.id}
                            onChange={(e) => actualizarHistoria('tecnicas', index, 'id', e.target.value)}
                          />
                        </Grid>
                        <Grid item xs={10}>
                          <TextField
                            fullWidth
                            label="Descripción"
                            value={ht.descripcion}
                            onChange={(e) => actualizarHistoria('tecnicas', index, 'descripcion', e.target.value)}
                          />
                        </Grid>
                      </Grid>
                    ))}
                    <Button
                      variant="outlined"
                      onClick={() => agregarHistoria('tecnicas')}
                      startIcon={<EditIcon />}
                    >
                      Agregar Historia Técnica
                    </Button>
                  </Box>
                )}

                {tabActivo === 2 && (
                  <Box>
                    {propuestaConfig.tipo_proyecto === 'completo' ? (
                      <Alert severity="info">
                        <Typography variant="subtitle2" gutterBottom>
                          Se generarán todos los entregables para las 3 fases:
                        </Typography>
                        
                        <Typography variant="body2" sx={{ mt: 1, fontWeight: 'bold' }}>
                          Discovery & Solutioning:
                        </Typography>
                        <List dense>
                          <ListItem>• Arquitectura general de solución</ListItem>
                          <ListItem>• Diagrama de arquitectura tecnológica y seguridad</ListItem>
                          <ListItem>• Documento de especificación de servicio</ListItem>
                          <ListItem>• Documento de modelado de datos</ListItem>
                          <ListItem>• Documento de cron y/o batch</ListItem>
                          <ListItem>• Documento de front-end</ListItem>
                          <ListItem>• Documento de integración</ListItem>
                          <ListItem>• Documento de dependencias y niveles de servicio</ListItem>
                          <ListItem>• Historias técnicas</ListItem>
                          <ListItem>• Matriz de impacto</ListItem>
                          <ListItem>• Relación HU/Impacto</ListItem>
                          <ListItem>• Estimación de referencia</ListItem>
                          <ListItem>• Resultado de análisis de vulnerabilidades</ListItem>
                        </List>
                        
                        <Typography variant="body2" sx={{ mt: 1, fontWeight: 'bold' }}>
                          ADM:
                        </Typography>
                        <List dense>
                          <ListItem>• Código fuente</ListItem>
                          <ListItem>• Pruebas unitarias automatizadas</ListItem>
                          <ListItem>• Documentación técnica</ListItem>
                        </List>
                        
                        <Typography variant="body2" sx={{ mt: 1, fontWeight: 'bold' }}>
                          Liberación:
                        </Typography>
                        <List dense>
                          <ListItem>• Plan de despliegue</ListItem>
                          <ListItem>• Documentación de rollback</ListItem>
                          <ListItem>• Soporte post-producción</ListItem>
                        </List>
                      </Alert>
                    ) : (
                      <Alert severity="info">
                        Se generarán entregables estándar de desarrollo
                      </Alert>
                    )}
                  </Box>
                )}

                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                  <Button
                    variant="outlined"
                    onClick={() => setActiveStep(1)}
                  >
                    Anterior
                  </Button>
                  <Button
                    variant="contained"
                    onClick={() => setActiveStep(3)}
                    endIcon={<ExpandMoreIcon />}
                  >
                    Continuar
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Paso 3: Recursos y Costos */}
      {activeStep === 3 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  <GroupIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Configuración de Recursos
                </Typography>

                <Grid container spacing={2}>
                  {Object.entries(recursos).map(([rol, cantidad]) => (
                    <Grid item xs={12} sm={6} md={4} key={rol}>
                      <TextField
                        fullWidth
                        type="number"
                        label={rol.replace('_', ' ').toUpperCase()}
                        value={cantidad}
                        onChange={(e) => setRecursos(prev => ({
                          ...prev,
                          [rol]: parseInt(e.target.value) || 0
                        }))}
                        InputProps={{
                          inputProps: { min: 0, max: 10 }
                        }}
                      />
                    </Grid>
                  ))}
                </Grid>

                <Box sx={{ mt: 3 }}>
                  <Button
                    variant="contained"
                    onClick={calcularInversion}
                    startIcon={isProcessing ? <CircularProgress size={20} /> : <CalculateIcon />}
                    disabled={isProcessing}
                  >
                    Calcular Inversión
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card sx={{ bgcolor: 'primary.light', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  <MoneyIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Resumen de Inversión
                </Typography>

                {inversionCalculada ? (
                  <>
                    <Typography variant="h4" sx={{ my: 2 }}>
                      {formatCurrency(inversionCalculada.inversion_total)}
                    </Typography>
                    <Divider sx={{ bgcolor: 'white', my: 2 }} />
                    <Typography variant="body2">
                      Base: {formatCurrency(inversionCalculada.inversion_base)}
                    </Typography>
                    <Typography variant="body2">
                      Overhead (15%): {formatCurrency(inversionCalculada.overhead)}
                    </Typography>
                    <Typography variant="body2">
                      Margen (20%): {formatCurrency(inversionCalculada.margen)}
                    </Typography>
                  </>
                ) : (
                  <Typography variant="body2">
                    Configura los recursos y calcula la inversión
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button
                variant="outlined"
                onClick={() => setActiveStep(2)}
              >
                Anterior
              </Button>
              <Button
                variant="contained"
                onClick={() => setActiveStep(4)}
                endIcon={<ExpandMoreIcon />}
                disabled={!inversionCalculada}
              >
                Continuar
              </Button>
            </Box>
          </Grid>
        </Grid>
      )}

      {/* Paso 4: Generar Documentos */}
      {activeStep === 4 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  <ArticleIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Generar Documentos
                </Typography>

                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 3, textAlign: 'center' }}>
                      <TableIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                      <Typography variant="h6" gutterBottom>
                        Plan de Proyecto
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Tabla Markdown con el cronograma del proyecto
                      </Typography>
                      <Button
                        variant="contained"
                        startIcon={<DownloadIcon />}
                        onClick={() => descargarMarkdown(tablaMarkdown, 'plan_proyecto.md')}
                        disabled={!tablaMarkdown}
                      >
                        Descargar Plan
                      </Button>
                    </Paper>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 3, textAlign: 'center' }}>
                      <DescriptionIcon sx={{ fontSize: 48, color: 'success.main', mb: 2 }} />
                      <Typography variant="h6" gutterBottom>
                        Propuesta Comercial
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Documento completo con template bSide
                      </Typography>
                      <Button
                        variant="contained"
                        color="success"
                        startIcon={isProcessing ? <CircularProgress size={20} /> : <SaveIcon />}
                        onClick={generarPropuesta}
                        disabled={isProcessing}
                      >
                        Generar Propuesta
                      </Button>
                    </Paper>
                  </Grid>
                </Grid>

                <Alert severity="info" sx={{ mt: 3 }}>
                  <Typography variant="subtitle2">Resumen del Proyecto:</Typography>
                  <List dense>
                    <ListItem>
                      <ListItemText 
                        primary={`Cliente: ${propuestaConfig.cliente}`}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText 
                        primary={`Proyecto: ${propuestaConfig.nombre_proyecto}`}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText 
                        primary={`Duración: ${propuestaConfig.duracion_semanas} semanas`}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText 
                        primary={`Inversión: ${formatCurrency(propuestaConfig.inversion)}`}
                      />
                    </ListItem>
                  </List>
                </Alert>

                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                  <Button
                    variant="outlined"
                    onClick={() => setActiveStep(3)}
                  >
                    Anterior
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => setActiveStep(0)}
                    startIcon={<DescriptionIcon />}
                  >
                    Nueva Propuesta
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Diálogo de Propuesta */}
      <Dialog
        open={dialogoPropuesta}
        onClose={() => setDialogoPropuesta(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="h6">
              Propuesta Comercial Generada
            </Typography>
            <IconButton onClick={() => setDialogoPropuesta(false)}>
              <ErrorIcon />
            </IconButton>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <Paper sx={{ p: 2, bgcolor: 'grey.100', maxHeight: 500, overflow: 'auto' }}>
            <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.875rem' }}>
              {propuestaGenerada}
            </pre>
          </Paper>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogoPropuesta(false)}>
            Cerrar
          </Button>
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={() => {
              descargarMarkdown(
                propuestaGenerada,
                `Propuesta_${propuestaConfig.nombre_proyecto}_${new Date().toISOString().split('T')[0]}.md`
              );
              setDialogoPropuesta(false);
            }}
          >
            Descargar Propuesta
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notificación */}
      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={() => setNotification(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setNotification(prev => ({ ...prev, open: false }))}
          severity={notification.severity}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default GeneraPropuestaCoppel;