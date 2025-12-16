// components/AdminPanel.jsx
/**
 * Panel de Administración de Licencias con Material UI
 * Gestiona: Productos, Clientes, Licencias, Usuarios
 */
import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  Snackbar,
  CircularProgress,
  AppBar,
  Toolbar,
  Fade,
  Tooltip,
  useTheme,
  alpha
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Inventory as ProductsIcon,
  Business as ClientsIcon,
  VpnKey as LicensesIcon,
  People as UsersIcon,
  Add as AddIcon,
  Edit as EditIcon,
  ToggleOn as ToggleOnIcon,
  ToggleOff as ToggleOffIcon,
  Logout as LogoutIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';

const AdminPanel = ({ apiUrl = 'http://localhost:5000/api/v1', onLogout }) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';

  // Estados principales
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Estados de datos
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [clients, setClients] = useState([]);
  const [licenses, setLicenses] = useState([]);
  const [users, setUsers] = useState([]);

  // Estados de modales
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});

  // Admin actual
  const [admin, setAdmin] = useState(null);

  // Tabs config
  const tabs = [
    { label: 'Dashboard', icon: <DashboardIcon /> },
    { label: 'Productos', icon: <ProductsIcon /> },
    { label: 'Clientes', icon: <ClientsIcon /> },
    { label: 'Licencias', icon: <LicensesIcon /> },
    { label: 'Usuarios', icon: <UsersIcon /> }
  ];

  // Cargar datos al inicio
  useEffect(() => {
    checkAdminAuth();
    loadStats();
  }, []);

  useEffect(() => {
    if (activeTab === 1) loadProducts();
    if (activeTab === 2) loadClients();
    if (activeTab === 3) { loadLicenses(); loadClients(); loadProducts(); }
    if (activeTab === 4) { loadUsers(); loadClients(); }
  }, [activeTab]);

  // API calls
  const checkAdminAuth = async () => {
    try {
      const response = await fetch(`${apiUrl}/auth/admin/me`, { credentials: 'include' });
      const data = await response.json();
      if (data.success) setAdmin(data.admin);
    } catch (err) {
      console.error('Error verificando admin:', err);
    }
  };

  const loadStats = async () => {
    try {
      const response = await fetch(`${apiUrl}/admin/stats`, { credentials: 'include' });
      const data = await response.json();
      if (data.success) setStats(data.stats);
    } catch (err) {
      showSnackbar('Error cargando estadísticas', 'error');
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/admin/products`, { credentials: 'include' });
      const data = await response.json();
      if (data.success) setProducts(data.products);
    } catch (err) {
      showSnackbar('Error cargando productos', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadClients = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/admin/clients`, { credentials: 'include' });
      const data = await response.json();
      if (data.success) setClients(data.clients);
    } catch (err) {
      showSnackbar('Error cargando clientes', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadLicenses = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/admin/licenses`, { credentials: 'include' });
      const data = await response.json();
      if (data.success) setLicenses(data.licenses);
    } catch (err) {
      showSnackbar('Error cargando licencias', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/admin/users`, { credentials: 'include' });
      const data = await response.json();
      if (data.success) setUsers(data.users);
    } catch (err) {
      showSnackbar('Error cargando usuarios', 'error');
    } finally {
      setLoading(false);
    }
  };

  const saveItem = async () => {
    setLoading(true);
    try {
      const isEdit = editingItem !== null;
      const url = isEdit
        ? `${apiUrl}/admin/${modalType}/${editingItem.id}`
        : `${apiUrl}/admin/${modalType}`;

      const response = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        showSnackbar(`${isEdit ? 'Actualizado' : 'Creado'} correctamente`, 'success');
        setModalOpen(false);
        setEditingItem(null);
        setFormData({});
        // Recargar datos
        if (modalType === 'products') loadProducts();
        if (modalType === 'clients') loadClients();
        if (modalType === 'licenses') loadLicenses();
        if (modalType === 'users') loadUsers();
        loadStats();
      } else {
        showSnackbar(data.error || 'Error al guardar', 'error');
      }
    } catch (err) {
      showSnackbar('Error de conexión', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async (type, item) => {
    try {
      const response = await fetch(`${apiUrl}/admin/${type}/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ active: !item.active })
      });

      const data = await response.json();
      if (data.success) {
        showSnackbar(`${item.active ? 'Desactivado' : 'Activado'} correctamente`, 'success');
        if (type === 'products') loadProducts();
        if (type === 'clients') loadClients();
        if (type === 'licenses') loadLicenses();
        if (type === 'users') loadUsers();
        loadStats();
      }
    } catch (err) {
      showSnackbar('Error al cambiar estado', 'error');
    }
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const openModal = (type, item = null) => {
    setModalType(type);
    setEditingItem(item);
    setFormData(item || {});
    setModalOpen(true);
  };

  const handleLogout = async () => {
    try {
      await fetch(`${apiUrl}/auth/admin/logout`, { method: 'POST', credentials: 'include' });
    } catch (err) {
      console.error('Error en logout:', err);
    }
    if (onLogout) onLogout();
  };

  // Componentes de UI

  const StatCard = ({ icon, value, label, color }) => (
    <Card
      sx={{
        height: '100%',
        background: isDarkMode
          ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(color, 0.1)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(color, 0.05)} 100%)`,
        border: `1px solid ${alpha(color, 0.2)}`,
        transition: 'all 0.3s ease-in-out',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: `0 8px 24px ${alpha(color, 0.2)}`
        }
      }}
    >
      <CardContent sx={{ textAlign: 'center', py: 3 }}>
        <Box sx={{ color: color, mb: 1 }}>{icon}</Box>
        <Typography variant="h3" sx={{ fontWeight: 'bold', color: color }}>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
      </CardContent>
    </Card>
  );

  const DashboardView = () => (
    <Fade in={true} timeout={500}>
      <Box>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              icon={<ProductsIcon sx={{ fontSize: 40 }} />}
              value={stats?.products || 0}
              label="Productos"
              color={theme.palette.primary.main}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              icon={<ClientsIcon sx={{ fontSize: 40 }} />}
              value={stats?.clients || 0}
              label="Clientes"
              color={theme.palette.success.main}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              icon={<LicensesIcon sx={{ fontSize: 40 }} />}
              value={stats?.licenses_active || 0}
              label="Licencias Activas"
              color={theme.palette.secondary.main}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              icon={<UsersIcon sx={{ fontSize: 40 }} />}
              value={stats?.users || 0}
              label="Usuarios"
              color={theme.palette.warning.main}
            />
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card
              sx={{
                background: isDarkMode
                  ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.warning.main, 0.1)} 100%)`
                  : theme.palette.background.paper,
                border: `1px solid ${alpha(theme.palette.warning.main, 0.3)}`
              }}
            >
              <CardContent>
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <WarningIcon color="warning" />
                  <Typography variant="h6" fontWeight="bold">
                    Licencias por Vencer
                  </Typography>
                </Box>
                <Typography variant="h2" sx={{ fontWeight: 'bold', color: theme.palette.warning.main }}>
                  {stats?.licenses_expiring || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  En los próximos 30 días
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card
              sx={{
                background: isDarkMode
                  ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.error.main, 0.1)} 100%)`
                  : theme.palette.background.paper,
                border: `1px solid ${alpha(theme.palette.error.main, 0.3)}`
              }}
            >
              <CardContent>
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <CancelIcon color="error" />
                  <Typography variant="h6" fontWeight="bold">
                    Licencias Expiradas
                  </Typography>
                </Box>
                <Typography variant="h2" sx={{ fontWeight: 'bold', color: theme.palette.error.main }}>
                  {stats?.licenses_expired || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Requieren renovación
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {stats?.recent_logins?.length > 0 && (
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                🕐 Últimos Accesos
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Usuario</TableCell>
                      <TableCell>Cliente</TableCell>
                      <TableCell>Fecha</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {stats.recent_logins.map((login, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{login.name} ({login.email})</TableCell>
                        <TableCell>{login.client_name}</TableCell>
                        <TableCell>{new Date(login.last_login).toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        )}
      </Box>
    </Fade>
  );

  const DataTableView = ({ type, data, columns }) => (
    <Fade in={true} timeout={500}>
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6" fontWeight="bold">
              {type === 'products' && '📦 Productos'}
              {type === 'clients' && '🏢 Clientes'}
              {type === 'licenses' && '🔑 Licencias'}
              {type === 'users' && '👥 Usuarios'}
            </Typography>
            <Box display="flex" gap={1}>
              <Tooltip title="Refrescar">
                <IconButton
                  onClick={() => {
                    if (type === 'products') loadProducts();
                    if (type === 'clients') loadClients();
                    if (type === 'licenses') loadLicenses();
                    if (type === 'users') loadUsers();
                  }}
                >
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => openModal(type)}
                sx={{
                  background: `linear-gradient(45deg, ${theme.palette.success.main}, ${theme.palette.success.dark})`,
                  '&:hover': {
                    background: `linear-gradient(45deg, ${theme.palette.success.dark}, ${theme.palette.success.main})`
                  }
                }}
              >
                Nuevo
              </Button>
            </Box>
          </Box>

          {loading ? (
            <Box display="flex" justifyContent="center" py={4}>
              <CircularProgress />
            </Box>
          ) : data.length === 0 ? (
            <Typography textAlign="center" color="text.secondary" py={4}>
              No hay datos disponibles
            </Typography>
          ) : (
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: alpha(theme.palette.primary.main, 0.1) }}>
                    {columns.map((col) => (
                      <TableCell key={col.key} sx={{ fontWeight: 'bold' }}>
                        {col.label}
                      </TableCell>
                    ))}
                    <TableCell sx={{ fontWeight: 'bold' }}>Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.map((item) => (
                    <TableRow
                      key={item.id}
                      sx={{
                        '&:hover': {
                          backgroundColor: alpha(theme.palette.primary.main, 0.05)
                        }
                      }}
                    >
                      {columns.map((col) => (
                        <TableCell key={col.key}>
                          {col.key === 'active' ? (
                            <Chip
                              icon={item.active ? <CheckCircleIcon /> : <CancelIcon />}
                              label={item.active ? 'Activo' : 'Inactivo'}
                              color={item.active ? 'success' : 'error'}
                              size="small"
                              variant="outlined"
                            />
                          ) : col.key === 'expires_at' ? (
                            <Chip
                              label={new Date(item.expires_at).toLocaleDateString()}
                              color={new Date(item.expires_at) < new Date() ? 'error' : 'success'}
                              size="small"
                              variant="outlined"
                            />
                          ) : col.render ? (
                            col.render(item)
                          ) : (
                            item[col.key]
                          )}
                        </TableCell>
                      ))}
                      <TableCell>
                        <Tooltip title="Editar">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => openModal(type, item)}
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={item.active ? 'Desactivar' : 'Activar'}>
                          <IconButton
                            size="small"
                            color={item.active ? 'warning' : 'success'}
                            onClick={() => toggleActive(type, item)}
                          >
                            {item.active ? <ToggleOffIcon /> : <ToggleOnIcon />}
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>
    </Fade>
  );

  // Columnas para cada tabla
  const productColumns = [
    { key: 'code', label: 'Código' },
    { key: 'name', label: 'Nombre' },
    { key: 'license_count', label: 'Licencias' },
    { key: 'active', label: 'Estado' }
  ];

  const clientColumns = [
    { key: 'code', label: 'Código' },
    { key: 'name', label: 'Nombre' },
    { key: 'user_count', label: 'Usuarios', render: (item) => `${item.user_count}/${item.max_users}` },
    { key: 'license_count', label: 'Licencias' },
    { key: 'active', label: 'Estado' }
  ];

  const licenseColumns = [
    { key: 'client_name', label: 'Cliente' },
    { key: 'product_name', label: 'Producto' },
    { key: 'tier', label: 'Tier', render: (item) => <Chip label={item.tier} size="small" color="primary" variant="outlined" /> },
    { key: 'expires_at', label: 'Expira' },
    { key: 'active', label: 'Estado' }
  ];

  const userColumns = [
    { key: 'name', label: 'Nombre' },
    { key: 'email', label: 'Email' },
    { key: 'client_name', label: 'Cliente' },
    { key: 'role', label: 'Rol', render: (item) => <Chip label={item.role} size="small" color="secondary" variant="outlined" /> },
    { key: 'active', label: 'Estado' }
  ];

  // Modal de formulario
  const FormDialog = () => {
    const getTitle = () => {
      const action = editingItem ? 'Editar' : 'Crear';
      const entity = {
        products: 'Producto',
        clients: 'Cliente',
        licenses: 'Licencia',
        users: 'Usuario'
      }[modalType];
      return `${action} ${entity}`;
    };

    const renderFields = () => {
      switch (modalType) {
        case 'products':
          return (
            <>
              <TextField
                fullWidth
                label="Código"
                value={formData.code || ''}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                disabled={editingItem !== null}
                required
                margin="normal"
                placeholder="ej: seedgrow"
              />
              <TextField
                fullWidth
                label="Nombre"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                margin="normal"
                placeholder="ej: SeedGrow E2E"
              />
              <TextField
                fullWidth
                label="Descripción"
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                margin="normal"
                multiline
                rows={2}
              />
            </>
          );

        case 'clients':
          return (
            <>
              <TextField
                fullWidth
                label="Código"
                value={formData.code || ''}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                disabled={editingItem !== null}
                required
                margin="normal"
                placeholder="ej: empresa-abc"
              />
              <TextField
                fullWidth
                label="Nombre"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                margin="normal"
                placeholder="ej: Empresa ABC S.A."
              />
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                margin="normal"
                placeholder="contacto@empresa.com"
              />
              <TextField
                fullWidth
                label="Máximo de Usuarios"
                type="number"
                value={formData.max_users || 10}
                onChange={(e) => setFormData({ ...formData, max_users: parseInt(e.target.value) })}
                margin="normal"
                inputProps={{ min: 1 }}
              />
            </>
          );

        case 'licenses':
          return (
            <>
              {!editingItem && (
                <>
                  <TextField
                    fullWidth
                    select
                    label="Cliente"
                    value={formData.client_id || ''}
                    onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
                    required
                    margin="normal"
                  >
                    <MenuItem value="">Seleccionar cliente...</MenuItem>
                    {clients.map((c) => (
                      <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    fullWidth
                    select
                    label="Producto"
                    value={formData.product_id || ''}
                    onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
                    required
                    margin="normal"
                  >
                    <MenuItem value="">Seleccionar producto...</MenuItem>
                    {products.map((p) => (
                      <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
                    ))}
                  </TextField>
                </>
              )}
              <TextField
                fullWidth
                select
                label="Tier"
                value={formData.tier || 'basic'}
                onChange={(e) => setFormData({ ...formData, tier: e.target.value })}
                margin="normal"
              >
                <MenuItem value="basic">Basic</MenuItem>
                <MenuItem value="professional">Professional</MenuItem>
                <MenuItem value="enterprise">Enterprise</MenuItem>
              </TextField>
              {!editingItem ? (
                <TextField
                  fullWidth
                  label="Días de vigencia"
                  type="number"
                  value={formData.expires_days || 365}
                  onChange={(e) => setFormData({ ...formData, expires_days: parseInt(e.target.value) })}
                  margin="normal"
                  inputProps={{ min: 1 }}
                />
              ) : (
                <TextField
                  fullWidth
                  label="Extender días"
                  type="number"
                  value={formData.extend_days || ''}
                  onChange={(e) => setFormData({ ...formData, extend_days: parseInt(e.target.value) || null })}
                  margin="normal"
                  placeholder="Días adicionales"
                  inputProps={{ min: 1 }}
                />
              )}
            </>
          );

        case 'users':
          return (
            <>
              {!editingItem && (
                <TextField
                  fullWidth
                  select
                  label="Cliente"
                  value={formData.client_id || ''}
                  onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
                  required
                  margin="normal"
                >
                  <MenuItem value="">Seleccionar cliente...</MenuItem>
                  {clients.map((c) => (
                    <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                  ))}
                </TextField>
              )}
              <TextField
                fullWidth
                label="Nombre"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                margin="normal"
                placeholder="Juan Pérez"
              />
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                disabled={editingItem !== null}
                margin="normal"
                placeholder="juan@empresa.com"
              />
              <TextField
                fullWidth
                label={editingItem ? 'Nueva Contraseña' : 'Contraseña'}
                type="password"
                value={formData.password || ''}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required={!editingItem}
                margin="normal"
                placeholder="••••••••"
              />
              <TextField
                fullWidth
                select
                label="Rol"
                value={formData.role || 'user'}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                margin="normal"
              >
                <MenuItem value="user">Usuario</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </TextField>
            </>
          );

        default:
          return null;
      }
    };

    return (
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            background: isDarkMode
              ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`
              : theme.palette.background.paper
          }
        }}
      >
        <DialogTitle sx={{ fontWeight: 'bold' }}>
          {getTitle()}
        </DialogTitle>
        <DialogContent>
          {renderFields()}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setModalOpen(false)} color="inherit">
            Cancelar
          </Button>
          <Button
            onClick={saveItem}
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : null}
          >
            {loading ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: isDarkMode
          ? `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`
      }}
    >
      {/* AppBar */}
      <AppBar
        position="static"
        elevation={0}
        sx={{
          background: isDarkMode
            ? `linear-gradient(90deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
            : `linear-gradient(90deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
          borderBottom: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
        }}
      >
        <Toolbar>
          <Typography
            variant="h6"
            sx={{
              flexGrow: 1,
              fontWeight: 'bold',
              background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            🛠️ Panel de Administración
          </Typography>
          {admin && (
            <Chip
              icon={<UsersIcon />}
              label={admin.name}
              variant="outlined"
              color="primary"
              sx={{ mr: 2 }}
            />
          )}
          <Button
            variant="outlined"
            color="error"
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
          >
            Salir
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 3 }}>
        {/* Tabs */}
        <Paper
          sx={{
            mb: 3,
            borderRadius: 2,
            background: isDarkMode
              ? alpha(theme.palette.background.paper, 0.8)
              : theme.palette.background.paper
          }}
        >
          <Tabs
            value={activeTab}
            onChange={(e, newValue) => setActiveTab(newValue)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              '& .MuiTab-root': {
                minHeight: 64,
                fontWeight: 'bold'
              }
            }}
          >
            {tabs.map((tab, idx) => (
              <Tab
                key={idx}
                icon={tab.icon}
                label={tab.label}
                iconPosition="start"
              />
            ))}
          </Tabs>
        </Paper>

        {/* Content */}
        {activeTab === 0 && <DashboardView />}
        {activeTab === 1 && <DataTableView type="products" data={products} columns={productColumns} />}
        {activeTab === 2 && <DataTableView type="clients" data={clients} columns={clientColumns} />}
        {activeTab === 3 && <DataTableView type="licenses" data={licenses} columns={licenseColumns} />}
        {activeTab === 4 && <DataTableView type="users" data={users} columns={userColumns} />}
      </Container>

      {/* Modal */}
      <FormDialog />

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AdminPanel;


