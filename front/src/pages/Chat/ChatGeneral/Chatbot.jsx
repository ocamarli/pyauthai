import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  CircularProgress,
  Divider,
  Stack,
  Tooltip,
  Chip,
  Collapse,
  Button,
  Menu,
  MenuItem,
  ListItem,
  ListItemText,
  ListItemIcon,
  Alert,
  Fab,
  Card,
  CardContent,
  useTheme,
  alpha,
  Fade,
  Slide
} from '@mui/material';
import {
  Send as SendIcon,
  Code as CodeIcon,
  ContentCopy as CopyIcon,
  DataUsage as DataUsageIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Delete as DeleteIcon,
  Clear as ClearIcon,
  Chat as ChatIcon,
  Refresh as RefreshIcon,
  KeyboardArrowDown as ArrowDownIcon,
  SmartToy as SmartToyIcon,
  Person as PersonIcon,
  MenuOpen as MenuOpenIcon,
  AutoAwesome as AutoAwesomeIcon
} from '@mui/icons-material';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import axios from 'axios';

// Editor de código mejorado
const CodeEditor = ({ language, code }) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [code]);

  return (
    <Box sx={{ position: 'relative', my: 2 }}>
      <Box sx={{
        position: 'absolute',
        top: 8,
        right: 8,
        zIndex: 1,
        bgcolor: alpha(theme.palette.background.paper, 0.9),
        borderRadius: '6px',
        backdropFilter: 'blur(10px)'
      }}>
        <Tooltip title={copied ? "¡Copiado!" : "Copiar código"}>
          <IconButton 
            size="small" 
            onClick={handleCopy}
            sx={{
              color: copied ? 'success.main' : 'text.primary',
              '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.1) }
            }}
          >
            <CopyIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
      
      <SyntaxHighlighter
        language={language || 'javascript'}
        style={isDarkMode ? vscDarkPlus : vs}
        customStyle={{ 
          borderRadius: '12px', 
          padding: '16px',
          border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
          fontSize: '14px'
        }}
      >
        {code}
      </SyntaxHighlighter>
    </Box>
  );
};

// Componente de mensaje con estilo consistente
const ChatMessage = React.memo(({ message, isUser }) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  const [tokenInfoExpanded, setTokenInfoExpanded] = useState(false);
  const [showTimestamp, setShowTimestamp] = useState(false);

  const components = {
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      return !inline && match ? (
        <CodeEditor 
          language={match[1]}
          code={String(children).replace(/\n$/, '')}
        />
      ) : (
        <code 
          className={className} 
          style={{
            backgroundColor: alpha(theme.palette.primary.main, 0.1),
            padding: '2px 6px',
            borderRadius: '4px',
            fontSize: '0.9em'
          }}
          {...props}
        >
          {children}
        </code>
      );
    }
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Sin timestamp';
    try {
      const date = new Date(timestamp);
      return date.toLocaleString('es-MX', {
        timeZone: 'America/Mexico_City',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
    } catch (error) {
      return 'Timestamp inválido';
    }
  };

  return (
    <Fade in={true} timeout={300}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: isUser ? 'flex-end' : 'flex-start',
          mb: 3,
          maxWidth: '85%',
          alignSelf: isUser ? 'flex-end' : 'flex-start'
        }}
      >
        {/* Avatar y nombre */}
        <Box 
          sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            mb: 0.5,
            flexDirection: isUser ? 'row-reverse' : 'row'
          }}
        >
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              bgcolor: isUser ? 'primary.main' : 'secondary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 1
            }}
          >
            {isUser ? (
              <PersonIcon sx={{ color: 'white', fontSize: 18 }} />
            ) : (
              <SmartToyIcon sx={{ color: 'white', fontSize: 18 }} />
            )}
          </Box>
          <Typography 
            variant="caption" 
            sx={{ 
              color: 'text.secondary',
              fontWeight: 500
            }}
          >
            {isUser ? 'Tú' : 'Asistente IA'}
          </Typography>
        </Box>

        {/* Mensaje con estilo BaseConocimiento */}
        <Card
          sx={{
            background: isUser 
              ? `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`
              : isDarkMode
                ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
                : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
            color: isUser ? 'primary.contrastText' : 'text.primary',
            borderRadius: isUser ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
            border: `1px solid ${alpha(theme.palette.primary.main, isUser ? 0 : 0.1)}`,
            transition: 'all 0.3s ease-in-out',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.15)}`,
              border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`
            }
          }}
        >
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            {isUser ? (
              <Typography sx={{ whiteSpace: 'pre-wrap' }}>
                {message.content}
              </Typography>
            ) : (
              <ReactMarkdown components={components}>
                {message.content}
              </ReactMarkdown>
            )}
            
            {/* Información de tokens */}
            {message.token_usage && !isUser && (
              <>
                <Box 
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    cursor: 'pointer',
                    userSelect: 'none',
                    mt: 2,
                    p: 1,
                    borderRadius: 1,
                    transition: 'all 0.2s ease',
                    '&:hover': { 
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      transform: 'scale(1.02)'
                    }
                  }}
                  onClick={() => setTokenInfoExpanded(!tokenInfoExpanded)}
                >
                  <DataUsageIcon fontSize="small" sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>
                    Información de uso
                  </Typography>
                  <Box sx={{ ml: 'auto' }}>
                    {tokenInfoExpanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
                  </Box>
                </Box>

                <Collapse in={tokenInfoExpanded}>
                  <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap' }}>
                    <Chip
                      label={`Prompt: ${message.token_usage.prompt_tokens.toLocaleString()}`}
                      size="small"
                      variant="outlined"
                      color="primary"
                    />
                    <Chip
                      label={`Respuesta: ${message.token_usage.completion_tokens.toLocaleString()}`}
                      size="small"
                      variant="outlined"
                      color="secondary"
                    />
                    <Chip
                      label={`Total: ${message.token_usage.total_tokens.toLocaleString()}`}
                      size="small"
                      variant="outlined"
                      color="success"
                    />
                  </Stack>
                </Collapse>
              </>
            )}
          </CardContent>
        </Card>

        {/* Timestamp */}
        <Typography 
          variant="caption" 
          sx={{ 
            mt: 0.5,
            opacity: 0.6,
            fontSize: '0.7em',
            cursor: 'pointer',
            transition: 'opacity 0.2s ease',
            '&:hover': { opacity: 1 },
            alignSelf: isUser ? 'flex-end' : 'flex-start'
          }}
          onClick={() => setShowTimestamp(!showTimestamp)}
        >
          {showTimestamp ? formatTimestamp(message.timestamp) : '🕐'}
        </Typography>
      </Box>
    </Fade>
  );
});

