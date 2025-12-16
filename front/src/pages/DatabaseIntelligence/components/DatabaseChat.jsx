import React, { useState, useRef, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  TextField,
  Button,
  Paper,
  Alert,
  CircularProgress,
  Chip,
  IconButton,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Collapse,
  Grid,
  Divider,
  useTheme,
  alpha
} from '@mui/material';
import {
  Send as SendIcon,
  Psychology as AIIcon,
  Person as UserIcon,
  Code as QueryIcon,
  TableChart as DataIcon,
  ExpandMore as ExpandIcon,
  ExpandLess as CollapseIcon,
  ContentCopy as CopyIcon,
  LinkOff as DisconnectIcon,
  Refresh as RefreshIcon,
  Storage as DatabaseIcon,
  Chat as ChatIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000';

const databaseService = {
  chatWithDatabase: async (chatRequest) => {
    const response = await fetch(`${API_BASE_URL}/api/database/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(chatRequest)
    });
    return response.json();
  }
};

const EXAMPLE_QUESTIONS = [
  "¿Cuántas tablas/colecciones hay?",
  "¿Qué datos hay en la tabla users?", 
  "Muéstrame los primeros 10 registros",
  "¿Cuál es la estructura de la base de datos?",
  "¿Hay datos en todas las tablas?"
];

export const DatabaseChat = ({ 
  dbType, 
  schema, 
  onDisconnect 
}) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  
  const [messages, setMessages] = useState([
    {
      id: Date.now(),
      type: 'ai',
      content: `¡Hola! 👋 Estoy conectado a tu base de datos ${dbType === 'mongodb' ? 'MongoDB' : 'PostgreSQL'}. Puedes hacerme preguntas sobre tus datos en lenguaje natural.`,
      timestamp: new Date()
    }
  ]);
  
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [expandedData, setExpandedData] = useState({});
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || loading) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      console.log('💬 Sending chat message:', inputMessage);
      
      const response = await databaseService.chatWithDatabase({
        query: inputMessage.trim(),
        include_schema: true
      });

      const aiMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: response.response || 'No response received',
        timestamp: new Date(),
        queryExecuted: response.query_executed,
        data: response.data,
        columns: response.columns,
        rowCount: response.row_count,
        success: response.success
      };

      setMessages(prev => [...prev, aiMessage]);
      
      if (response.success) {
        console.log('✅ Chat response received:', {
          hasQuery: !!response.query_executed,
          hasData: !!response.data,
          rowCount: response.row_count
        });
      } else {
        console.error('❌ Chat response failed:', response.error);
      }

    } catch (error) {
      console.error('❌ Chat error:', error);
      const errorMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: `Error: ${error.message || 'Failed to process your message'}`,
        timestamp: new Date(),
        success: false
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleExampleClick = (example) => {
    setInputMessage(example);
    inputRef.current?.focus();
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const toggleDataExpansion = (messageId) => {
    setExpandedData(prev => ({
      ...prev,
      [messageId]: !prev[messageId]
    }));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      console.log('📋 Copied to clipboard');
    });
  };

  const renderMessage = (message) => {
    const isUser = message.type === 'user';
    const hasData = message.data && message.data.length > 0;
    const isExpanded = expandedData[message.id];
    const hasError = message.success === false;

    return (
      <Box
        key={message.id}
        sx={{
          display: 'flex',
          justifyContent: isUser ? 'flex-end' : 'flex-start',
          mb: 3
        }}
      >
        <Paper
          sx={{
            p: 3,
            maxWidth: '85%',
            background: isUser 
              ? `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`
              : hasError
              ? `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${theme.palette.error.dark} 100%)`
              : isDarkMode
              ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
              : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
            color: isUser || hasError ? theme.palette.primary.contrastText : theme.palette.text.primary,
            borderRadius: 3,
            border: !isUser && !hasError ? `1px solid ${alpha(theme.palette.primary.main, 0.1)}` : 'none',
            boxShadow: isUser
              ? `0 8px 25px ${alpha(theme.palette.primary.main, 0.25)}`
              : hasError
              ? `0 8px 25px ${alpha(theme.palette.error.main, 0.25)}`
              : `0 8px 25px ${alpha(theme.palette.common.black, 0.1)}`,
            transition: 'all 0.3s ease-in-out',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: isUser
                ? `0 12px 35px ${alpha(theme.palette.primary.main, 0.35)}`
                : hasError
                ? `0 12px 35px ${alpha(theme.palette.error.main, 0.35)}`
                : `0 12px 35px ${alpha(theme.palette.common.black, 0.15)}`
            }
          }}
        >
          {/* Message Header */}
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
            <Box
              sx={{
                bgcolor: alpha(theme.palette.common.white, isUser || hasError ? 0.2 : 0.1),
                borderRadius: '50%',
                p: 1,
                mr: 1.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {isUser ? (
                <UserIcon sx={{ fontSize: 18, color: isUser || hasError ? 'inherit' : 'primary.main' }} />
              ) : (
                <AIIcon sx={{ fontSize: 18, color: isUser || hasError ? 'inherit' : 'primary.main' }} />
              )}
            </Box>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, opacity: 0.9 }}>
                {isUser ? 'Tú' : 'Asistente IA'}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.7, fontSize: '0.75rem' }}>
                {message.timestamp.toLocaleTimeString()}
              </Typography>
            </Box>
          </Box>

          {/* Message Content */}
          <Typography 
            variant="body1" 
            sx={{ 
              whiteSpace: 'pre-wrap', 
              mb: hasData || message.queryExecuted ? 2 : 0,
              lineHeight: 1.6,
              fontSize: '0.95rem'
            }}
          >
            {message.content}
          </Typography>

          {/* Query Executed */}
          {message.queryExecuted && (
            <Card
              sx={{
                mt: 2,
                background: alpha(theme.palette.common.black, 0.05),
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                borderRadius: 2
              }}
            >
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <QueryIcon sx={{ mr: 1, fontSize: 18, color: isUser || hasError ? 'inherit' : 'primary.main' }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, opacity: 0.9 }}>
                      Query Ejecutado:
                    </Typography>
                  </Box>
                  <Tooltip title="Copiar query">
                    <IconButton 
                      size="small" 
                      onClick={() => copyToClipboard(message.queryExecuted)}
                      sx={{ 
                        color: isUser || hasError ? 'inherit' : 'primary.main',
                        '&:hover': {
                          bgcolor: alpha(theme.palette.primary.main, 0.1)
                        }
                      }}
                    >
                      <CopyIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
                <Paper
                  sx={{
                    p: 1.5,
                    background: alpha(theme.palette.common.black, 0.03),
                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    borderRadius: 1
                  }}
                >
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
                      fontSize: '0.8rem',
                      color: isUser || hasError ? 'inherit' : 'text.primary',
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word'
                    }}
                  >
                    {message.queryExecuted}
                  </Typography>
                </Paper>
              </CardContent>
            </Card>
          )}

          {/* Data Results */}
          {hasData && (
            <Card
              sx={{
                mt: 2,
                background: alpha(theme.palette.common.black, 0.02),
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                borderRadius: 2
              }}
            >
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <DataIcon sx={{ mr: 1, fontSize: 18, color: isUser || hasError ? 'inherit' : 'success.main' }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, opacity: 0.9 }}>
                      Resultados ({message.rowCount} filas):
                    </Typography>
                  </Box>
                  <Tooltip title={isExpanded ? 'Contraer tabla' : 'Expandir tabla'}>
                    <IconButton 
                      size="small"
                      onClick={() => toggleDataExpansion(message.id)}
                      sx={{
                        color: isUser || hasError ? 'inherit' : 'primary.main',
                        transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.3s ease'
                      }}
                    >
                      <ExpandIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
                
                <Collapse in={isExpanded} timeout={300}>
                  <Box sx={{ mt: 2 }}>
                    <TableContainer 
                      component={Paper} 
                      sx={{ 
                        maxHeight: 350,
                        background: alpha(theme.palette.common.white, 0.8),
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        borderRadius: 1,
                        '&::-webkit-scrollbar': {
                          width: '8px',
                          height: '8px'
                        },
                        '&::-webkit-scrollbar-track': {
                          background: alpha(theme.palette.divider, 0.1),
                          borderRadius: '4px'
                        },
                        '&::-webkit-scrollbar-thumb': {
                          background: alpha(theme.palette.primary.main, 0.3),
                          borderRadius: '4px',
                          '&:hover': {
                            background: alpha(theme.palette.primary.main, 0.5)
                          }
                        }
                      }}
                    >
                      <Table size="small" stickyHeader>
                        <TableHead>
                          <TableRow>
                            {(message.columns || Object.keys(message.data[0] || {})).map((column) => (
                              <TableCell 
                                key={column} 
                                sx={{ 
                                  fontWeight: 700,
                                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                                  color: theme.palette.primary.main,
                                  borderBottom: `2px solid ${theme.palette.primary.main}`,
                                  fontSize: '0.8rem',
                                  whiteSpace: 'nowrap'
                                }}
                              >
                                {column}
                              </TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {message.data.slice(0, 10).map((row, index) => (
                            <TableRow 
                              key={index}
                              sx={{
                                '&:nth-of-type(odd)': {
                                  backgroundColor: alpha(theme.palette.action.hover, 0.5)
                                },
                                '&:hover': {
                                  backgroundColor: alpha(theme.palette.primary.main, 0.05)
                                }
                              }}
                            >
                              {(message.columns || Object.keys(row)).map((column) => (
                                <TableCell 
                                  key={column}
                                  sx={{
                                    fontSize: '0.8rem',
                                    maxWidth: '200px',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    color: 'text.primary'
                                  }}
                                >
                                  {typeof row[column] === 'object' 
                                    ? JSON.stringify(row[column], null, 2)
                                    : String(row[column] || '–')
                                  }
                                </TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                    
                    {message.data.length > 10 && (
                      <Alert 
                        severity="info" 
                        sx={{ 
                          mt: 2, 
                          borderRadius: 1,
                          '& .MuiAlert-message': {
                            fontSize: '0.8rem'
                          }
                        }}
                      >
                        Mostrando las primeras 10 filas de {message.data.length} resultados
                      </Alert>
                    )}
                  </Box>
                </Collapse>
              </CardContent>
            </Card>
          )}
        </Paper>
      </Box>
    );
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: isDarkMode 
          ? `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
        p: 3
      }}
    >
      {/* Header */}
      <Card
        sx={{
          mb: 3,
          background: isDarkMode
            ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
            : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
          borderRadius: 2,
          boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.15)}`
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Box
                sx={{
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  borderRadius: '50%',
                  p: 2,
                  mr: 3
                }}
              >
                <ChatIcon sx={{ fontSize: 32, color: 'primary.main' }} />
              </Box>
              <Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 'bold',
                    background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    mb: 1
                  }}
                >
                  Chat con Base de Datos
                </Typography>
                <Typography variant="h6" color="text.secondary">
                  Interactúa con tu {dbType === 'mongodb' ? 'MongoDB' : 'PostgreSQL'} usando lenguaje natural
                </Typography>
              </Box>
            </Box>
            
            <Button
              variant="outlined"
              color="error"
              startIcon={<DisconnectIcon />}
              onClick={onDisconnect}
              size="large"
              sx={{
                borderRadius: 2,
                px: 3,
                py: 1,
                fontWeight: 600,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: `0 6px 20px ${alpha(theme.palette.error.main, 0.25)}`
                }
              }}
            >
              Desconectar
            </Button>
          </Box>
          
          {schema && (
            <Card
              variant="outlined"
              sx={{
                background: alpha(theme.palette.success.main, 0.05),
                border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
                borderRadius: 2
              }}
            >
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <CheckCircleIcon sx={{ mr: 2, color: 'success.main' }} />
                  <Typography variant="body1" color="text.primary">
                    Conectado a <strong style={{ color: theme.palette.success.main }}>{schema.database_name}</strong> con {schema.total_collections || schema.total_tables || 0} entidades
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      {/* Example Questions */}
      {messages.length === 1 && (
        <Card
          sx={{
            mb: 3,
            background: isDarkMode
              ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
              : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
            border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            borderRadius: 2
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'primary.main', mb: 2 }}>
              💡 Preguntas de ejemplo:
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
              {EXAMPLE_QUESTIONS.map((example, index) => (
                <Chip
                  key={index}
                  label={example}
                  variant="outlined"
                  onClick={() => handleExampleClick(example)}
                  sx={{
                    cursor: 'pointer',
                    borderColor: alpha(theme.palette.primary.main, 0.3),
                    color: 'primary.main',
                    fontWeight: 500,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                      color: 'primary.contrastText',
                      transform: 'translateY(-2px)',
                      boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.25)}`
                    }
                  }}
                />
              ))}
            </Box>
          </CardContent>
        </Card>
      )}

      <Grid container spacing={3}>
        {/* Messages Area */}
        <Grid item xs={12}>
          <Paper 
            sx={{ 
              minHeight: '500px',
              maxHeight: '600px',
              p: 3, 
              overflow: 'auto',
              background: isDarkMode
                ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`
                : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
              border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
              borderRadius: 2,
              mb: 3,
              position: 'relative',
              backgroundImage: `radial-gradient(circle at 20% 50%, ${alpha(theme.palette.secondary.main, 0.05)} 0%, transparent 50%)`,
              '&::-webkit-scrollbar': {
                width: '8px',
              },
              '&::-webkit-scrollbar-track': {
                background: alpha(theme.palette.divider, 0.1),
                borderRadius: '4px'
              },
              '&::-webkit-scrollbar-thumb': {
                background: alpha(theme.palette.primary.main, 0.3),
                borderRadius: '4px',
                '&:hover': {
                  background: alpha(theme.palette.primary.main, 0.5)
                }
              }
            }}
          >
            {messages.map(renderMessage)}
            
            {loading && (
              <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 3 }}>
                <Paper 
                  sx={{ 
                    p: 3,
                    background: isDarkMode
                      ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
                      : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                    borderRadius: 3,
                    boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.15)}`
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <CircularProgress 
                      size={24} 
                      thickness={3} 
                      sx={{ mr: 2, color: 'primary.main' }} 
                    />
                    <Typography variant="body1" sx={{ color: 'text.primary', fontWeight: 500 }}>
                      IA está procesando tu consulta...
                    </Typography>
                  </Box>
                </Paper>
              </Box>
            )}
            
            <div ref={messagesEndRef} />
          </Paper>

          {/* Input Area */}
          <Paper 
            sx={{ 
              p: 3,
              background: isDarkMode
                ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
                : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
              border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
              borderRadius: 2,
              boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.15)}`
            }}
          >
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
              <TextField
                ref={inputRef}
                fullWidth
                multiline
                maxRows={4}
                placeholder="Pregunta sobre tu base de datos en lenguaje natural... (ej: 'Muéstrame todos los usuarios' o '¿Cuántos registros hay?')"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={loading}
                variant="outlined"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    background: alpha(theme.palette.background.paper, 0.8),
                    '&:hover fieldset': {
                      borderColor: theme.palette.primary.main,
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: theme.palette.primary.main,
                      borderWidth: 2
                    }
                  }
                }}
              />
              <Button
                variant="contained"
                endIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || loading}
                size="large"
                sx={{
                  minWidth: '140px',
                  py: 2,
                  borderRadius: 2,
                  fontWeight: 600,
                  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.secondary.dark} 100%)`,
                    transform: 'translateY(-2px)',
                    boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.35)}`
                  },
                  '&:disabled': {
                    background: alpha(theme.palette.action.disabled, 0.3)
                  }
                }}
              >
                {loading ? 'Enviando...' : 'Enviar'}
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};