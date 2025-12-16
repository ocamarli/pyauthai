import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  TextField,
  Button,
  Grid,
  FormControlLabel,
  Switch,
  Alert,
  CircularProgress,
  Divider,
  Chip,
  InputAdornment,
  IconButton
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Science as TestIcon,
  Cable as ConnectIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon
} from '@mui/icons-material';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';

const databaseService = {
  testConnection: async (config) => {
    const response = await fetch(`${API_BASE_URL}/api/database/test-connection`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });
    return response.json();
  },
  
  connect: async (config) => {
    const response = await fetch(`${API_BASE_URL}/api/database/connect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });
    return response.json();
  }
};

const defaultPorts = {
  mongodb: 27017,
  postgresql: 5432
};

const connectionExamples = {
  mongodb: {
    host: 'localhost',
    database: 'myapp',
    username: 'admin',
    description: 'For local MongoDB without auth, leave username/password empty'
  },
  postgresql: {
    host: 'localhost',
    database: 'postgres',
    username: 'postgres',
    description: 'PostgreSQL requires username and password'
  },
  azureCosmos: {
    host: 'c-postgresdemosbside.xs2wlttrvi3sho.postgres.cosmos.azure.com',
    database: 'citus',
    username: 'citus',
    description: 'Azure Cosmos DB requires SSL and IP whitelisting'
  }
};

export const DatabaseConnection = ({ 
  dbType, 
  onConnectionSuccess, 
  onConnectionError,
  loading,
  setLoading 
}) => {
  const [config, setConfig] = useState({
    host: 'localhost',
    port: defaultPorts[dbType] || 5432,
    database: '',
    username: '',
    password: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [errors, setErrors] = useState({});
  const [useAuth, setUseAuth] = useState(dbType === 'postgresql');
  
  // Detectar si es Azure Cosmos DB
  const isAzureCosmosDB = config.host.toLowerCase().includes('.cosmos.azure.com');

  // Initialize with example values
  useEffect(() => {
    const example = connectionExamples[dbType];
    if (example) {
      setConfig(prev => ({
        ...prev,
        host: example.host,
        port: defaultPorts[dbType],
        database: example.database,
        username: useAuth ? example.username : '',
        password: ''
      }));
    }
  }, [dbType, useAuth]);

  const validateConfig = () => {
    const newErrors = {};
    
    if (!config.host.trim()) {
      newErrors.host = 'Host is required';
    }
    
    if (!config.database.trim()) {
      newErrors.database = 'Database name is required';
    }
    
    if (config.port < 1 || config.port > 65535) {
      newErrors.port = 'Port must be between 1 and 65535';
    }
    
    if (useAuth || dbType === 'postgresql') {
      if (!config.username.trim()) {
        newErrors.username = 'Username is required';
      }
      if (!config.password.trim()) {
        newErrors.password = 'Password is required';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field) => (event) => {
    const value = field === 'port' ? parseInt(event.target.value) || '' : event.target.value;
    setConfig(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleTestConnection = async () => {
    if (!validateConfig()) {
      return;
    }

    setLoading(true);
    setTestResult(null);

    try {
      const testConfig = {
        db_type: dbType,
        host: config.host,
        port: config.port,
        database: config.database,
        username: useAuth ? config.username : null,
        password: useAuth ? config.password : null
      };

      console.log('🔍 Testing connection:', { ...testConfig, password: '***' });
      
      const response = await databaseService.testConnection(testConfig);
      
      if (response.success) {
        setTestResult({ success: true, message: 'Connection test successful!' });
        console.log('✅ Connection test successful');
      } else {
        setTestResult({ success: false, message: response.error || 'Connection test failed' });
        console.error('❌ Connection test failed:', response.error);
      }
    } catch (error) {
      console.error('❌ Connection test error:', error);
      setTestResult({ success: false, message: `Connection error: ${error.message}` });
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    if (!validateConfig()) {
      return;
    }

    setLoading(true);

    try {
      const connectionConfig = {
        db_type: dbType,
        host: config.host,
        port: config.port,
        database: config.database,
        username: useAuth ? config.username : null,
        password: useAuth ? config.password : null
      };

      console.log('🔗 Connecting to database:', { ...connectionConfig, password: '***' });
      
      const response = await databaseService.connect(connectionConfig);
      
      if (response.success) {
        console.log('✅ Connected successfully');
        onConnectionSuccess(connectionConfig);
      } else {
        console.error('❌ Connection failed:', response.error);
        onConnectionError(response.error || 'Connection failed');
      }
    } catch (error) {
      console.error('❌ Connection error:', error);
      onConnectionError(`Connection error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const example = connectionExamples[dbType];

  return (
    <Box>
      <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
        🔧 Configure {dbType === 'mongodb' ? 'MongoDB' : 'PostgreSQL'} Connection
        {isAzureCosmosDB && (
          <Chip 
            label="☁️ Azure Cosmos DB (SSL Required)" 
            color="primary" 
            size="small" 
            sx={{ ml: 2 }} 
          />
        )}
      </Typography>
      
      {example && (
        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="body2">
            <strong>💡 Tip:</strong> {example.description}
          </Typography>
        </Alert>
      )}

      {isAzureCosmosDB && (
        <Alert severity="success" sx={{ mb: 3 }}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            <strong>☁️ Azure Cosmos DB Detected!</strong>
          </Typography>
          <Typography variant="body2">
            • SSL connection will be enabled automatically<br/>
            • Connection timeout set to 30 seconds<br/>
            • Make sure your IP is whitelisted in Azure Portal
          </Typography>
        </Alert>
      )}

      {dbType === 'postgresql' && !isAzureCosmosDB && (
        <Box sx={{ mb: 3 }}>
          <Button
            variant="outlined"
            size="small"
            onClick={() => {
              const azure = connectionExamples.azureCosmos;
              setConfig({
                host: azure.host,
                port: 5432,
                database: azure.database,
                username: azure.username,
                password: 'Postgres16'
              });
            }}
          >
            ☁️ Use Azure Cosmos DB Example
          </Button>
        </Box>
      )}

      <Grid container spacing={3}>
        {/* Connection Form */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Connection Details
              </Typography>
              
              <Grid container spacing={3}>
                {/* Host */}
                <Grid item xs={12} sm={8}>
                  <TextField
                    fullWidth
                    label="Host"
                    placeholder="localhost"
                    value={config.host}
                    onChange={handleInputChange('host')}
                    error={!!errors.host}
                    helperText={errors.host || 'Database server hostname or IP'}
                    disabled={loading}
                  />
                </Grid>

                {/* Port */}
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Port"
                    type="number"
                    value={config.port}
                    onChange={handleInputChange('port')}
                    error={!!errors.port}
                    helperText={errors.port || `Default: ${defaultPorts[dbType]}`}
                    disabled={loading}
                  />
                </Grid>

                {/* Database */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Database Name"
                    placeholder={example?.database || 'mydatabase'}
                    value={config.database}
                    onChange={handleInputChange('database')}
                    error={!!errors.database}
                    helperText={errors.database || 'Name of the database to connect to'}
                    disabled={loading}
                  />
                </Grid>

                {/* Authentication Toggle for MongoDB */}
                {dbType === 'mongodb' && (
                  <Grid item xs={12}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={useAuth}
                          onChange={(e) => setUseAuth(e.target.checked)}
                          disabled={loading}
                        />
                      }
                      label="Use Authentication"
                    />
                  </Grid>
                )}

                {/* Username & Password */}
                {(useAuth || dbType === 'postgresql') && (
                  <>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Username"
                        placeholder={example?.username || 'username'}
                        value={config.username}
                        onChange={handleInputChange('username')}
                        error={!!errors.username}
                        helperText={errors.username}
                        disabled={loading}
                        autoComplete="username"
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Password"
                        type={showPassword ? 'text' : 'password'}
                        value={config.password}
                        onChange={handleInputChange('password')}
                        error={!!errors.password}
                        helperText={errors.password}
                        disabled={loading}
                        autoComplete="current-password"
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                onClick={() => setShowPassword(!showPassword)}
                                edge="end"
                                disabled={loading}
                              >
                                {showPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </Grid>
                  </>
                )}
              </Grid>

              <Divider sx={{ my: 3 }} />

              {/* Action Buttons */}
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  startIcon={loading ? <CircularProgress size={20} /> : <TestIcon />}
                  onClick={handleTestConnection}
                  disabled={loading}
                >
                  Test Connection
                </Button>
                
                <Button
                  variant="contained"
                  startIcon={loading ? <CircularProgress size={20} /> : <ConnectIcon />}
                  onClick={handleConnect}
                  disabled={loading}
                  sx={{
                    background: 'linear-gradient(45deg, #6366f1 30%, #06d6a0 90%)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #5b5cf6 30%, #05c39a 90%)'
                    }
                  }}
                >
                  Connect
                </Button>
              </Box>

              {/* Test Result */}
              {testResult && (
                <Box sx={{ mt: 3 }}>
                  <Alert 
                    severity={testResult.success ? 'success' : 'error'}
                    icon={testResult.success ? <SuccessIcon /> : <ErrorIcon />}
                  >
                    {testResult.message}
                  </Alert>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Connection Info */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: 'fit-content' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Connection Preview
              </Typography>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Database Type
                  </Typography>
                  <Box>
                    <Chip 
                      label={dbType === 'mongodb' ? 'MongoDB' : 'PostgreSQL'}
                      color="primary"
                      size="small"
                    />
                  </Box>
                </Box>
                
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Connection String Preview
                  </Typography>
                  <Typography variant="body2" sx={{ 
                    fontFamily: 'monospace',
                    backgroundColor: 'grey.100',
                    p: 1,
                    borderRadius: 1,
                    fontSize: '0.75rem'
                  }}>
                    {dbType === 'mongodb' 
                      ? `mongodb://${config.host}:${config.port}/${config.database}`
                      : `postgresql://${config.host}:${config.port}/${config.database}${isAzureCosmosDB ? '?sslmode=require' : ''}`
                    }
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Status
                  </Typography>
                  <Box>
                    <Chip 
                      label="Not Connected"
                      color="default"
                      size="small"
                      variant="outlined"
                    />
                  </Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
