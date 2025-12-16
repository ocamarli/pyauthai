import React from 'react';
import {
  Card,
  CardContent,
  CardActionArea,
  Typography,
  Box,
  Grid,
  Chip,
  Alert,
  alpha
} from '@mui/material';
import {
  AccountTree as MongoIcon,
  Storage as PostgreSQLIcon,
  DataObject as DefaultIcon
} from '@mui/icons-material';

const databaseInfo = {
  mongodb: {
    name: 'MongoDB',
    description: 'NoSQL document database for flexible data models',
    icon: MongoIcon,
    color: '#4DB33D',
    features: ['Document Store', 'JSON-like', 'Flexible Schema']
  },
  postgresql: {
    name: 'PostgreSQL',
    description: 'Advanced open-source relational database',
    icon: PostgreSQLIcon,
    color: '#336791',
    features: ['SQL Standard', 'ACID Compliant', 'Advanced Features']
  }
};

export const DatabaseSelector = ({ 
  availableDatabases, 
  selectedDbType, 
  onSelect 
}) => {
  if (availableDatabases.length === 0) {
    return (
      <Box>
        <Alert severity="warning" sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            No Database Drivers Available
          </Typography>
          <Typography variant="body2">
            To use Database Intelligence, install the required drivers:
          </Typography>
          <Box component="pre" sx={{ mt: 1, fontSize: '0.8rem', fontFamily: 'monospace' }}>
            {`pip install pymongo          # For MongoDB
pip install psycopg2-binary  # For PostgreSQL`}
          </Box>
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
        🎯 Select Database Type
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Choose the type of database you want to connect to. Only installed drivers are shown.
      </Typography>

      <Grid container spacing={3}>
        {availableDatabases.map((dbType) => {
          const info = databaseInfo[dbType] || {
            name: dbType.toUpperCase(),
            description: `${dbType} database`,
            icon: DefaultIcon,
            color: '#757575',
            features: ['Database']
          };

          const IconComponent = info.icon;
          const isSelected = selectedDbType === dbType;

          return (
            <Grid item xs={12} md={6} key={dbType}>
              <Card 
                sx={{ 
                  height: '100%',
                  transition: 'all 0.3s ease',
                  border: isSelected ? `2px solid ${info.color}` : '2px solid transparent',
                  transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                  '&:hover': {
                    transform: 'scale(1.02)',
                    boxShadow: 4,
                    backgroundColor: alpha(info.color, 0.05)
                  }
                }}
              >
                <CardActionArea 
                  onClick={() => onSelect(dbType)}
                  sx={{ height: '100%', p: 1 }}
                >
                  <CardContent sx={{ textAlign: 'center', height: '100%' }}>
                    {/* Database Icon */}
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        backgroundColor: alpha(info.color, 0.1),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 16px auto',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          backgroundColor: alpha(info.color, 0.2),
                          transform: 'rotate(5deg)'
                        }
                      }}
                    >
                      <IconComponent 
                        sx={{ 
                          fontSize: 40, 
                          color: info.color 
                        }} 
                      />
                    </Box>

                    {/* Database Name */}
                    <Typography variant="h5" gutterBottom sx={{ 
                      fontWeight: 'bold',
                      color: info.color
                    }}>
                      {info.name}
                    </Typography>

                    {/* Description */}
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {info.description}
                    </Typography>

                    {/* Features */}
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
                      {info.features.map((feature) => (
                        <Chip
                          key={feature}
                          label={feature}
                          size="small"
                          variant="outlined"
                          sx={{
                            borderColor: info.color,
                            color: info.color,
                            '&:hover': {
                              backgroundColor: alpha(info.color, 0.1)
                            }
                          }}
                        />
                      ))}
                    </Box>

                    {/* Selected Indicator */}
                    {isSelected && (
                      <Box sx={{ mt: 2 }}>
                        <Chip
                          label="Selected"
                          color="primary"
                          size="small"
                          sx={{
                            backgroundColor: info.color,
                            color: 'white',
                            fontWeight: 'bold'
                          }}
                        />
                      </Box>
                    )}
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {selectedDbType && (
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Alert severity="success">
            <Typography variant="body1">
              ✅ <strong>{databaseInfo[selectedDbType]?.name || selectedDbType}</strong> selected. 
              Click "Next" or configure the connection details.
            </Typography>
          </Alert>
        </Box>
      )}
    </Box>
  );
};
