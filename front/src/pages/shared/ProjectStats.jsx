import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Chip,
  Box,
  Stack,
  Divider
} from '@mui/material';
import { 
  Assessment as AssessmentIcon,
  InsertDriveFile as FileIcon,
  Security as SecurityIcon
} from '@mui/icons-material';

const ProjectStats = ({ stats, codeAnalysis, title = "Estadísticas del Proyecto" }) => {
  const renderStatRow = (key, value, options = {}) => {
    if (value === undefined || value === null) return null;
    
    const {
      label = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      color = 'default',
      format = 'default',
      icon = null
    } = options;

    const formatValue = (val) => {
      if (typeof val === 'number') {
        if (format === 'percentage') return `${val}%`;
        if (format === 'currency') return `$${val.toFixed(2)}`;
        if (format === 'time') return `${val}s`;
        if (val > 1000) return val.toLocaleString();
        return val;
      }
      if (Array.isArray(val)) return val.length;
      return String(val);
    };

    const getChipColor = () => {
      if (color !== 'default') return color;
      if (typeof value === 'number') {
        if (key.includes('vulnerabilit') || key.includes('error')) return 'error';
        if (key.includes('warning') || key.includes('complex')) return 'warning';
        if (key.includes('success') || key.includes('passed')) return 'success';
      }
      return 'primary';
    };

    const shouldUseChip = typeof value === 'number' && (
      key.includes('vulnerabilit') || 
      key.includes('error') || 
      key.includes('warning') || 
      key.includes('algorithm') ||
      key.includes('security')
    );

    return (
      <TableRow key={key}>
        <TableCell component="th" scope="row">
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {icon && icon}
            {label}:
          </Box>
        </TableCell>
        <TableCell align="right">
          {shouldUseChip ? (
            <Chip 
              label={formatValue(value)} 
              color={getChipColor()} 
              size="small" 
            />
          ) : (
            formatValue(value)
          )}
        </TableCell>
      </TableRow>
    );
  };

  const renderArraySection = (data, title, colorScheme = 'primary') => {
    if (!data || !Array.isArray(data) || data.length === 0) return null;

    return (
      <Box mt={2}>
        <Typography variant="subtitle2" gutterBottom>
          {title}:
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap">
          {data.map((item, index) => (
            <Chip
              key={index}
              label={typeof item === 'object' ? item.name || item.value || JSON.stringify(item) : item}
              size="small"
              color={colorScheme}
              variant="outlined"
              sx={{ mb: 1 }}
            />
          ))}
        </Stack>
      </Box>
    );
  };

  const getStatConfig = (key) => {
    const configs = {
      'total_files': { icon: <FileIcon sx={{ mr: 0.5, fontSize: 16 }} /> },
      'analyzed_files': { icon: <AssessmentIcon sx={{ mr: 0.5, fontSize: 16 }} /> },
      'total_vulnerabilities': { 
        icon: <SecurityIcon sx={{ mr: 0.5, color: 'error.main', fontSize: 16 }} />,
        color: 'error' 
      },
      'vulnerabilities_found': { 
        icon: <SecurityIcon sx={{ mr: 0.5, color: 'error.main', fontSize: 16 }} />,
        color: 'error' 
      },
    };
    return configs[key] || {};
  };

  const allStats = { ...stats, ...codeAnalysis };
  const excludeFromRows = [
    'extensions', 'compilers_detected', 'frameworks_found', 
    'libraries_found', 'dependencies', 'technologies_used'
  ];

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <AssessmentIcon sx={{ mr: 1 }} /> 
          {title}
          {allStats.language && (
            <Chip 
              label={allStats.language} 
              color="primary" 
              size="small" 
              sx={{ ml: 2 }}
            />
          )}
        </Typography>
        
        <TableContainer>
          <Table size="small">
            <TableBody>
              {Object.entries(allStats)
                .filter(([key, value]) => 
                  !excludeFromRows.includes(key) && 
                  value !== undefined && 
                  value !== null &&
                  !Array.isArray(value) &&
                  typeof value !== 'object'
                )
                .map(([key, value]) => 
                  renderStatRow(key, value, getStatConfig(key))
                )}
            </TableBody>
          </Table>
        </TableContainer>
        
        {/* Distribución por extensión */}
        {allStats.extensions && Object.keys(allStats.extensions).length > 0 && (
          <Box mt={2}>
            <Typography variant="subtitle2" gutterBottom>
              Distribución por extensión:
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {Object.entries(allStats.extensions).map(([ext, count]) => (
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

        {/* Arrays dinámicos */}
        {renderArraySection(allStats.compilers_detected, 'Compiladores detectados', 'secondary')}
        {renderArraySection(allStats.frameworks_found, 'Frameworks encontrados', 'info')}
        {renderArraySection(allStats.libraries_found, 'Librerías encontradas', 'success')}
        {renderArraySection(allStats.technologies_used, 'Tecnologías utilizadas', 'primary')}
        {renderArraySection(allStats.dependencies, 'Dependencias principales', 'warning')}

        {/* Información del análisis */}
        {(allStats.llm_model || allStats.analysis_cost || allStats.processing_time) && (
          <Box mt={3}>
            <Divider sx={{ mb: 2 }} />
            <Typography variant="subtitle2" gutterBottom>
              Información del Análisis:
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {allStats.llm_model && (
                <Chip
                  label={`Modelo: ${allStats.llm_model}`}
                  size="small"
                  color="primary"
                  variant="outlined"
                  sx={{ mb: 1 }}
                />
              )}
              {allStats.analysis_cost && (
                <Chip
                  label={`Costo: $${allStats.analysis_cost}`}
                  size="small"
                  color="info"
                  variant="outlined"
                  sx={{ mb: 1 }}
                />
              )}
              {allStats.processing_time && (
                <Chip
                  label={`Tiempo: ${allStats.processing_time}s`}
                  size="small"
                  color="success"
                  variant="outlined"
                  sx={{ mb: 1 }}
                />
              )}
            </Stack>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default ProjectStats;