// Indicador de escritura con estilo consistente
const TypingIndicator = () => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  
  return (
    <Slide direction="up" in={true} mountOnEnter unmountOnExit>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          mb: 3,
          maxWidth: '85%'
        }}
      >
        {/* Avatar del asistente */}
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            bgcolor: 'secondary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mr: 1,
            mt: 0.5
          }}
        >
          <SmartToyIcon sx={{ color: 'white', fontSize: 18 }} />
        </Box>

        <Card
          sx={{
            background: isDarkMode
              ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
              : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
            borderRadius: '20px 20px 20px 4px',
            border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            animation: 'pulse 2s infinite'
          }}
        >
          <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2 }}>
            <CircularProgress 
              size={20} 
              sx={{ color: 'secondary.main' }}
            />
            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
              El asistente está escribiendo...
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Slide>
  );
};

// Lista de sesiones con estilo consistente
const SessionsList = ({ sessions, currentSessionId, onSelectSession, onDeleteSession, onClearSession, onNewSession }) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);

  const handleMenuClick = (event, session) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedSession(session);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedSession(null);
  };

  const handleDeleteSession = () => {
    if (selectedSession) {
      onDeleteSession(selectedSession.id);
    }
    handleMenuClose();
  };

  const handleClearSession = () => {
    if (selectedSession) {
      onClearSession(selectedSession.id);
    }
    handleMenuClose();
  };

  return (
    <Box 
      sx={{ 
        width: 320, 
        background: isDarkMode
          ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
        height: '100%',
        border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
        borderRadius: '16px 0 0 16px'
      }}
    >
      {/* Header del panel */}
      <Box sx={{ 
        p: 3, 
        borderBottom: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
      }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
          Conversaciones
        </Typography>
        <Button
          fullWidth
          variant="contained"
          startIcon={<AddIcon />}
          onClick={onNewSession}
          sx={{
            borderRadius: '12px',
            py: 1.5
          }}
        >
          Nueva Conversación
        </Button>
      </Box>
      
      <Box sx={{ overflow: 'auto', height: 'calc(100% - 120px)', p: 1 }}>
        {sessions.map((session, index) => (
          <Fade in={true} timeout={300 + (index * 100)} key={session.id}>
            <Card
              sx={{
                mb: 1,
                background: session.id === currentSessionId 
                  ? `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.15)} 0%, ${alpha(theme.palette.secondary.main, 0.15)} 100%)`
                  : 'transparent',
                border: session.id === currentSessionId 
                  ? `1px solid ${alpha(theme.palette.primary.main, 0.3)}`
                  : `1px solid transparent`,
                cursor: 'pointer',
                transition: 'all 0.3s ease-in-out',
                '&:hover': { 
                  transform: 'translateY(-2px)',
                  boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.15)}`,
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`
                }
              }}
              onClick={() => onSelectSession(session.id)}
            >
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <ChatIcon sx={{ 
                    mr: 2, 
                    color: session.id === currentSessionId ? 'primary.main' : 'text.secondary',
                    fontSize: 20 
                  }} />
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography 
                      variant="subtitle2" 
                      sx={{ 
                        fontWeight: session.id === currentSessionId ? 600 : 500,
                        color: session.id === currentSessionId ? 'primary.main' : 'text.primary',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {session.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {session.message_count} mensajes
                    </Typography>
                  </Box>
                  <IconButton
                    size="small"
                    onClick={(e) => handleMenuClick(e, session)}
                    sx={{ 
                      ml: 1,
                      opacity: 0.7,
                      '&:hover': { opacity: 1, bgcolor: alpha(theme.palette.primary.main, 0.1) }
                    }}
                  >
                    <MoreVertIcon fontSize="small" />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          </Fade>
        ))}

        {sessions.length === 0 && (
          <Box sx={{ textAlign: 'center', mt: 4, color: 'text.secondary' }}>
            <ChatIcon sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
            <Typography variant="body2">
              No hay conversaciones aún
            </Typography>
          </Box>
        )}
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            borderRadius: '12px'
          }
        }}
      >
        <MenuItem 
          onClick={handleClearSession}
          sx={{ 
            borderRadius: '8px',
            mx: 1,
            '&:hover': { bgcolor: alpha(theme.palette.warning.main, 0.1) }
          }}
        >
          <ClearIcon sx={{ mr: 1, color: 'warning.main' }} /> 
          Limpiar Mensajes
        </MenuItem>
        <MenuItem 
          onClick={handleDeleteSession} 
          sx={{ 
            color: 'error.main',
            borderRadius: '8px',
            mx: 1,
            '&:hover': { bgcolor: alpha(theme.palette.error.main, 0.1) }
          }}
        >
          <DeleteIcon sx={{ mr: 1 }} /> 
          Eliminar Sesión
        </MenuItem>
      </Menu>
    </Box>
  );
};

