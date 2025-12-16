// components/Login.jsx
/**
 * Componente de Login Reutilizable con Material UI y Axios
 */
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Container,
  Fade,
  InputAdornment,
  IconButton,
  Chip,
  useTheme,
  alpha
} from '@mui/material';
import {
  Email as EmailIcon,
  Lock as LockIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Login as LoginIcon
} from '@mui/icons-material';

const Login = ({
  apiUrl = 'http://localhost:5000/api/v1',
  productId = 'seedgrow',
  onSuccess,
  onError,
  logo = null,
  title = 'Iniciar Sesión',
  subtitle = 'Ingresa tus credenciales para continuar',
  showProductId = false,
  isAdmin = false  // Nuevo prop para login de admin
}) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Endpoint diferente para admin vs usuario
      const endpoint = isAdmin 
        ? `${apiUrl}/auth/admin/login`
        : `${apiUrl}/auth/login`;

      // Body diferente para admin vs usuario
      const body = isAdmin
        ? { email: email.trim().toLowerCase(), password }
        : { email: email.trim().toLowerCase(), password, product_id: productId };

      const response = await axios.post(endpoint, body, {
        headers: {
          'Content-Type': 'application/json'
        },
        withCredentials: true
      });

      const data = response.data;

      if (data.success) {
        if (isAdmin) {
          localStorage.setItem('admin', JSON.stringify(data.admin));
          localStorage.setItem('isAdmin', 'true');
        } else {
          localStorage.setItem('user', JSON.stringify(data.user));
          localStorage.setItem('license', JSON.stringify(data.license));
          localStorage.setItem('isLoggedIn', 'true');
        }
        
        if (onSuccess) {
          onSuccess(isAdmin ? data.admin : data.user, data.license);
        }
      } else {
        setError(data.error || 'Error al iniciar sesión');
        if (onError) {
          onError(data.error);
        }
      }
    } catch (err) {
      console.error('Error en login:', err);
      const errorMsg = err.response?.data?.error || 'Error de conexión con el servidor';
      setError(errorMsg);
      if (onError) {
        onError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: isDarkMode
          ? `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
        py: 4
      }}
    >
      <Container maxWidth="sm">
        <Fade in={true} timeout={800}>
          <Card
            sx={{
              background: isDarkMode
                ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`
                : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
              border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
              boxShadow: isDarkMode
                ? `0 8px 32px ${alpha(theme.palette.common.black, 0.3)}`
                : `0 8px 32px ${alpha(theme.palette.primary.main, 0.1)}`,
              borderRadius: 3,
              overflow: 'visible'
            }}
          >
            <CardContent sx={{ p: 4 }}>
              {/* Logo y Título */}
              <Box textAlign="center" mb={4}>
                {logo ? (
                  <Box
                    component="img"
                    src={logo}
                    alt="Logo"
                    sx={{
                      height: 80,
                      width: 'auto',
                      objectFit: 'contain',
                      mb: 2,
                      filter: isDarkMode ? 'brightness(1.1)' : 'none'
                    }}
                  />
                ) : (
                  <Box
                    sx={{
                      width: 80,
                      height: 80,
                      borderRadius: 3,
                      background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2,
                      boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.4)}`
                    }}
                  >
                    <LoginIcon sx={{ fontSize: 40, color: 'white' }} />
                  </Box>
                )}

                <Typography
                  variant="h4"
                  component="h1"
                  gutterBottom
                  sx={{
                    fontWeight: 'bold',
                    background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}
                >
                  {title}
                </Typography>

                <Typography variant="body1" color="text.secondary">
                  {subtitle}
                </Typography>

                {showProductId && !isAdmin && (
                  <Chip
                    label={productId}
                    color="primary"
                    variant="outlined"
                    size="small"
                    sx={{ mt: 1 }}
                  />
                )}

                {isAdmin && (
                  <Chip
                    label="Administrador"
                    color="secondary"
                    size="small"
                    sx={{ mt: 1 }}
                  />
                )}
              </Box>

              {/* Formulario */}
              <form onSubmit={handleSubmit}>
                <TextField
                  fullWidth
                  label="Correo electrónico"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  sx={{ mb: 3 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon color="action" />
                      </InputAdornment>
                    )
                  }}
                  placeholder="tu@email.com"
                />

                <TextField
                  fullWidth
                  label="Contraseña"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  sx={{ mb: 3 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          size="small"
                        >
                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                  placeholder="••••••••"
                />

                {error && (
                  <Fade in={true}>
                    <Alert severity="error" sx={{ mb: 3 }}>
                      {error}
                    </Alert>
                  </Fade>
                )}

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={loading}
                  sx={{
                    py: 1.5,
                    borderRadius: 2,
                    fontWeight: 'bold',
                    fontSize: '1rem',
                    background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.4)}`,
                    '&:hover': {
                      background: `linear-gradient(45deg, ${theme.palette.primary.dark}, ${theme.palette.secondary.dark})`,
                      boxShadow: `0 6px 24px ${alpha(theme.palette.primary.main, 0.5)}`
                    },
                    '&:disabled': {
                      background: theme.palette.action.disabledBackground
                    }
                  }}
                  startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <LoginIcon />}
                >
                  {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                </Button>
              </form>

              {/* Footer */}
              <Box textAlign="center" mt={4}>
                <Typography variant="caption" color="text.secondary">
                  Sistema de Licencias v1.0
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Fade>
      </Container>
    </Box>
  );
};

// Hook para verificar autenticación (también con Axios)
export const useAuth = (apiUrl = '/api/v1') => {
  const [user, setUser] = useState(null);
  const [license, setLicense] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (!isLoggedIn) {
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(`${apiUrl}/auth/me`, {
        withCredentials: true
      });

      if (response.data.success) {
        setUser(response.data.user);
        const storedLicense = localStorage.getItem('license');
        if (storedLicense) {
          setLicense(JSON.parse(storedLicense));
        }
      } else {
        localStorage.removeItem('user');
        localStorage.removeItem('license');
        localStorage.removeItem('isLoggedIn');
      }
    } catch (err) {
      console.error('Error verificando autenticación:', err);
      localStorage.removeItem('user');
      localStorage.removeItem('license');
      localStorage.removeItem('isLoggedIn');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await axios.post(`${apiUrl}/auth/logout`, {}, {
        withCredentials: true
      });
    } catch (err) {
      console.error('Error en logout:', err);
    } finally {
      localStorage.removeItem('user');
      localStorage.removeItem('license');
      localStorage.removeItem('isLoggedIn');
      setUser(null);
      setLicense(null);
    }
  };

  return { user, license, loading, logout, checkAuth };
};

// Hook para admin
export const useAdminAuth = (apiUrl = '/api/v1') => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAdminAuth();
  }, []);

  const checkAdminAuth = async () => {
    const isAdmin = localStorage.getItem('isAdmin');
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(`${apiUrl}/auth/admin/me`, {
        withCredentials: true
      });

      if (response.data.success) {
        setAdmin(response.data.admin);
      } else {
        localStorage.removeItem('admin');
        localStorage.removeItem('isAdmin');
      }
    } catch (err) {
      console.error('Error verificando admin:', err);
      localStorage.removeItem('admin');
      localStorage.removeItem('isAdmin');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await axios.post(`${apiUrl}/auth/admin/logout`, {}, {
        withCredentials: true
      });
    } catch (err) {
      console.error('Error en logout:', err);
    } finally {
      localStorage.removeItem('admin');
      localStorage.removeItem('isAdmin');
      setAdmin(null);
    }
  };

  return { admin, loading, logout, checkAdminAuth };
};

export default Login;