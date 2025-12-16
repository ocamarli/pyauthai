import React from 'react';
import {
  Box,
  Paper,
  Typography,
  LinearProgress,
  useTheme
} from '@mui/material';

/**
 * Componente de progreso simplificado - SOLO MUESTRA INFORMACIÓN
 * 
 * Props:
 * - progress: number (0-100) - Porcentaje de progreso
 * - title: string - Título principal
 * - subtitle: string (opcional) - Descripción de la actividad actual
 * - isVisible: boolean - Mostrar/ocultar el componente
 * - isConnected: boolean (opcional) - Estado de conexión WebSocket
 */
const AnalysisProgress = ({
  progress = 0,
  title = 'Procesando',
  subtitle = null,
  isVisible = false,
  isConnected = true
}) => {
  const theme = useTheme();

  if (!isVisible) return null;

  // Asegurar que el progreso esté entre 0 y 100
  const normalizedProgress = Math.min(100, Math.max(0, progress));

  return (
    <Paper 
      elevation={3} 
      sx={{ 
        mb: 3, 
        p: 3, 
        border: `2px solid ${theme.palette.primary.main}`, 
        borderRadius: 2,
        backgroundColor: theme.palette.background.paper,
        // Efecto de pulsación suave para indicar actividad
        animation: progress > 0 && progress < 100 ? 'pulse 2s infinite' : 'none',
        '@keyframes pulse': {
          '0%': {
            boxShadow: `0 0 0 0 ${theme.palette.primary.main}40`
          },
          '70%': {
            boxShadow: `0 0 0 10px ${theme.palette.primary.main}00`
          },
          '100%': {
            boxShadow: `0 0 0 0 ${theme.palette.primary.main}00`
          }
        }
      }}
    >
      {/* Header con título y porcentaje */}
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        mb: 2 
      }}>
        <Typography 
          variant="h6" 
          color="primary.main"
          sx={{ 
            fontWeight: 600,
            color: theme.palette.primary.main
          }}
        >
          {title}
        </Typography>
        
        <Typography 
          variant="h4" 
          sx={{ 
            fontWeight: 'bold',
            color: normalizedProgress === 100 
              ? theme.palette.success.main 
              : theme.palette.primary.main,
            transition: 'color 0.3s ease'
          }}
        >
          {Math.round(normalizedProgress)}%
        </Typography>
      </Box>
      
      {/* Subtítulo de actividad actual */}
      {subtitle && (
        <Typography 
          variant="body2" 
          sx={{ 
            mb: 2,
            color: theme.palette.text.secondary,
            fontStyle: 'italic'
          }}
        >
          {subtitle}
        </Typography>
      )}
      
      {/* Barra de progreso */}
      <LinearProgress 
        variant="determinate" 
        value={normalizedProgress}
        sx={{ 
          height: 12, 
          borderRadius: 6, 
          mb: 2,
          backgroundColor: theme.palette.mode === 'dark' 
            ? theme.palette.grey[800] 
            : theme.palette.grey[200],
          '& .MuiLinearProgress-bar': {
            borderRadius: 6,
            backgroundColor: normalizedProgress === 100 
              ? theme.palette.success.main 
              : theme.palette.primary.main,
            transition: 'background-color 0.3s ease'
          }
        }}
      />
      
      {/* Footer con estado de conexión e información adicional */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
      }}>
        <Typography 
          variant="caption" 
          sx={{ 
            color: theme.palette.text.secondary,
            fontSize: '0.75rem'
          }}
        >
          {normalizedProgress === 100 ? '✅ Completado' : 'En progreso...'}
        </Typography>
        
        {/* Indicador de conexión solo si se proporciona */}
        {typeof isConnected === 'boolean' && (
          <Typography 
            variant="caption" 
            sx={{ 
              color: isConnected 
                ? theme.palette.success.main 
                : theme.palette.error.main,
              fontSize: '0.75rem',
              fontWeight: 500
            }}
          >
            {isConnected ? '🟢 Conectado' : '🔴 Desconectado'}
          </Typography>
        )}
      </Box>
    </Paper>
  );
};

export default AnalysisProgress;