// COMPONENTE PRINCIPAL con estilo BaseConocimiento
const Chatbot = () => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  
  // Estados principales (mantener todos los estados originales)
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [showSessions, setShowSessions] = useState(true);
  const [error, setError] = useState(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  
  // Referencias (mantener todas las referencias originales)
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const abortControllerRef = useRef(null);
  const isRequestInProgressRef = useRef(false);
  
  const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:5000'
  console.log(process.env.REACT_APP_API_BASE_URL)
  console.log(process.env.REACT_APP_API_BASE_URLL)
  //const API_BASE_URL='https://backiacoppel2-bpc0eeckfqbzcbhf.eastus2-01.azurewebsites.net'
  // Mantener todas las funciones originales sin cambios
  const scrollToBottom = useCallback(() => {
    if (messagesContainerRef.current) {
      const container = messagesContainerRef.current;
      container.scrollTop = container.scrollHeight;
    }
  }, []);

  const debugTimestamp = useCallback((label, timestamp) => {
    const date = new Date(timestamp);
    const cdmxTime = date.toLocaleString('es-MX', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
    console.log(`🕰️ ${label}:`, {
      iso: timestamp,
      cdmx: cdmxTime,
      utc: date.toUTCString(),
      timestamp: date.getTime()
    });
  }, []);
  
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      debugTimestamp(`Último mensaje (${lastMessage.role})`, lastMessage.timestamp);
    }
  }, [messages, debugTimestamp]);
  
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
      setShowScrollButton(!isNearBottom && messages.length > 5);
    };
    
    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [messages.length]);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/sessions`);
      setSessions(response.data.sessions || []);
    } catch (error) {
      console.error('Error cargando sesiones:', error);
      setError('Error al cargar las sesiones');
    }
  }, [API_BASE_URL]);

  const loadSession = useCallback(async (sessionId) => {
    if (loading || sessionId === currentSessionId) return;
    
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/sessions/${sessionId}`);
      
      setMessages(response.data.messages || []);
      setCurrentSessionId(sessionId);
      setError(null);
      
    } catch (error) {
      console.error('Error cargando sesión:', error);
      setError('Error al cargar la sesión');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, loading, currentSessionId]);

  const handleNewSession = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    setMessages([]);
    setCurrentSessionId(null);
    setError(null);
    setLoading(false);
    isRequestInProgressRef.current = false;
  }, []);

  const handleSelectSession = useCallback((sessionId) => {
    if (sessionId !== currentSessionId) {
      loadSession(sessionId);
    }
  }, [currentSessionId, loadSession]);

  const handleDeleteSession = useCallback(async (sessionId) => {
    try {
      await axios.delete(`${API_BASE_URL}/api/sessions/${sessionId}`);
      
      if (sessionId === currentSessionId) {
        handleNewSession();
      }
      
      await loadSessions();
    } catch (error) {
      console.error('Error eliminando sesión:', error);
      setError('Error al eliminar la sesión');
    }
  }, [API_BASE_URL, currentSessionId, handleNewSession, loadSessions]);

  const handleClearSession = useCallback(async (sessionId) => {
    try {
      await axios.post(`${API_BASE_URL}/api/sessions/${sessionId}/clear`);
      
      if (sessionId === currentSessionId) {
        setMessages([]);
      }
      
      await loadSessions();
    } catch (error) {
      console.error('Error limpiando sesión:', error);
      setError('Error al limpiar la sesión');
    }
  }, [API_BASE_URL, currentSessionId, loadSessions]);

  // Mantener la función de envío original
  const handleSendMessage = useCallback(async () => {
    const trimmedInput = input.trim();
    
    if (!trimmedInput || loading || isRequestInProgressRef.current) {
      console.log('❌ Petición bloqueada:', { trimmedInput: !!trimmedInput, loading, inProgress: isRequestInProgressRef.current });
      return;
    }

    isRequestInProgressRef.current = true;
    
    const requestId = Date.now();
    const now_cdmx = new Date();
    const userTimestamp = now_cdmx.toLocaleString('sv-SE', { timeZone: 'America/Mexico_City' }) + 'Z';
    console.log(`🚀 [${requestId}] INICIANDO PETICIÓN:`, trimmedInput, 'Timestamp CDMX:', userTimestamp);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    const userMessage = {
      id: `${requestId}-user`,
      role: 'user',
      content: trimmedInput,
      timestamp: userTimestamp
    };

    setInput('');
    setLoading(true);
    setError(null);
    
    setMessages(prev => {
      console.log(`📝 [${requestId}] Agregando mensaje de usuario. Total anterior:`, prev.length);
      const newMessages = [...prev, userMessage];
      console.log(`✅ [${requestId}] Nuevo total de mensajes:`, newMessages.length);
      return newMessages;
    });

    try {
      const timeoutId = setTimeout(() => {
        abortControllerRef.current.abort();
      }, 60000);

      const response = await fetch(`${API_BASE_URL}/api/chatGlobal`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: trimmedInput,
          session_id: currentSessionId
        }),
        signal: abortControllerRef.current.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const responseData = await response.json();
      
      console.log(`📥 [${requestId}] Respuesta recibida del servidor`);

      const now_cdmx_response = new Date();
      const assistantTimestamp = now_cdmx_response.toLocaleString('sv-SE', { timeZone: 'America/Mexico_City' }) + 'Z';
      const assistantMessage = {
        id: `${requestId}-assistant`,
        role: 'assistant',
        content: responseData.response,
        code_blocks: responseData.code_blocks,
        is_code_request: responseData.is_code_request,
        token_usage: responseData.token_usage,
        timestamp: assistantTimestamp
      };

      setMessages(prev => {
        console.log(`🤖 [${requestId}] Agregando respuesta del asistente. Total anterior:`, prev.length);
        const newMessages = [...prev, assistantMessage];
        console.log(`✅ [${requestId}] Total final de mensajes:`, newMessages.length);
        return newMessages;
      });

      if (!currentSessionId && responseData.session_id) {
        console.log(`🆕 [${requestId}] Nueva sesión creada:`, responseData.session_id);
        setCurrentSessionId(responseData.session_id);
        setTimeout(loadSessions, 1000);
      }

    } catch (error) {
      if (error.name === 'CanceledError') {
        console.log(`🚫 [${requestId}] Petición cancelada`);
        return;
      }
      
      console.error(`❌ [${requestId}] Error:`, error);
      
      const errorMessage = {
        id: `${requestId}-error`,
        role: 'assistant',
        content: 'Lo siento, ocurrió un error al procesar tu mensaje. Por favor, intenta nuevamente.',
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, errorMessage]);
      setError('Error al enviar el mensaje');
    } finally {
      console.log(`🏁 [${requestId}] FINALIZANDO PETICIÓN`);
      setLoading(false);
      isRequestInProgressRef.current = false;
      abortControllerRef.current = null;
    }
  }, [input, loading, currentSessionId, API_BASE_URL, loadSessions]);

  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }, [handleSendMessage]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Sugerencias de conversación
  const suggestions = [
    {
      icon: <CodeIcon />,
      text: "¿Cuáles son los estándares para desarrollo web?",
      action: () => setInput("¿Cuáles son los estándares para desarrollo web?")
    },
    {
      icon: <AutoAwesomeIcon />,
      text: "Genera un componente React para una tabla",
      action: () => setInput("Genera un componente React para una tabla")
    },
    {
      icon: <SmartToyIcon />,
      text: "Explícame las mejores prácticas de React",
      action: () => setInput("Explícame las mejores prácticas de React")
    },
    {
      icon: <DataUsageIcon />,
      text: "Cómo optimizar el rendimiento de una aplicación",
      action: () => setInput("Cómo optimizar el rendimiento de una aplicación")
    }
  ];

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
      {/* Header estilo BaseConocimiento */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          component="h1"
          gutterBottom
          sx={{
            fontWeight: 'bold',
            background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 1
          }}
        >
          Chat Inteligente
        </Typography>
        <Typography
          variant="h6"
          color="text.secondary"
          sx={{ mb: 3 }}
        >
          Conversa con IA sobre desarrollo, código y mejores prácticas
        </Typography>

        {/* Estadísticas rápidas como en BaseConocimiento */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Chip
            label={`${sessions.length} Sesiones`}
            color="primary"
            variant="outlined"
            size="small"
          />
          <Chip
            label={`${messages.length} Mensajes`}
            color="secondary"
            variant="outlined"
            size="small"
          />
          {currentSessionId && (
            <Chip
              label="Conversación Activa"
              color="success"
              variant="outlined"
              size="small"
            />
          )}
        </Box>
      </Box>

      {/* Card principal con estilo BaseConocimiento */}
      <Card
        sx={{
          background: isDarkMode
            ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
            : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
          borderRadius: 2,
          overflow: 'hidden',
          height: '80vh'
        }}
      >
        <Box sx={{ display: 'flex', height: '100%' }}>
          {/* Panel de sesiones */}
          {showSessions && (
            <SessionsList
              sessions={sessions}
              currentSessionId={currentSessionId}
              onSelectSession={handleSelectSession}
              onDeleteSession={handleDeleteSession}
              onClearSession={handleClearSession}
              onNewSession={handleNewSession}
            />
          )}

          {/* Panel principal de chat */}
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              height: '100%'
            }}
          >
            {/* Encabezado */}
            <Box sx={{ 
              p: 3, 
              borderBottom: 1, 
              borderColor: 'divider',
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              flexShrink: 0
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <SmartToyIcon sx={{ mr: 2, fontSize: 28, color: 'primary.main' }} />
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Asistente IA Coppel
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {currentSessionId ? 'Conversación activa' : 'Nueva conversación'}
                    {loading && ' • Procesando...'}
                  </Typography>
                </Box>
              </Box>
              
              <Stack direction="row" spacing={1}>
                <Tooltip title="Alternar panel de sesiones">
                  <IconButton 
                    onClick={() => setShowSessions(!showSessions)}
                    size="small"
                  >
                    <MenuOpenIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Recargar sesiones">
                  <IconButton 
                    onClick={loadSessions}
                    size="small"
                  >
                    <RefreshIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Limpiar chat actual">
                  <IconButton 
                    onClick={() => {
                      if (abortControllerRef.current) {
                        abortControllerRef.current.abort();
                      }
                      setMessages([]);
                      setLoading(false);
                      setError(null);
                      isRequestInProgressRef.current = false;
                    }}
                    size="small"
                  >
                    <ClearIcon />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Box>

            {/* Mostrar errores */}
            {error && (
              <Alert 
                severity="error" 
                onClose={() => setError(null)} 
                sx={{ m: 2, flexShrink: 0 }}
              >
                {error}
              </Alert>
            )}
          
            {/* Área de mensajes */}
            <Box 
              ref={messagesContainerRef}
              sx={{
                flexGrow: 1,
                overflow: 'auto',
                p: 3,
                display: 'flex',
                flexDirection: 'column',
                '&::-webkit-scrollbar': {
                  width: '6px',
                },
                '&::-webkit-scrollbar-track': {
                  background: alpha(theme.palette.divider, 0.1),
                  borderRadius: '10px',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: alpha(theme.palette.primary.main, 0.3),
                  borderRadius: '10px',
                  '&:hover': {
                    background: alpha(theme.palette.primary.main, 0.5),
                  },
                },
              }}
            >
              {messages.length === 0 && !loading ? (
                <Box 
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    textAlign: 'center'
                  }}
                >
                  <Fade in={true} timeout={1000}>
                    <Box>
                      <SmartToyIcon 
                        sx={{ 
                          fontSize: 80, 
                          mb: 3, 
                          color: 'primary.main'
                        }} 
                      />
                      <Typography 
                        variant="h4" 
                        sx={{ 
                          mb: 2,
                          fontWeight: 'bold',
                          background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                          backgroundClip: 'text',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent'
                        }}
                      >
                        ¡Hola! Soy tu Asistente IA
                      </Typography>
                      <Typography 
                        variant="h6" 
                        color="text.secondary" 
                        sx={{ mb: 4, maxWidth: '600px', lineHeight: 1.6 }}
                      >
                        Estoy aquí para ayudarte con desarrollo, código, estándares y mejores prácticas. 
                        ¿En qué puedo asistirte hoy?
                      </Typography>
                    </Box>
                  </Fade>
                  
                  <Fade in={true} timeout={1500}>
                    <Box>
                      <Typography variant="subtitle1" sx={{ mb: 3, color: 'text.secondary', fontWeight: 600 }}>
                        Algunas cosas que puedo hacer:
                      </Typography>
                      <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap', justifyContent: 'center' }}>
                        {suggestions.map((suggestion, index) => (
                          <Card 
                            key={index}
                            sx={{ 
                              maxWidth: 280,
                              cursor: 'pointer',
                              transition: 'all 0.3s ease-in-out',
                              background: isDarkMode
                                ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
                                : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
                              border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                              '&:hover': { 
                                transform: 'translateY(-2px)',
                                boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.15)}`,
                                border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`
                              }
                            }} 
                            onClick={suggestion.action}
                          >
                            <CardContent sx={{ p: 2, textAlign: 'center' }}>
                              <Box sx={{ mb: 1, color: 'primary.main' }}>
                                {suggestion.icon}
                              </Box>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {suggestion.text}
                              </Typography>
                            </CardContent>
                          </Card>
                        ))}
                      </Stack>
                    </Box>
                  </Fade>
                </Box>
              ) : (
                <>
                  {messages.map((message) => (
                    <ChatMessage 
                      key={message.id}
                      message={message}
                      isUser={message.role === 'user'}
                    />
                  ))}
                  
                  {loading && <TypingIndicator />}
                </>
              )}
              
              <div ref={messagesEndRef} style={{ height: '1px' }} />
            </Box>
            
            {/* Botón flotante para scroll */}
            {showScrollButton && (
              <Fab
                color="primary"
                size="medium"
                onClick={scrollToBottom}
                sx={{
                  position: 'absolute',
                  bottom: 120,
                  right: 24,
                  zIndex: 1000
                }}
              >
                <ArrowDownIcon />
              </Fab>
            )}
            
            <Divider sx={{ opacity: 0.1 }} />
            
            {/* Área de entrada */}
            <Box sx={{ 
              p: 3, 
              display: 'flex', 
              alignItems: 'flex-end', 
              flexShrink: 0
            }}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Escribe tu mensaje aquí..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                multiline
                maxRows={4}
                disabled={loading}
                sx={{ 
                  mr: 2,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '16px'
                  }
                }}
              />
              <IconButton 
                color="primary"
                onClick={handleSendMessage}
                disabled={loading || !input.trim() || isRequestInProgressRef.current}
                sx={{ 
                  height: 56,
                  width: 56,
                  borderRadius: '16px'
                }}
              >
                {loading ? (
                  <CircularProgress size={24} />
                ) : (
                  <SendIcon />
                )}
              </IconButton>
            </Box>
          </Box>
        </Box>
      </Card>
    </Box>
  );
};

export default Chatbot; 