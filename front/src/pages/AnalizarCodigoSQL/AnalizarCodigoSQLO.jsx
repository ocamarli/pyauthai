import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Tooltip,
  Chip,
  Stack,
  Collapse,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  Badge,
  Grid,
  LinearProgress,
  ButtonGroup,
  Snackbar
} from '@mui/material';
import {
  FolderOpen as FolderOpenIcon,
  Code as CodeIcon,
  Description as DescriptionIcon,
  FileCopy as FileCopyIcon,
  InsertDriveFile as FileIcon,
  Folder as FolderIcon,
  KeyboardArrowDown as KeyboardArrowDownIcon,
  KeyboardArrowRight as KeyboardArrowRightIcon,
  Assessment as AssessmentIcon,
  Storage as StorageIcon,
  Assignment as AssignmentIcon,
  CloudDone as CloudDoneIcon,
  Delete as DeleteIcon,
  Upload as UploadIcon,
  Download as DownloadIcon,
  Visibility as VisibilityIcon,
  ContentCopy as ContentCopyIcon,
  Memory as MemoryIcon,
  Build as BuildIcon,
  Sync as SyncIcon,
  Engineering as EngineeringIcon,
  Psychology as PsychologyIcon,
  IntegrationInstructions as IntegrationInstructionsIcon,
  Security as SecurityIcon,
  // Iconos específicos para SQL/BD
  TableChart as TableChartIcon,
  Functions as FunctionsIcon,
  ViewModule as ViewModuleIcon,
  PlayArrow as TriggerIcon,
  Speed as PerformanceIcon,
  QueryStats as QueryStatsIcon,
  Schema as SchemaIcon,
  AccountTree as RelationshipIcon,
  BugReport as VulnerabilityIcon,
  TrendingUp as OptimizationIcon,
  FindInPage as AnalysisIcon,
  DataUsage as DataUsageIcon
} from '@mui/icons-material';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import axios from 'axios';
import io from 'socket.io-client';

// Definimos algunos estilos
const styles = {
  container: {
    mt: 4,
    mb: 4
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    mb: 3
  },
  headerIcon: {
    mr: 2,
    color: 'primary.main',
    fontSize: 40
  },
  inputSection: {
    mb: 4
  },
  folderSelector: {
    border: '2px dashed #2196f3',
    borderRadius: 2,
    p: 4,
    textAlign: 'center',
    transition: 'border-color 0.3s',
    background: 'linear-gradient(145deg, #f8f9fa 0%, #e3f2fd 100%)',
    '&:hover': {
      borderColor: 'primary.dark',
      background: 'linear-gradient(145deg, #e3f2fd 0%, #bbdefb 100%)'
    }
  },
  filePreview: {
    mt: 2,
    maxHeight: 300,
    overflow: 'auto',
    border: '1px solid #e0e0e0',
    borderRadius: 1,
    p: 2
  },
  treeItem: {
    py: 0.5
  },
  nestedTreeItem: {
    pl: 4
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'column',
    height: 200
  },
  statsCard: {
    mb: 3
  },
  treeViewContainer: {
    maxHeight: 400,
    overflow: 'auto',
    border: '1px solid #e0e0e0',
    borderRadius: 1,
    p: 1
  },
  summaryCard: {
    mb: 3,
    p: 2,
    bgcolor: 'primary.light',
    color: 'primary.contrastText'
  },
  tabPanel: {
    mt: 2
  },
  progressCard: {
    mb: 3,
    p: 2,
    border: '2px solid',
    borderColor: 'primary.main',
    borderRadius: 2
  }
};

