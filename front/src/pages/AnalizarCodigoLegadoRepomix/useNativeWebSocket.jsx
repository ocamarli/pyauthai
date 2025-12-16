import { useState, useEffect, useCallback, useRef } from 'react';

// Hook para WebSocket nativo mejorado
export const useNativeWebSocket = (backendUrl, sessionId) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const [lastError, setLastError] = useState(null);
  const [connectionState, setConnectionState] = useState('DISCONNECTED'); // DISCONNECTED, CONNECTING, CONNECTED, RECONNECTING
  
  const socketRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const heartbeatIntervalRef = useRef(null);
  const isManualDisconnect = useRef(false);

  const getWebSocketUrl = useCallback(() => {
    if (!backendUrl) return null;
    
    const url = new URL(backendUrl);
    
    if (url.hostname.includes('azurewebsites.net')) {
      // Azure: usar WSS sin puerto específico
      return `wss://${url.hostname}/ws`;
    } else if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
      // Local: usar puerto específico para WebSocket
      return `ws://localhost:8765`;
    } else {
      // Otros entornos
      const protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${protocol}//${url.hostname}/ws`;
    }
  }, [backendUrl]);

  const startHeartbeat = useCallback(() => {
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
    }
    
    heartbeatIntervalRef.current = setInterval(() => {
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        try {
          socketRef.current.send(JSON.stringify({ type: 'ping' }));
        } catch (error) {
          console.warn('Error enviando ping:', error);
        }
      }
    }, 30000); // Ping cada 30 segundos
  }, []);

  const stopHeartbeat = useCallback(() => {
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
      heartbeatIntervalRef.current = null;
    }
  }, []);

  const connect = useCallback(() => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      console.log('WebSocket ya está conectado');
      return;
    }

    const wsUrl = getWebSocketUrl();
    if (!wsUrl) {
      console.error('No se pudo determinar la URL del WebSocket');
      setLastError('URL del WebSocket no válida');
      return;
    }

    console.log(`Conectando WebSocket a: ${wsUrl} (intento ${connectionAttempts + 1})`);
    setConnectionState('CONNECTING');

    try {
      const ws = new WebSocket(wsUrl);
      
      // Timeout para conexión
      const connectionTimeout = setTimeout(() => {
        if (ws.readyState === WebSocket.CONNECTING) {
          console.warn('Timeout de conexión WebSocket');
          ws.close();
        }
      }, 10000);

      ws.onopen = () => {
        clearTimeout(connectionTimeout);
        console.log('✅ WebSocket conectado exitosamente');
        
        setIsConnected(true);
        setConnectionAttempts(0);
        setLastError(null);
        setConnectionState('CONNECTED');
        
        // Registrar sesión si existe
        if (sessionId) {
          const registerMessage = JSON.stringify({
            type: 'register',
            session_id: sessionId,
            timestamp: new Date().toISOString()
          });
          ws.send(registerMessage);
          console.log('📝 Registrando sesión:', sessionId);
        }

        // Iniciar heartbeat
        startHeartbeat();
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('📨 Mensaje WebSocket recibido:', data.type);
          
          // Dispatch evento personalizado para que otros componentes puedan escuchar
          const customEvent = new CustomEvent('websocket_message', {
            detail: data
          });
          window.dispatchEvent(customEvent);
          
        } catch (error) {
          console.error('❌ Error parseando mensaje WebSocket:', error);
        }
      };

      ws.onclose = (event) => {
        clearTimeout(connectionTimeout);
        stopHeartbeat();
        
        console.log(`🔌 WebSocket cerrado - Código: ${event.code}, Razón: ${event.reason}`);
        setIsConnected(false);
        setConnectionState('DISCONNECTED');
        
        // Solo reconectar si no fue desconexión manual y no hemos excedido intentos
        if (!isManualDisconnect.current && event.code !== 1000 && connectionAttempts < 5) {
          const delay = Math.min(1000 * Math.pow(2, connectionAttempts), 10000);
          console.log(`🔄 Reconectando en ${delay}ms (intento ${connectionAttempts + 1}/5)`);
          
          setConnectionState('RECONNECTING');
          
          reconnectTimeoutRef.current = setTimeout(() => {
            setConnectionAttempts(prev => prev + 1);
            connect();
          }, delay);
        } else if (connectionAttempts >= 5) {
          console.error('❌ Máximo número de intentos de reconexión alcanzado');
          setLastError('No se pudo reconectar después de 5 intentos');
        }
      };

      ws.onerror = (error) => {
        console.error('❌ Error WebSocket:', error);
        setLastError('Error de conexión WebSocket');
        setConnectionState('DISCONNECTED');
      };

      socketRef.current = ws;
      setSocket(ws);
      
    } catch (error) {
      console.error('❌ Error creando WebSocket:', error);
      setLastError(error.message);
      setConnectionState('DISCONNECTED');
    }
  }, [getWebSocketUrl, sessionId, connectionAttempts, startHeartbeat, stopHeartbeat]);

  const disconnect = useCallback(() => {
    console.log('🔌 Desconectando WebSocket manualmente...');
    isManualDisconnect.current = true;
    
    // Limpiar timeouts e intervalos
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    stopHeartbeat();
    
    if (socketRef.current) {
      if (socketRef.current.readyState === WebSocket.OPEN) {
        socketRef.current.close(1000, 'Desconexión manual');
      }
      socketRef.current = null;
    }
    
    setSocket(null);
    setIsConnected(false);
    setConnectionState('DISCONNECTED');
    setConnectionAttempts(0);
  }, [stopHeartbeat]);

  const sendMessage = useCallback((message) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      try {
        const messageWithTimestamp = {
          ...message,
          timestamp: new Date().toISOString()
        };
        
        socketRef.current.send(JSON.stringify(messageWithTimestamp));
        console.log('📤 Mensaje enviado:', message.type || 'unknown');
        return true;
      } catch (error) {
        console.error('❌ Error enviando mensaje:', error);
        return false;
      }
    } else {
      console.warn('⚠️ WebSocket no está conectado - Estado:', socketRef.current?.readyState);
      return false;
    }
  }, []);

  const reconnect = useCallback(() => {
    console.log('🔄 Reconexión manual iniciada...');
    disconnect();
    setTimeout(() => {
      isManualDisconnect.current = false;
      setConnectionAttempts(0);
      connect();
    }, 1000);
  }, [disconnect, connect]);

  // Efecto para conectar inicialmente
  useEffect(() => {
    if (sessionId && backendUrl) {
      console.log('🚀 Iniciando conexión WebSocket para sesión:', sessionId);
      isManualDisconnect.current = false;
      connect();
    }
    
    return () => {
      if (!sessionId) {
        disconnect();
      }
    };
  }, [sessionId, backendUrl, connect, disconnect]);

  // Efecto para re-registrar cuando cambia sessionId
  useEffect(() => {
    if (isConnected && sessionId && socketRef.current?.readyState === WebSocket.OPEN) {
      const registerMessage = JSON.stringify({
        type: 'register',
        session_id: sessionId,
        timestamp: new Date().toISOString()
      });
      socketRef.current.send(registerMessage);
      console.log('🔄 Re-registrando nueva sesión:', sessionId);
    }
  }, [sessionId, isConnected]);

  // Limpieza al desmontar
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    socket,
    isConnected,
    connectionAttempts,
    lastError,
    connectionState,
    connect,
    disconnect,
    reconnect,
    sendMessage
  };
};