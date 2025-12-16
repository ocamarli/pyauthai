/**
 * GraphVisualizer.jsx
 * Visualizador interactivo del grafo de conocimiento usando MUI y Force Graph
 * Conecta con Neo4j para mostrar nodos y relaciones de código legacy
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  IconButton,
  Tooltip,
  Card,
  CardContent,
  Divider,
  Stack,
  Button,
  ButtonGroup
} from '@mui/material';
import {
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  CenterFocusStrong as CenterIcon,
  Refresh as RefreshIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import ForceGraph2D from 'react-force-graph-2d';

const GraphVisualizer = ({ projectName, onNodeClick, className = '' }) => {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [stats, setStats] = useState(null);
  const [highlightNodes, setHighlightNodes] = useState(new Set());
  const [highlightLinks, setHighlightLinks] = useState(new Set());
  
  const graphRef = useRef();
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    if (projectName) {
      loadGraphData();
    }
  }, [projectName]);

  const loadGraphData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(
        `${API_URL}/legacy-graph/visualize/${encodeURIComponent(projectName)}`
      );
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Error cargando datos del grafo');
      }
      
      if (data.success) {
        const transformed = transformGraphData(data);
        setGraphData(transformed);
        setStats(data.stats);
      } else {
        throw new Error(data.error || 'Error en respuesta del servidor');
      }
    } catch (err) {
      console.error('Error cargando grafo:', err);
      setError(err.message || 'Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const transformGraphData = (data) => {
    const nodes = (data.nodes || []).map((node) => ({
      id: node.name,
      name: node.name,
      type: node.type,
      description: node.description || '',
      metadata: node.metadata,
      color: getNodeColor(node.type),
      size: getNodeSize(node.type)
    }));

    const links = (data.relationships || []).map((rel) => ({
      source: rel.source,
      target: rel.target,
      relationship: rel.relationship,
      description: rel.description || '',
      color: getRelationshipColor(rel.relationship)
    }));

    return { nodes, links };
  };

  const getNodeColor = (type) => {
    const colors = {
      'Project': '#1976d2',
      'Function': '#4caf50',
      'Class': '#ff9800',
      'Service': '#9c27b0',
      'API': '#f44336',
      'Database': '#00bcd4',
      'File': '#795548',
      'Entity': '#607d8b'
    };
    return colors[type] || '#9e9e9e';
  };

  const getNodeSize = (type) => {
    const sizes = {
      'Project': 8,
      'Function': 5,
      'Class': 6,
      'Service': 7,
      'API': 7,
      'Database': 6,
      'File': 4,
      'Entity': 5
    };
    return sizes[type] || 5;
  };

  const getRelationshipColor = (type) => {
    const colors = {
      'CALLS': '#4caf50',
      'USES': '#2196f3',
      'CONTAINS': '#ff9800',
      'INHERITS': '#9c27b0',
      'QUERIES': '#00bcd4',
      'DEFINES': '#f44336',
      'RELATES_TO': '#9e9e9e'
    };
    return colors[type] || '#cccccc';
  };

  const handleNodeClick = useCallback((node) => {
    setSelectedNode(node);
    
    const connectedNodes = new Set();
    const connectedLinks = new Set();
    
    graphData.links.forEach(link => {
      if (link.source.id === node.id || link.target.id === node.id) {
        connectedLinks.add(link);
        connectedNodes.add(link.source.id === node.id ? link.target.id : link.source.id);
      }
    });
    
    connectedNodes.add(node.id);
    setHighlightNodes(connectedNodes);
    setHighlightLinks(connectedLinks);
    
    if (onNodeClick) {
      onNodeClick(node);
    }
  }, [graphData, onNodeClick]);

  const handleZoomIn = () => {
    if (graphRef.current) {
      graphRef.current.zoom(graphRef.current.zoom() * 1.2);
    }
  };

  const handleZoomOut = () => {
    if (graphRef.current) {
      graphRef.current.zoom(graphRef.current.zoom() / 1.2);
    }
  };

  const handleCenter = () => {
    if (graphRef.current) {
      graphRef.current.zoomToFit(400);
    }
  };

  const handleCloseNodeInfo = () => {
    setSelectedNode(null);
    setHighlightNodes(new Set());
    setHighlightLinks(new Set());
  };

  const nodeCanvasObject = useCallback((node, ctx, globalScale) => {
    const label = node.name;
    const fontSize = 12 / globalScale;
    ctx.font = `${fontSize}px Sans-Serif`;
    
    const isHighlighted = highlightNodes.has(node.id);
    ctx.fillStyle = isHighlighted ? node.color : `${node.color}88`;
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.size, 0, 2 * Math.PI, false);
    ctx.fill();
    
    if (isHighlighted) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2 / globalScale;
      ctx.stroke();
    }
    
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isHighlighted ? '#000000' : '#666666';
    ctx.fillText(label, node.x, node.y + node.size + fontSize);
  }, [highlightNodes]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
        <Stack spacing={2} alignItems="center">
          <CircularProgress size={60} />
          <Typography variant="body1" color="textSecondary">
            Cargando grafo de conocimiento...
          </Typography>
        </Stack>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert 
        severity="error" 
        action={
          <Button color="inherit" size="small" onClick={loadGraphData}>
            Reintentar
          </Button>
        }
      >
        {error}
      </Alert>
    );
  }

  return (
    <Box className={className} sx={{ position: 'relative', width: '100%', height: '100%' }}>
      <Paper elevation={2} sx={{ position: 'absolute', top: 16, left: 16, zIndex: 10, p: 2, minWidth: 250 }}>
        <Typography variant="h6" gutterBottom>{projectName}</Typography>
        <Divider sx={{ my: 1 }} />
        {stats && (
          <Stack spacing={1}>
            <Box display="flex" justifyContent="space-between">
              <Typography variant="body2" color="textSecondary">Nodos:</Typography>
              <Chip label={stats.total_nodes} size="small" color="primary" />
            </Box>
            <Box display="flex" justifyContent="space-between">
              <Typography variant="body2" color="textSecondary">Relaciones:</Typography>
              <Chip label={stats.total_relationships} size="small" color="secondary" />
            </Box>
          </Stack>
        )}
      </Paper>

      <Paper elevation={2} sx={{ position: 'absolute', top: 16, right: 16, zIndex: 10, p: 1 }}>
        <ButtonGroup orientation="vertical" variant="contained">
          <Tooltip title="Acercar">
            <IconButton onClick={handleZoomIn} size="small"><ZoomInIcon /></IconButton>
          </Tooltip>
          <Tooltip title="Alejar">
            <IconButton onClick={handleZoomOut} size="small"><ZoomOutIcon /></IconButton>
          </Tooltip>
          <Tooltip title="Centrar">
            <IconButton onClick={handleCenter} size="small"><CenterIcon /></IconButton>
          </Tooltip>
          <Tooltip title="Recargar">
            <IconButton onClick={loadGraphData} size="small"><RefreshIcon /></IconButton>
          </Tooltip>
        </ButtonGroup>
      </Paper>

      {selectedNode && (
        <Card sx={{ position: 'absolute', bottom: 16, left: 16, zIndex: 10, maxWidth: 400 }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">Información del Nodo</Typography>
              <IconButton size="small" onClick={handleCloseNodeInfo}><CloseIcon /></IconButton>
            </Box>
            <Stack spacing={2}>
              <Box>
                <Typography variant="body2" color="textSecondary">Nombre:</Typography>
                <Typography variant="body1" fontWeight="bold">{selectedNode.name}</Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="textSecondary">Tipo:</Typography>
                <Chip label={selectedNode.type} size="small" sx={{ bgcolor: selectedNode.color, color: 'white' }} />
              </Box>
              {selectedNode.description && (
                <Box>
                  <Typography variant="body2" color="textSecondary">Descripción:</Typography>
                  <Typography variant="body2">{selectedNode.description}</Typography>
                </Box>
              )}
              <Box>
                <Typography variant="body2" color="textSecondary">Conexiones:</Typography>
                <Typography variant="body1">{highlightNodes.size - 1} nodos conectados</Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      )}

      <Paper elevation={2} sx={{ position: 'absolute', bottom: 16, right: 16, zIndex: 10, p: 2, maxWidth: 200 }}>
        <Typography variant="subtitle2" gutterBottom>Tipos de Nodos</Typography>
        <Stack spacing={0.5}>
          {['Project', 'Function', 'Class', 'Service', 'API', 'Database'].map(type => (
            <Box key={type} display="flex" alignItems="center" gap={1}>
              <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: getNodeColor(type) }} />
              <Typography variant="caption">{type}</Typography>
            </Box>
          ))}
        </Stack>
      </Paper>

      <Box sx={{ width: '100%', height: '100%', minHeight: 600 }}>
        <ForceGraph2D
          ref={graphRef}
          graphData={graphData}
          nodeId="id"
          nodeLabel="name"
          nodeCanvasObject={nodeCanvasObject}
          onNodeClick={handleNodeClick}
          nodeRelSize={6}
          linkWidth={link => highlightLinks.has(link) ? 2 : 1}
          linkDirectionalParticles={2}
          linkDirectionalParticleWidth={link => highlightLinks.has(link) ? 2 : 1}
          cooldownTicks={100}
          onEngineStop={() => graphRef.current && graphRef.current.zoomToFit(400)}
        />
      </Box>
    </Box>
  );
};

export default GraphVisualizer;