// Componente para Panel de pestañas
function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`sql-analysis-tabpanel-${index}`}
      aria-labelledby={`sql-analysis-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={styles.tabPanel}>
          {children}
        </Box>
      )}
    </div>
  );
}

// Componente para mostrar progreso del análisis SQL en tiempo real
const SQLAnalysisProgress = ({ progressData, isVisible }) => {
  if (!isVisible || !progressData) return null;

  return (
    <Paper elevation={3} sx={styles.progressCard}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <QueryStatsIcon sx={{ mr: 1, color: 'primary.main' }} />
        <Typography variant="h6" color="primary">
          Análisis Ultra-Detallado SQL en Progreso
        </Typography>
      </Box>
      
      <Typography variant="body2" gutterBottom>
        {progressData.phase}
      </Typography>
      
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <Box sx={{ width: '100%', mr: 1 }}>
          <LinearProgress 
            variant="determinate" 
            value={progressData.progress || 0} 
            sx={{ height: 8, borderRadius: 5 }}
          />
        </Box>
        <Box sx={{ minWidth: 35 }}>
          <Typography variant="body2" color="text.secondary">
            {`${Math.round(progressData.progress || 0)}%`}
          </Typography>
        </Box>
      </Box>
      
      {progressData.total_chunks > 1 && (
        <Typography variant="caption" color="text.secondary">
          Procesando chunk {progressData.current_chunk || 0} de {progressData.total_chunks}
        </Typography>
      )}
      
      <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
        Session ID: {progressData.session_id}
      </Typography>
    </Paper>
  );
};

// Componente para visualizar el árbol de directorios SQL
const SQLTreeView = ({ data }) => {
  const [expanded, setExpanded] = useState({});

  const toggleExpand = (path) => {
    setExpanded(prev => ({
      ...prev,
      [path]: !prev[path]
    }));
  };

  const getSQLFileIcon = (extension, sqlMetrics) => {
    switch (extension) {
      case '.sql':
        return <CodeIcon color="primary" />;
      case '.ddl':
        return <SchemaIcon color="secondary" />;
      case '.dml':
        return <DataUsageIcon color="info" />;
      case '.proc':
        return <FunctionsIcon color="warning" />;
      case '.mysql':
      case '.pgsql':
      case '.tsql':
        return <StorageIcon color="success" />;
      default:
        return <FileIcon color="info" />;
    }
  };

  const renderTree = (node, path = '') => {
    const currentPath = path ? `${path}/${node.name}` : node.name;
    const isExpanded = expanded[currentPath] || false;
    const hasChildren = node.children && node.children.length > 0;

    return (
      <Box key={currentPath}>
        <ListItem
          sx={styles.treeItem}
          dense
          secondaryAction={
            hasChildren && (
              <IconButton edge="end" onClick={() => toggleExpand(currentPath)} size="small">
                {isExpanded ? <KeyboardArrowDownIcon /> : <KeyboardArrowRightIcon />}
              </IconButton>
            )
          }
        >
          <ListItemIcon>
            {node.type === 'folder' ? <FolderIcon color="primary" /> : getSQLFileIcon(node.extension, node.sql_metrics)}
          </ListItemIcon>
          <ListItemText 
            primary={node.name}
            secondary={
              <Box>
                {node.type === 'sql_file' && node.extension && (
                  <Stack direction="row" spacing={0.5} sx={{ mt: 0.5 }}>
                    <Chip label={node.extension} size="small" variant="outlined" />
                    {node.sql_metrics && (
                      <>
                        {node.sql_metrics.tables > 0 && (
                          <Chip label={`${node.sql_metrics.tables} tablas`} size="small" color="primary" variant="outlined" />
                        )}
                        {node.sql_metrics.procedures > 0 && (
                          <Chip label={`${node.sql_metrics.procedures} procs`} size="small" color="secondary" variant="outlined" />
                        )}
                        {node.sql_metrics.views > 0 && (
                          <Chip label={`${node.sql_metrics.views} vistas`} size="small" color="info" variant="outlined" />
                        )}
                      </>
                    )}
                  </Stack>
                )}
                {node.path && (
                  <Typography variant="caption" color="text.secondary" display="block">
                    {node.path}
                  </Typography>
                )}
                {node.sql_metrics && (
                  <Typography variant="caption" color="text.secondary" display="block">
                    Motor: {Array.isArray(node.sql_metrics.database_engine) ? node.sql_metrics.database_engine.join(', ') : node.sql_metrics.database_engine}
                    {node.sql_metrics.complexity > 0 && ` | Complejidad: ${node.sql_metrics.complexity}`}
                  </Typography>
                )}
              </Box>
            }
            primaryTypographyProps={{
              variant: 'body2',
              fontWeight: node.type === 'folder' ? 'medium' : 'normal'
            }}
          />
        </ListItem>
        
        {hasChildren && (
          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
            <List component="div" disablePadding sx={styles.nestedTreeItem}>
              {node.children.map(child => renderTree(child, currentPath))}
            </List>
          </Collapse>
        )}
      </Box>
    );
  };

  return (
    <Box sx={styles.treeViewContainer}>
      <List dense>
        {renderTree(data)}
      </List>
    </Box>
  );
};

// Componente para mostrar estadísticas del proyecto SQL
const SQLProjectStats = ({ stats, sqlAnalysis }) => {
  return (
    <Card sx={styles.statsCard}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <StorageIcon sx={{ mr: 1 }} /> Estadísticas del Sistema de Base de Datos
        </Typography>
        
        <TableContainer>
          <Table size="small">
            <TableBody>
              <TableRow>
                <TableCell component="th" scope="row">Total de archivos SQL:</TableCell>
                <TableCell align="right">
                  <Chip label={stats.total_files} color="primary" size="small" />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" scope="row">Archivos analizados:</TableCell>
                <TableCell align="right">{stats.analyzed_files}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" scope="row">Total de líneas SQL:</TableCell>
                <TableCell align="right">{stats.total_lines?.toLocaleString()}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" scope="row">Statements efectivos:</TableCell>
                <TableCell align="right">{stats.effective_statements?.toLocaleString()}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" scope="row">
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <TableChartIcon sx={{ mr: 0.5, color: 'primary.main', fontSize: 16 }} />
                    Tablas encontradas:
                  </Box>
                </TableCell>
                <TableCell align="right">
                  <Chip 
                    label={stats.total_tables || sqlAnalysis?.total_tables || 0} 
                    color="primary" 
                    size="small" 
                  />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" scope="row">
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <FunctionsIcon sx={{ mr: 0.5, color: 'secondary.main', fontSize: 16 }} />
                    Procedimientos almacenados:
                  </Box>
                </TableCell>
                <TableCell align="right">
                  <Chip 
                    label={stats.total_procedures || sqlAnalysis?.total_procedures || 0} 
                    color="secondary" 
                    size="small" 
                  />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" scope="row">
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <CodeIcon sx={{ mr: 0.5, color: 'info.main', fontSize: 16 }} />
                    Funciones:
                  </Box>
                </TableCell>
                <TableCell align="right">{stats.total_functions || sqlAnalysis?.total_functions || 0}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" scope="row">
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <ViewModuleIcon sx={{ mr: 0.5, color: 'success.main', fontSize: 16 }} />
                    Vistas:
                  </Box>
                </TableCell>
                <TableCell align="right">{stats.total_views || sqlAnalysis?.total_views || 0}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" scope="row">
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <TriggerIcon sx={{ mr: 0.5, color: 'warning.main', fontSize: 16 }} />
                    Triggers:
                  </Box>
                </TableCell>
                <TableCell align="right">{stats.total_triggers || sqlAnalysis?.total_triggers || 0}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" scope="row">
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <PerformanceIcon sx={{ mr: 0.5, color: 'primary.main', fontSize: 16 }} />
                    Índices:
                  </Box>
                </TableCell>
                <TableCell align="right">{stats.total_indexes || sqlAnalysis?.total_indexes || 0}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" scope="row">Constraints:</TableCell>
                <TableCell align="right">{stats.total_constraints || sqlAnalysis?.total_constraints || 0}</TableCell>
              </TableRow>
              {sqlAnalysis?.security_assessment && (
                <TableRow>
                  <TableCell component="th" scope="row">
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <VulnerabilityIcon sx={{ mr: 0.5, color: 'error.main', fontSize: 16 }} />
                      Riesgos de seguridad:
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Chip 
                      label={sqlAnalysis.security_assessment.security_risks_identified || 0} 
                      color="error" 
                      size="small" 
                    />
                  </TableCell>
                </TableRow>
              )}
              {sqlAnalysis?.performance_assessment && (
                <TableRow>
                  <TableCell component="th" scope="row">
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <OptimizationIcon sx={{ mr: 0.5, color: 'warning.main', fontSize: 16 }} />
                      Oportunidades de optimización:
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Chip 
                      label={sqlAnalysis.performance_assessment.optimization_opportunities || 0} 
                      color="warning" 
                      size="small" 
                    />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        
        {stats.extensions && Object.keys(stats.extensions).length > 0 && (
          <Box mt={2}>
            <Typography variant="subtitle2" gutterBottom>
              Distribución por tipo de archivo:
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {Object.entries(stats.extensions).map(([ext, count]) => (
                <Chip
                  key={ext}
                  label={`${ext}: ${count}`}
                  size="small"
                  variant="outlined"
                  sx={{ mb: 1 }}
                />
              ))}
            </Stack>
          </Box>
        )}

        {stats.database_engines && stats.database_engines.length > 0 && (
          <Box mt={2}>
            <Typography variant="subtitle2" gutterBottom>
              Motores de base de datos detectados:
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {stats.database_engines.map((engine, index) => (
                <Chip
                  key={index}
                  label={engine}
                  size="small"
                  color="primary"
                  variant="outlined"
                  sx={{ mb: 1 }}
                />
              ))}
            </Stack>
          </Box>
        )}

        {stats.file_types && Object.keys(stats.file_types).length > 0 && (
          <Box mt={2}>
            <Typography variant="subtitle2" gutterBottom>
              Tipos de archivo SQL:
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {Object.entries(stats.file_types).map(([type, count]) => (
                <Chip
                  key={type}
                  label={`${type.replace('_', ' ')}: ${count}`}
                  size="small"
                  color="info"
                  variant="outlined"
                  sx={{ mb: 1 }}
                />
              ))}
            </Stack>
          </Box>
        )}

        {stats.quality_scores && (
          <Box mt={2}>
            <Typography variant="subtitle2" gutterBottom>
              Puntuaciones de calidad promedio:
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              <Chip
                label={`Mantenibilidad: ${Math.round(stats.quality_scores.average_maintainability || 0)}/100`}
                size="small"
                color={stats.quality_scores.average_maintainability > 70 ? "success" : stats.quality_scores.average_maintainability > 50 ? "warning" : "error"}
                variant="outlined"
                sx={{ mb: 1 }}
              />
              <Chip
                label={`Legibilidad: ${Math.round(stats.quality_scores.average_readability || 0)}/100`}
                size="small"
                color={stats.quality_scores.average_readability > 70 ? "success" : stats.quality_scores.average_readability > 50 ? "warning" : "error"}
                variant="outlined"
                sx={{ mb: 1 }}
              />
              <Chip
                label={`Seguridad: ${Math.round(stats.quality_scores.average_security || 0)}/100`}
                size="small"
                color={stats.quality_scores.average_security > 70 ? "success" : stats.quality_scores.average_security > 50 ? "warning" : "error"}
                variant="outlined"
                sx={{ mb: 1 }}
              />
            </Stack>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// Componente para mostrar resumen del análisis SQL
const SQLAnalysisSummary = ({ summary, timestamp }) => {
  return (
    <Paper sx={styles.summaryCard}>
      <Grid container spacing={2} alignItems="center">
        <Grid item>
          <QueryStatsIcon sx={{ fontSize: 40 }} />
        </Grid>
        <Grid item xs>
          <Typography variant="h6" gutterBottom>
            Análisis ultra-detallado SQL completado exitosamente
          </Typography>
          <Typography variant="body2">
            {summary?.upload_method === 'zip_upload' ? 'Método: Archivo ZIP subido' : 'Método: Selección directa de carpeta'}
          </Typography>
          <Typography variant="body2">
            Análisis realizado el: {new Date().toLocaleString()}
          </Typography>
          {summary?.analysis_type && (
            <Typography variant="body2" color="success.main">
              ✓ Tipo: {summary.analysis_type.replace(/_/g, ' ')}
            </Typography>
          )}
          {summary?.document_type && (
            <Typography variant="body2" color="success.main">
              ✓ {summary.document_type.replace(/_/g, ' ')}
            </Typography>
          )}
          {summary?.includes_schema_analysis && (
            <Typography variant="body2" color="success.main">
              ✓ Análisis de esquemas incluido
            </Typography>
          )}
          {summary?.includes_security_analysis && (
            <Typography variant="body2" color="success.main">
              ✓ Análisis de seguridad incluido
            </Typography>
          )}
          {summary?.includes_performance_analysis && (
            <Typography variant="body2" color="success.main">
              ✓ Análisis de performance incluido
            </Typography>
          )}
          {summary?.database_objects_identified !== undefined && (
            <Typography variant="body2" color="info.main">
              ℹ Objetos de BD identificados: {summary.database_objects_identified}
            </Typography>
          )}
        </Grid>
        <Grid item>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary.contrastText">
                {summary?.files_analyzed || 0}
              </Typography>
              <Typography variant="caption">
                Archivos SQL
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary.contrastText">
                {summary?.effective_statements_analyzed?.toLocaleString() || 0}
              </Typography>
              <Typography variant="caption">
                Statements SQL
              </Typography>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Paper>
  );
};

// Componente para mostrar contenido con vista renderizada y código
const SQLContentViewer = ({ content, title, filename, viewMode, setViewMode }) => {
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  const showNotification = (message, severity = 'info') => {
    setNotification({
      open: true,
      message,
      severity
    });
  };

  const handleCloseNotification = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  // Función para descargar contenido como archivo Markdown
  const downloadAsMarkdown = () => {
    if (!content) {
      showNotification('No hay contenido para descargar', 'warning');
      return;
    }
    
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || `analisis_sql_ultra_detallado_${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('Archivo Markdown descargado', 'success');
  };

  // Función mejorada para convertir markdown a HTML con mejor manejo de tablas
  const markdownToHtml = (markdownText) => {
    let htmlContent = markdownText;
    
    // Procesar tablas de markdown - patrón más robusto
    const tableRegex = /\|(.+)\|\s*\n\|(\s*:?-+:?\s*\|)+\s*\n((\|.+\|\s*\n)*)/gm;
    htmlContent = htmlContent.replace(tableRegex, (match, header, separator, rows) => {
      // Procesar headers
      const headerCells = header.split('|')
        .map(cell => cell.trim())
        .filter(cell => cell)
        .map(cell => `<th>${cell}</th>`)
        .join('');
      
      // Procesar filas
      const rowsHtml = rows.trim().split('\n')
        .map(row => {
          const cells = row.split('|')
            .map(cell => cell.trim())
            .filter(cell => cell)
            .map(cell => `<td>${cell}</td>`)
            .join('');
          return `<tr>${cells}</tr>`;
        })
        .join('');
      
      return `<table border="1" style="border-collapse: collapse; width: 100%; margin: 10px 0;">
        <thead><tr>${headerCells}</tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>`;
    });
    
    // Resto de conversiones markdown (misma lógica que el original)
    htmlContent = htmlContent
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/\*\*\*(.*?)\*\*\*/gim, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/gim, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2">$1</a>')
      .replace(/`([^`]+)`/gim, '<code>$1</code>')
      .replace(/```[\s\S]*?```/gim, (match) => {
        const code = match.replace(/```/g, '').trim();
        return `<pre><code>${code}</code></pre>`;
      })
      .replace(/^\* (.+$)/gim, '<li>$1</li>')
      .replace(/^- (.+$)/gim, '<li>$1</li>')
      .replace(/^\d+\. (.+$)/gim, '<li>$1</li>')
      .replace(/^---$/gim, '<hr>')
      .replace(/\n\n/gim, '</p><p>')
      .replace(/\n/gim, '<br>');

    if (htmlContent.includes('<li>')) {
      htmlContent = htmlContent.replace(/(<li>.*?<\/li>)/gis, '<ul>$1</ul>');
      htmlContent = htmlContent.replace(/<\/ul><ul>/gim, '');
    }

    htmlContent = '<p>' + htmlContent + '</p>';
    
    return htmlContent;
  };

  // Descargar respuesta como archivo Word mejorado
  const downloadWord = () => {
    if (!content) {
      showNotification('No hay contenido para descargar', 'warning');
      return;
    }
    
    const htmlContent = markdownToHtml(content);

    const wordContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${title || 'Análisis Ultra-Detallado SQL'}</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            margin: 40px; 
            line-height: 1.6; 
            color: #333;
          }
          h1 { 
            color: #1976d2; 
            border-bottom: 2px solid #2196f3; 
            padding-bottom: 10px;
            page-break-after: avoid;
          }
          h2 { 
            color: #1565c0; 
            margin-top: 30px;
            page-break-after: avoid;
          }
          h3 { 
            color: #42a5f5;
            page-break-after: avoid;
          }
          code { 
            background-color: #f8f9fa; 
            padding: 2px 4px; 
            border-radius: 3px; 
            font-family: 'Courier New', monospace; 
          }
          pre {
            background-color: #f8f9fa;
            padding: 15px;
            border-radius: 5px;
            overflow-x: auto;
            border-left: 4px solid #2196f3;
          }
          ul, ol { 
            padding-left: 20px; 
          }
          li { 
            margin-bottom: 5px; 
          }
          p { 
            margin-bottom: 15px; 
            text-align: justify;
          }
          strong { 
            color: #1976d2; 
          }
          table {
            border-collapse: collapse;
            width: 100%;
            margin: 20px 0;
            page-break-inside: avoid;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 12px;
            text-align: left;
            vertical-align: top;
          }
          th {
            background-color: #e3f2fd;
            font-weight: bold;
            color: #1976d2;
          }
          tr:nth-child(even) {
            background-color: #f9f9f9;
          }
          hr {
            border: none;
            height: 2px;
            background-color: #2196f3;
            margin: 30px 0;
          }
          a {
            color: #2196f3;
            text-decoration: none;
          }
          a:hover {
            text-decoration: underline;
          }
        </style>
      </head>
      <body>
        ${htmlContent}
      </body>
      </html>
    `;
    
    const blob = new Blob([wordContent], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = (filename || 'analisis_sql_ultra_detallado').replace('.md', '.doc');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('Archivo Word descargado', 'success');
  };

  // Copiar contenido al portapapeles
  const copyToClipboard = async () => {
    if (!content) {
      showNotification('No hay contenido para copiar', 'warning');
      return;
    }

    try {
      await navigator.clipboard.writeText(content);
      showNotification('Contenido copiado al portapapeles', 'success');
    } catch (err) {
      console.error('Error al copiar:', err);
      showNotification('Error al copiar al portapapeles', 'error');
    }
  };

  const handleViewModeChange = (event, newValue) => {
    setViewMode(newValue);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5">
          {title}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<ContentCopyIcon />}
            onClick={copyToClipboard}
            size="small"
          >
            Copiar
          </Button>
          <ButtonGroup variant="outlined" size="small">
            <Button
              startIcon={<DownloadIcon />}
              onClick={downloadAsMarkdown}
            >
              MD
            </Button>
            <Button
              startIcon={<DescriptionIcon />}
              onClick={downloadWord}
            >
              Word
            </Button>
          </ButtonGroup>
        </Box>
      </Box>
      
      {/* Tabs para cambiar entre vista renderizada y código */}
      <Tabs value={viewMode} onChange={handleViewModeChange} sx={{ mb: 2 }}>
        <Tab 
          icon={<VisibilityIcon />} 
          label="Vista Renderizada" 
          iconPosition="start"
        />
        <Tab 
          icon={<CodeIcon />} 
          label="Código Markdown" 
          iconPosition="start"
        />
      </Tabs>
      
      {viewMode === 0 ? (
        // Vista renderizada con react-markdown y soporte para tablas
        <Paper
          variant="outlined"
          sx={{
            p: 3,
            maxHeight: '600px',
            overflow: 'auto',
            backgroundColor: '#fafafa',
            '& h1, & h2, & h3, & h4, & h5, & h6': {
              color: 'primary.main',
              marginTop: 2,
              marginBottom: 1
            },
            '& p': {
              marginBottom: 1,
              lineHeight: 1.6
            },
            '& ul, & ol': {
              paddingLeft: 2
            },
            '& li': {
              marginBottom: 0.5
            },
            '& code': {
              backgroundColor: '#e0e0e0',
              padding: '2px 4px',
              borderRadius: 1,
              fontSize: '0.875rem'
            },
            '& pre': {
              backgroundColor: '#f5f5f5',
              padding: 2,
              borderRadius: 1,
              overflow: 'auto',
              '& code': {
                backgroundColor: 'transparent',
                padding: 0
              }
            },
            '& blockquote': {
              borderLeft: '4px solid #ccc',
              paddingLeft: 2,
              marginLeft: 0,
              fontStyle: 'italic',
              color: 'text.secondary'
            },
            '& table': {
              width: '100%',
              borderCollapse: 'collapse',
              marginTop: 2,
              marginBottom: 2,
              backgroundColor: 'white',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            },
            '& th, & td': {
              border: '1px solid #ddd',
              padding: '12px',
              textAlign: 'left',
              verticalAlign: 'top'
            },
            '& th': {
              backgroundColor: '#e3f2fd',
              fontWeight: 'bold',
              color: '#1976d2'
            },
            '& tbody tr:nth-of-type(even)': {
              backgroundColor: '#f9f9f9'
            },
            '& tbody tr:hover': {
              backgroundColor: '#f1f3f4'
            }
          }}
        >
          <Markdown 
            remarkPlugins={[remarkGfm]}
            components={{
              table: ({children, ...props}) => (
                <table style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  margin: '16px 0'
                }} {...props}>
                  {children}
                </table>
              )
            }}
          >
            {content}
          </Markdown>
        </Paper>
      ) : (
        // Vista de código markdown
        <TextField
          fullWidth
          multiline
          rows={20}
          value={content}
          variant="outlined"
          InputProps={{
            readOnly: true,
            style: { 
              fontFamily: 'monospace', 
              fontSize: '0.875rem',
              whiteSpace: 'pre-wrap'
            }
          }}
        />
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

const AnalizarCodigoSQL = () => {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [projectName, setProjectName] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  
  // Estados específicos para análisis SQL
  const [analysisDocument, setAnalysisDocument] = useState('');
  const [analyzedFiles, setAnalyzedFiles] = useState([]);
  const [directoryTree, setDirectoryTree] = useState(null);
  const [projectStats, setProjectStats] = useState(null);
  const [sqlAnalysis, setSqlAnalysis] = useState(null);
  const [summary, setSummary] = useState(null);
  const [timestamp, setTimestamp] = useState('');
  const [folderStructure, setFolderStructure] = useState(null);
  const [viewMode, setViewMode] = useState(0); // 0: rendered, 1: raw
  
  // Estados para WebSocket y progreso en tiempo real
  const [socket, setSocket] = useState(null);
  const [analysisProgress, setAnalysisProgress] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Extensiones permitidas para archivos SQL
  const allowedExtensions = [
    '.sql', '.ddl', '.dml', '.dql', '.dcl',
    '.mysql', '.my', '.cnf',
    '.pgsql', '.postgresql', '.pg',
    '.ora', '.oracle', '.plsql', '.pls', '.pkb', '.pks',
    '.tsql', '.sqlserver', '.mssql',
    '.sqlite', '.sqlite3', '.db',
    '.script', '.dump', '.backup',
    '.proc', '.func', '.trigger', '.view',
    '.conf', '.config', '.ini', '.properties'
  ];

  // Configurar WebSocket cuando el componente se monta
  useEffect(() => {
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';
    const newSocket = io(API_BASE_URL);
    
    newSocket.on('connect', () => {
      console.log('WebSocket SQL conectado');
    });

    newSocket.on('sql_analysis_progress', (data) => {
      console.log('Progreso SQL recibido:', data);
      if (sessionId && data.session_id === sessionId) {
        setAnalysisProgress(data);
      }
    });

    newSocket.on('sql_analysis_complete', (data) => {
      console.log('Análisis SQL completado:', data);
      if (sessionId && data.session_id === sessionId) {
        setIsAnalyzing(false);
        setAnalysisProgress(null);
      }
    });

    newSocket.on('sql_analysis_error', (data) => {
      console.log('Error en análisis SQL:', data);
      if (sessionId && data.session_id === sessionId) {
        setIsAnalyzing(false);
        setError(data.error);
        setAnalysisProgress(null);
      }
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [sessionId]);

  // Función para verificar si un archivo SQL es permitido
  const isAllowedSQLFile = (filename) => {
    const ext = '.' + filename.split('.').pop().toLowerCase();
    return allowedExtensions.includes(ext) || 
           ['README.md', 'LICENSE', 'CREATE_DATABASE.sql', 'INSTALL.sql'].includes(filename);
  };

  // Función para construir estructura de carpetas a partir de archivos SQL
  const buildSQLFolderStructure = (files) => {
    const structure = { 
      name: projectName || 'Sistema de Base de Datos Legacy', 
      type: 'database_project', 
      children: [], 
      files: [] 
    };
    
    files.forEach(file => {
      const pathParts = file.webkitRelativePath.split('/');
      let current = structure;
      
      // Navegar/crear estructura de carpetas
      for (let i = 0; i < pathParts.length - 1; i++) {
        const folderName = pathParts[i];
        let folder = current.children.find(child => child.name === folderName && child.type === 'folder');
        
        if (!folder) {
          folder = { name: folderName, type: 'folder', children: [], files: [] };
          current.children.push(folder);
        }
        current = folder;
      }
      
      // Agregar archivo a la carpeta actual
      const fileName = pathParts[pathParts.length - 1];
      if (isAllowedSQLFile(fileName)) {
        const fileObj = {
          name: fileName,
          type: 'sql_file',
          extension: '.' + fileName.split('.').pop().toLowerCase(),
          path: file.webkitRelativePath,
          file: file
        };
        current.children.push(fileObj);
        current.files.push(fileObj);
      }
    });

    return structure;
  };

  // Manejar selección de carpeta SQL
  const handleSQLFolderSelect = (event) => {
    const files = Array.from(event.target.files);
    
    if (files.length === 0) {
      setError('No se seleccionaron archivos');
      return;
    }

    // Filtrar solo archivos SQL permitidos
    const validFiles = files.filter(file => isAllowedSQLFile(file.name));
    
    if (validFiles.length === 0) {
      setError('No se encontraron archivos SQL válidos en la carpeta seleccionada');
      return;
    }

    // Construir estructura de carpetas SQL
    const structure = buildSQLFolderStructure(validFiles);
    
    setSelectedFiles(validFiles);
    setFolderStructure(structure);
    setError(null);

    // Auto-detectar nombre del proyecto si no está establecido
    if (!projectName && validFiles.length > 0) {
      const firstPath = validFiles[0].webkitRelativePath;
      const rootFolder = firstPath.split('/')[0];
      setProjectName(rootFolder + ' DB System');
    }
  };

  // Crear ZIP en el cliente para archivos SQL
  const createSQLZipFromFiles = async (files) => {
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();

    for (const file of files) {
      const relativePath = file.webkitRelativePath || file.name;
      zip.file(relativePath, file);
    }

    return await zip.generateAsync({ type: 'blob' });
  };

  const handleSQLSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedFiles.length === 0) {
      setError('Por favor, selecciona una carpeta con archivos SQL');
      return;
    }

    if (!projectName.trim()) {
      setError('Por favor, ingresa un nombre para el sistema de base de datos');
      return;
    }

    // Generar session ID único para SQL
    const newSessionId = `sql-session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setSessionId(newSessionId);
    
    setLoading(true);
    setIsAnalyzing(true);
    setError(null);
    setUploadProgress(10);
    setAnalysisProgress({ 
      session_id: newSessionId, 
      progress: 0, 
      phase: 'Iniciando análisis ultra-detallado SQL...', 
      current_chunk: 0, 
      total_chunks: 1 
    });

    try {
      // Crear ZIP automáticamente para archivos SQL
      setUploadProgress(30);
      const zipBlob = await createSQLZipFromFiles(selectedFiles);
      
      setUploadProgress(50);
      
      const formData = new FormData();
      formData.append('zip_file', zipBlob, `${projectName}.zip`);
      formData.append('project_name', projectName.trim());
      
      // ENDPOINT SQL ESPECÍFICO
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';

      const response = await axios.post(`${API_BASE_URL}/api/analizarSQLUltraDetallado/zip`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          const progress = 50 + Math.round((progressEvent.loaded * 40) / progressEvent.total);
          setUploadProgress(progress);
        }
      });

      setUploadProgress(100);
      console.log('Respuesta completa del backend SQL:', response.data);
      console.log('analysis_document SQL recibido:', response.data.analysis_document);

      // Establecer datos del análisis SQL
      setAnalysisDocument(response.data.analysis_document || '');
      setAnalyzedFiles(response.data.analyzed_files || []);
      setDirectoryTree(response.data.directory_tree || folderStructure);
      setProjectStats(response.data.project_stats || null);
      setSqlAnalysis(response.data.sql_analysis || null);
      setSummary(response.data.summary || null);
      setTimestamp(response.data.timestamp || '');
      
    } catch (err) {
      console.error("Error completo en análisis SQL:", err);
      setError(err.response?.data?.error || err.message || 'Ocurrió un error al analizar el sistema SQL');
      setIsAnalyzing(false);
      setAnalysisProgress(null);
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const clearSQLSelection = () => {
    setSelectedFiles([]);
    setFolderStructure(null);
    setProjectName('');
    setError(null);
    setAnalysisProgress(null);
    setSessionId(null);
    setIsAnalyzing(false);
  };

  return (
    <Container maxWidth="lg" sx={styles.container}>
      {/* Cabecera SQL */}
      <Box sx={styles.header}>
        <QueryStatsIcon sx={styles.headerIcon} />
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Analizador Ultra-Detallado SQL/Base de Datos
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Selecciona una carpeta con archivos SQL y genera documentación ultra-granular objeto por objeto del sistema de base de datos
          </Typography>
        </Box>
      </Box>

      {/* Progreso del análisis SQL en tiempo real */}
      <SQLAnalysisProgress 
        progressData={analysisProgress} 
        isVisible={isAnalyzing || loading} 
      />

      {/* Sección de entrada SQL */}
      <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Seleccionar carpeta con archivos SQL/Base de Datos
        </Typography>
        
        <Box component="form" onSubmit={handleSQLSubmit} sx={styles.inputSection}>
          {/* Nombre del sistema de BD */}
          <TextField
            fullWidth
            label="Nombre del sistema de base de datos"
            variant="outlined"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="Mi Sistema DB Legacy"
            sx={{ mb: 3 }}
            required
            disabled={loading}
          />

          {/* Selector de carpeta SQL */}
          <Box sx={styles.folderSelector}>
            <StorageIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Seleccionar carpeta con archivos SQL
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Haz clic para seleccionar una carpeta que contenga archivos SQL, scripts DDL/DML, procedimientos almacenados, etc.
            </Typography>
            
            <Stack direction="row" spacing={1} sx={{ mb: 2 }} justifyContent="center" flexWrap="wrap">
              <Chip icon={<TableChartIcon />} label="Tablas" size="small" color="primary" variant="outlined" />
              <Chip icon={<FunctionsIcon />} label="Procedimientos" size="small" color="secondary" variant="outlined" />
              <Chip icon={<ViewModuleIcon />} label="Vistas" size="small" color="info" variant="outlined" />
              <Chip icon={<TriggerIcon />} label="Triggers" size="small" color="warning" variant="outlined" />
              <Chip icon={<SchemaIcon />} label="Esquemas" size="small" color="success" variant="outlined" />
            </Stack>
            
            <Button
              variant="outlined"
              component="label"
              startIcon={<FolderOpenIcon />}
              size="large"
              disabled={loading}
            >
              Seleccionar Carpeta SQL
              <input
                type="file"
                hidden
                webkitdirectory=""
                directory=""
                multiple
                onChange={handleSQLFolderSelect}
                disabled={loading}
              />
            </Button>
          </Box>

          {/* Vista previa de archivos SQL seleccionados */}
          {folderStructure && (
            <Paper variant="outlined" sx={styles.filePreview}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Estructura de archivos SQL ({selectedFiles.length} archivos encontrados)
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<DeleteIcon />}
                  onClick={clearSQLSelection}
                  size="small"
                  disabled={loading}
                >
                  Limpiar
                </Button>
              </Box>
              <SQLTreeView data={folderStructure} />
            </Paper>
          )}

          {/* Progreso de procesamiento SQL */}
          {loading && uploadProgress > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" gutterBottom>
                {uploadProgress < 30 ? 'Preparando archivos SQL...' :
                 uploadProgress < 50 ? 'Creando archivo ZIP...' :
                 uploadProgress < 90 ? 'Subiendo y analizando sistema SQL...' : 'Finalizando análisis ultra-detallado SQL...'}
                {' '}{uploadProgress}%
              </Typography>
              <LinearProgress variant="determinate" value={uploadProgress} />
            </Box>
          )}

          {/* Botón de análisis SQL */}
          <Button
            variant="contained"
            color="primary"
            size="large"
            type="submit"
            disabled={loading || selectedFiles.length === 0}
            startIcon={loading ? <CircularProgress size={20} /> : <AnalysisIcon />}
            sx={{ mt: 3 }}
            fullWidth
          >
            {loading ? 'Generando análisis ultra-detallado SQL...' : `Analizar sistema SQL (${selectedFiles.length} archivos)`}
          </Button>
        </Box>
      </Paper>

      {/* Mensaje de error */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Mensaje informativo SQL */}
      {!selectedFiles.length && (
        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="body2">
            <strong>¿Cómo funciona el análisis ultra-detallado SQL?</strong>
          </Typography>
          <Typography variant="body2">
            1. Haz clic en "Seleccionar Carpeta SQL" y elige la carpeta con tu sistema de base de datos
          </Typography>
          <Typography variant="body2">
            2. Se analizarán archivos .sql, .ddl, .dml, .proc, .mysql, .pgsql, .tsql, etc.
          </Typography>
          <Typography variant="body2">
            3. Se detectarán automáticamente motores de BD: MySQL, PostgreSQL, SQL Server, Oracle, SQLite
          </Typography>
          <Typography variant="body2">
            4. Se generará <strong>DOCUMENTACIÓN ULTRA-GRANULAR</strong> que incluye:
          </Typography>
          <Typography variant="body2" sx={{ ml: 2 }}>
            • Análisis detallado de esquemas tabla por tabla
          </Typography>
          <Typography variant="body2" sx={{ ml: 2 }}>
            • Procedimientos almacenados con análisis función por función
          </Typography>
          <Typography variant="body2" sx={{ ml: 2 }}>
            • Análisis de performance y optimización de queries
          </Typography>
          <Typography variant="body2" sx={{ ml: 2 }}>
            • Evaluación de seguridad y vulnerabilidades SQL
          </Typography>
          <Typography variant="body2" sx={{ ml: 2 }}>
            • Mapeo de relaciones y dependencias entre objetos
          </Typography>
          <Typography variant="body2" sx={{ ml: 2 }}>
            • Análisis de lógica de negocio encapsulada en la BD
          </Typography>
          <Typography variant="body2">
            5. Progreso en tiempo real con WebSockets especializados para análisis SQL
          </Typography>
        </Alert>
      )}

      {/* Sección de resultados SQL */}
      {loading ? (
        <Box sx={styles.loadingContainer}>
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Analizando sistema de base de datos y generando documentación ultra-granular...
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Procesando objetos SQL: tablas, procedimientos, vistas, triggers, índices...
          </Typography>
          {sessionId && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
              Session ID: {sessionId}
            </Typography>
          )}
        </Box>
      ) : (directoryTree || analysisDocument) && (
        <Box>
          {/* Resumen del análisis SQL */}
          {summary && (
            <SQLAnalysisSummary summary={summary} timestamp={timestamp} />
          )}

          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
            {/* Panel izquierdo: Estadísticas SQL y estructura */}
            <Box sx={{ width: { xs: '100%', md: '35%' } }}>
              {directoryTree && (
                <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                    <SchemaIcon sx={{ mr: 1 }} /> Estructura del Sistema SQL
                  </Typography>
                  <SQLTreeView data={directoryTree} />
                </Paper>
              )}
              
              {projectStats && (
                <SQLProjectStats stats={projectStats} sqlAnalysis={sqlAnalysis} />
              )}
            </Box>
            
            {/* Panel derecho: Documento SQL Ultra-Detallado */}
            {analysisDocument && (
              <Box sx={{ width: { xs: '100%', md: '65%' } }}>
                <Paper elevation={3} sx={{ p: 3 }}>
                  {/* Header con icono del documento SQL */}
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <QueryStatsIcon sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
                    <Box>
                      <Typography variant="h5" gutterBottom>
                        Documentación SQL Ultra-Detallada
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Análisis granular objeto por objeto del sistema de base de datos
                      </Typography>
                    </Box>
                  </Box>

                  {/* Chips informativos SQL */}
                  <Stack direction="row" spacing={1} sx={{ mb: 3 }} flexWrap="wrap">
                    <Chip 
                      icon={<SchemaIcon />} 
                      label="Análisis de Esquemas" 
                      color="primary" 
                      variant="outlined" 
                      size="small" 
                    />
                    <Chip 
                      icon={<PerformanceIcon />} 
                      label="Análisis de Performance" 
                      color="secondary" 
                      variant="outlined" 
                      size="small" 
                    />
                    <Chip 
                      icon={<SecurityIcon />} 
                      label="Análisis de Seguridad" 
                      color="error" 
                      variant="outlined" 
                      size="small" 
                    />
                    <Chip 
                      icon={<OptimizationIcon />} 
                      label="Optimización" 
                      color="success" 
                      variant="outlined" 
                      size="small" 
                    />
                    <Chip 
                      icon={<RelationshipIcon />} 
                      label="Relaciones" 
                      color="info" 
                      variant="outlined" 
                      size="small" 
                    />
                  </Stack>

                  {/* Visor del documento SQL ultra-detallado */}
                  <SQLContentViewer
                    content={analysisDocument}
                    title="Análisis Ultra-Detallado SQL"
                    filename={`analisis-sql-ultra-detallado-${projectName || 'sistema-bd'}.md`}
                    viewMode={viewMode}
                    setViewMode={setViewMode}
                  />
                </Paper>
              </Box>
            )}
          </Box>
        </Box>
      )}
    </Container>
  );
};

export default AnalizarCodigoSQL;