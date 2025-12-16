import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Button,
  Chip,
  Alert,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Divider,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  ExpandMore as ExpandIcon,
  Chat as ChatIcon,
  Refresh as RefreshIcon,
  LinkOff as DisconnectIcon,
  TableChart as TableIcon,
  AccountTree as CollectionIcon,
  Info as InfoIcon
} from '@mui/icons-material';

export const DatabaseSchema = ({ 
  dbType, 
  schema, 
  loading, 
  onStartChat, 
  onDisconnect,
  onRefreshSchema 
}) => {
  const [expandedEntity, setExpandedEntity] = useState(null);

  const handleEntityExpand = (entityName) => {
    setExpandedEntity(expandedEntity === entityName ? null : entityName);
  };

  const renderEntityIcon = (entityType) => {
    return dbType === 'mongodb' ? <CollectionIcon /> : <TableIcon />;
  };

  const renderEntityDetails = (entity) => {
    if (dbType === 'mongodb') {
      return (
        <Box>
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={6}>
              <Typography variant="body2" color="text.secondary">
                Documents: <strong>{entity.document_count?.toLocaleString() || 0}</strong>
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="body2" color="text.secondary">
                Has Data: <strong>{entity.has_data ? 'Yes' : 'No'}</strong>
              </Typography>
            </Grid>
          </Grid>
          
          {entity.sample_fields && entity.sample_fields.length > 0 && (
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Sample Fields:
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {entity.sample_fields.map((field) => (
                  <Chip key={field} label={field} size="small" variant="outlined" />
                ))}
              </Box>
            </Box>
          )}
        </Box>
      );
    } else {
      // PostgreSQL
      return (
        <Box>
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={4}>
              <Typography variant="body2" color="text.secondary">
                Rows: <strong>{entity.row_count?.toLocaleString() || 0}</strong>
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body2" color="text.secondary">
                Type: <strong>{entity.type || 'table'}</strong>
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body2" color="text.secondary">
                Has Data: <strong>{entity.has_data ? 'Yes' : 'No'}</strong>
              </Typography>
            </Grid>
          </Grid>
          
          {entity.columns && entity.columns.length > 0 && (
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Columns:
              </Typography>
              <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 200 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Nullable</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {entity.columns.map((column) => (
                      <TableRow key={column.name}>
                        <TableCell component="th" scope="row">
                          <strong>{column.name}</strong>
                        </TableCell>
                        <TableCell>
                          <Chip label={column.type} size="small" color="primary" variant="outlined" />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={column.nullable ? 'Yes' : 'No'}
                            size="small"
                            color={column.nullable ? 'default' : 'success'}
                            variant="outlined"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </Box>
      );
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 4 }}>
        <CircularProgress sx={{ mb: 2 }} />
        <Typography variant="body1">Loading database schema...</Typography>
      </Box>
    );
  }

  if (!schema) {
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Schema Not Available
        </Typography>
        <Typography variant="body2">
          Unable to load database schema. Please check your connection.
        </Typography>
      </Alert>
    );
  }

  const entities = dbType === 'mongodb' 
    ? schema.collections || [] 
    : schema.tables || [];
    
  const entityTypeName = dbType === 'mongodb' ? 'collections' : 'tables';
  const totalEntities = entities.length;
  const entitiesWithData = entities.filter(e => e.has_data).length;

  return (
    <Box>
      <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
        📊 Database Schema - {schema.database_name}
      </Typography>

      {/* Schema Summary */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Schema Overview
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={6} sm={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="primary" sx={{ fontWeight: 'bold' }}>
                      {totalEntities}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total {entityTypeName}
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={6} sm={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="success.main" sx={{ fontWeight: 'bold' }}>
                      {entitiesWithData}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      With Data
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={6} sm={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="info.main" sx={{ fontWeight: 'bold' }}>
                      {dbType === 'mongodb' ? 'NoSQL' : 'SQL'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Database Type
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={6} sm={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Chip 
                      label="Connected"
                      color="success"
                      icon={<InfoIcon />}
                    />
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      Status
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Actions
              </Typography>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button
                  variant="contained"
                  startIcon={<ChatIcon />}
                  onClick={onStartChat}
                  size="large"
                  sx={{
                    background: 'linear-gradient(45deg, #6366f1 30%, #06d6a0 90%)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #5b5cf6 30%, #05c39a 90%)'
                    }
                  }}
                >
                  Start AI Chat
                </Button>
                
                <Button
                  variant="outlined"
                  startIcon={<RefreshIcon />}
                  onClick={onRefreshSchema}
                  disabled={loading}
                >
                  Refresh Schema
                </Button>
                
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<DisconnectIcon />}
                  onClick={onDisconnect}
                >
                  Disconnect
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Entities List */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
            <Typography variant="h6">
              {entityTypeName.charAt(0).toUpperCase() + entityTypeName.slice(1)} 
              ({totalEntities})
            </Typography>
          </Box>

          {totalEntities === 0 ? (
            <Alert severity="info">
              <Typography variant="body2">
                No {entityTypeName} found in this database.
              </Typography>
            </Alert>
          ) : (
            <Box>
              {entities.map((entity) => (
                <Accordion 
                  key={entity.name}
                  expanded={expandedEntity === entity.name}
                  onChange={() => handleEntityExpand(entity.name)}
                  sx={{ mb: 1 }}
                >
                  <AccordionSummary expandIcon={<ExpandIcon />}>
                    <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexGrow: 1 }}>
                        {renderEntityIcon(entity.type)}
                        <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                          {entity.name}
                        </Typography>
                      </Box>
                      
                      <Box sx={{ display: 'flex', gap: 1, mr: 2 }}>
                        {entity.has_data ? (
                          <Chip label="Has Data" color="success" size="small" />
                        ) : (
                          <Chip label="Empty" color="default" size="small" />
                        )}
                        
                        <Chip 
                          label={dbType === 'mongodb'
                            ? `${entity.document_count || 0} docs`
                            : `${entity.row_count || 0} rows`
                          }
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                    </Box>
                  </AccordionSummary>
                  
                  <AccordionDetails>
                    <Divider sx={{ mb: 2 }} />
                    {renderEntityDetails(entity)}
                  </AccordionDetails>
                </Accordion>
              ))}
            </Box>
          )}
        </CardContent>
      </Card>

      {totalEntities > 0 && (
        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <Alert severity="success">
            <Typography variant="body1">
              Schema loaded successfully! You can now chat with your database using natural language.
            </Typography>
          </Alert>
        </Box>
      )}
    </Box>
  );
};
