import { styled, useTheme } from "@mui/material/styles";
import { CSSTransition, SwitchTransition } from "react-transition-group";
import MuiAppBar from "@mui/material/AppBar";
import {
  Divider,
  Toolbar,
  List,
  Box,
  Drawer,
  CssBaseline,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Collapse,
  Typography,
  Badge,
  Fade,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ExpandMore from "@mui/icons-material/ExpandMore";
import React, { useState, useCallback, useMemo } from "react";
import Avatar from "@mui/material/Avatar";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";

import { Psychology as SmartToyIcon } from '@mui/icons-material'
import { useNavigate } from "react-router-dom";

// Iconos para categorías principales - TODOS CORREGIDOS
import AnalyticsIcon from '@mui/icons-material/Analytics';
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';
import FindReplaceIcon from '@mui/icons-material/FindReplace';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DescriptionIcon from '@mui/icons-material/Description';
import ArchitectureIcon from '@mui/icons-material/Architecture';
import CodeIcon from '@mui/icons-material/Code';
import StorageIcon from '@mui/icons-material/Storage';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import HomeIcon from '@mui/icons-material/Home';
import FunctionsIcon from '@mui/icons-material/Functions';
import SecurityIcon from '@mui/icons-material/Security';
import EngineeringIcon from '@mui/icons-material/Engineering';
import TimelineIcon from '@mui/icons-material/Timeline';
import PsychologyIcon from '@mui/icons-material/Psychology'; // ✅ Icono correcto para "Smart"
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'; // ✅ Alternativa para inteligencia
import SchoolIcon from '@mui/icons-material/School'; // ✅ Para educación/aprendizaje
import ChatIcon from '@mui/icons-material/Chat'; // ✅ Para chat
import ForumIcon from '@mui/icons-material/Forum'; // ✅ Para conversación
import ScienceIcon from '@mui/icons-material/Science'; // ✅ Para análisis científico

// Importar componentes de manera más organizada
import Home from "./Home/Home";
import "./MenuCss.css";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";
import { alpha } from "@mui/material";

// Importaciones de componentes principales
import RefinamientosHus from "./RefinamientosHus/RefinamientosHus";
import GeneradorDiagramasUML from "./ULM/GeneradorDiagramasUML";
import WebScraperApp from "./Chat/Scrap/WebScraperApp";
import GeneraDEF from "./GeneraDef/GeneraDEF";
import GeneradorHistoriasTecnicas from "./GeneraHistoriasTecnicas/GeneraHistoriasTecnicas";
import GeneraRefFuncional from "./GeneraRefFuncional/GeneraRefFuncional";
import GeneraRefNoFuncional from "./GeneraRefNoFuncional/GeneraRefNoFuncional";
import GeneraRefTecnico from "./GeneraRefTecnico/GeneraRefTecnico";
import AnalizarLegadoCloud from "./AnalizarLegadoCloud/AnalizarLegadoCloud";
import AnalizarCodigoO from "./AnalizarCodigoO/AnalizarCodigoO";
import AnalizarSpringBootProject from "./AnalizarSpringBoot/AnalizarSpringBootProject";

import AnalizarCodigoGO from "./AnalizarGO/AnalizarCodigoGO";
import Chatbot from "./Chat/ChatGeneral/Chatbot";
import GeneradorDiagramasMermaid from "./ULM/GenaradorDiagramasMermaid";
import AnalizarCodigoLegadoRepomix from "./AnalizarCodigoLegadoRepomix/AnalizarCodigoLegadoRepomix";

import AnalizarCodigoSQL from "./AnalizarCodigoSQL/AnalizarCodigoSQL";
import AnalizarArquitectura from "./AnalizarArquitectura/AnalizarArquitectura";
import GeneradorArquitecturaToBe from "./GeneraArquitecturaToBE/GeneraArquitecturaToBe";
import GeneradorHistoriasUsuario from "./GeneraHistoriasUsuario/GeneraHistoriasUsuario";
import GeneradorModeladoDatos from "./GenerarModeladoDatos/GenerarModeladoDatos";
import GeneradorDocumentoArquitectura from "./GeneraDocArquitecturaGeneral/GeneraDocArquitecturaGeneral";
import GeneradorDocumentoServicio from "./GeneraDocServicios/GeneraDocServicios";
import GeneradorUx from "./GeneraUx/GeneraUx";
import CodeGenerator from "./Chat/GeneradorCodigo/CodeGenerator";
import AnalizarCodigoGeneral from "./AnalizarCodigoLegadoGeneral/AnalizarCodigoGeneral";
import GeneraDocMigracion from "./GeneraDocMigracion/GeneraDocMigracion";
import GeneraDocPropuesta from "./GeneraDocPropuesta/GeneraDocPropuesta";
import GeneraVideo from "./GeneraVideo/GeneraVideo";
import Rag from "./Rag/Rag";
import GenerarPresentacion from "./GeneraPresentaciones/GeneraPresentaciones";
import CodeKnowledgeEngine from "./CodeKnowledge/CodeKnowledgeEngine";
import DatabaseIntelligence from "./DatabaseIntelligence/DatabaseIntelligence";
import BaseConocimiento from "./baseConocimiento/BaseConocimiento";

import DocumentacionCoppel from "./DocumentacionCoppel/DocumentacionCoppel";
import GeneraPropuestaCoppel from "./GeneraPropuestaCoppel/GeneraPropuestaCoppel";
import LegadoMain from "./graphLegado/LegadoMain";
import AnalizadorSeguridad from "./AnalizadorSeguridad/AnalizadorSeguridad";
import GeneradorUI from "./GeneradorUI/GeneradorUI";
import ProcesadorDocumentos from "./ProcesadorDocumentos/ProcesadorDocumentos";
import Login from "./Auth/Login";
import AdminPanel from "./Auth/AdminPanel";

const drawerWidth = 280;

const Main = styled("main", { shouldForwardProp: (prop) => prop !== "open" })(
  ({ theme, open }) => ({
    flexGrow: 1,
    transition: theme.transitions.create("margin", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    marginLeft: `-${drawerWidth}px`,
    ...(open && {
      transition: theme.transitions.create("margin", {
        easing: theme.transitions.easing.easeOut,
        duration: theme.transitions.duration.enteringScreen,
      }),
      marginLeft: 0,
    }),
  })
);

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.08)} 100%)`,
  backdropFilter: 'blur(10px)',
  borderBottom: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
  boxShadow: `0 1px 20px ${alpha(theme.palette.primary.main, 0.08)}`,
  transition: theme.transitions.create(["margin", "width"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    width: `calc(100% - ${drawerWidth}px)`,
    marginLeft: `${drawerWidth}px`,
    transition: theme.transitions.create(["margin", "width"], {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  padding: theme.spacing(2, 3),
  ...theme.mixins.toolbar,
  justifyContent: "space-between",
  background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
  borderBottom: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
  position: "relative",
  overflow: "hidden",
  minHeight: '80px',
  "&::before": {
    content: '""',
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: `radial-gradient(circle at 30% 40%, ${alpha(theme.palette.secondary.main, 0.05)} 0%, transparent 50%)`,
    pointerEvents: "none"
  }
}));
// Configuración de componentes mejorada con iconos corregidos
const COMPONENT_CONFIG = {
  home: { component: Home, icon: HomeIcon, text: "Inicio" },
  'chat-general': { component: Chatbot, icon: SmartToyIcon, text: "Asistente Desarrollo" },
  'database-intelligence': { component: DatabaseIntelligence, icon: StorageIcon, text: "Database Intelligence" },
  'base-conocimiento': { component: BaseConocimiento, icon: LibraryBooksIcon, text: "Base de Conocimiento" },
  'code-knowledge': { component: CodeKnowledgeEngine, icon: PsychologyIcon, text: "Code Knowledge Engine" }, // ✅ Corregido
  'codigo-general': { component: AnalizarCodigoGeneral, icon: AnalyticsIcon, text: "General" },
  'legado-repomix': { component: AnalizarCodigoLegadoRepomix, icon: ScienceIcon, text: "Legado" },
  'springBoot': { component: AnalizarSpringBootProject, icon: ScienceIcon, text: "SpringBoot" }, // ✅ Mejorado
  'sql': { component: AnalizarCodigoSQL, icon: StorageIcon, text: "Codigo Motores DB" },
  'codigo-go': { component: AnalizarCodigoGO, icon: CodeIcon, text: "GO" }, // ✅ Mejorado
  'codigo-java': { component: AnalizarCodigoGO, icon: CodeIcon, text: "JAVA" }, // ✅ Mejorado
  'generador-codigo': { component: CodeGenerator, icon: AutoAwesomeIcon, text: "Generador de Código" }, // ✅ Mejorado
  'refinamiento-hus': { component: RefinamientosHus, icon: FindReplaceIcon, text: "Refinamiento HU's" },
  'ref-funcional': { component: GeneraRefFuncional, icon: FunctionsIcon, text: "Ref. Funcional" },
  'ref-no-funcional': { component: GeneraRefNoFuncional, icon: SecurityIcon, text: "Ref. No Funcional" },
  'ref-tecnico': { component: GeneraRefTecnico, icon: EngineeringIcon, text: "Ref. Técnico" },
  'uml-mermaid': { component: GeneradorDiagramasMermaid, icon: AccountTreeOutlinedIcon, text: "UMLs Mermaid" },
  'def': { component: GeneraDEF, icon: PlaylistAddIcon, text: "Generación DEF" },
  'historias-usuario': { component: GeneradorHistoriasUsuario, icon: SchoolIcon, text: "Historias Usuario" }, // ✅ Mejorado
  'historias-tecnicas': { component: GeneradorHistoriasTecnicas, icon: TimelineIcon, text: "Historias Técnicas" },
  'modelado-datos': { component: GeneradorModeladoDatos, icon: StorageIcon, text: "Modelado Datos" },
  'doc-arquitectura': { component: GeneradorDocumentoArquitectura, icon: ArchitectureIcon, text: "Doc Arquitectura General" },
  'doc-propuesta': { component: GeneraDocPropuesta, icon: DescriptionIcon, text: "Doc Propuesta" },
  'doc-migracion': { component: GeneraDocMigracion, icon: PlaylistAddIcon, text: "Doc Migración" },
  'doc-servicios': { component: GeneradorDocumentoServicio, icon: TimelineIcon, text: "Doc Servicios" },
  'arquitectura': { component: AnalizarArquitectura, icon: ArchitectureIcon, text: "Evaluación Arquitectura" },
  'arquitectura-tobe': { component: GeneradorArquitecturaToBe, icon: ArchitectureIcon, text: "Genera Arqui ToBe" },
  'rag': { component: Rag, icon: PsychologyIcon, text: "Sistema de Análisis" }, // ✅ Mejorado
  'scrap': { component: WebScraperApp, icon: ContentCopyIcon, text: "Web Scraper" },
  'ux': { component: GeneradorUx, icon: AutoAwesomeIcon, text: "Genera UX" }, // ✅ Mejorado
  'doc-coppel': { component: DocumentacionCoppel, icon: AutoAwesomeIcon, text: "Documentación Coppel" }, // ✅ Mejorado  
  'pro-coppel': { component: GeneraPropuestaCoppel, icon: AutoAwesomeIcon, text: "Propuesta Coppel" }, // ✅ Mejorado  
  'legado-main': { component: LegadoMain, icon: AutoAwesomeIcon, text: "Propuesta Coppel" }, // ✅ Mejorado
  'analizador-seguridad': { component: AnalizadorSeguridad, icon: AutoAwesomeIcon, text: "Propuesta Coppel" }, // ✅ Mejorado
  'generador-ui': { component: GeneradorUI, icon: AutoAwesomeIcon, text: "Generador UI" }, // ✅ Mejorado
  'procesador-documentos': { component: ProcesadorDocumentos, icon: AutoAwesomeIcon, text: "Procesador Documentos" }, // ✅ Mejorado
  'login': { component: Login, icon: AutoAwesomeIcon, text: "Procesador Documentos" }, // ✅ Mejorado
  'admin-panel': { component: AdminPanel, icon: AutoAwesomeIcon, text: "Procesador Documentos" }, // ✅ Mejorado
};

export default function PersistentDrawerLeft(props) {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  const { onDarkModeChange } = props;
  
  // Estados principales
  const [open, setOpen] = useState(false);
  const [selectedMenuItem, setSelectedMenuItem] = useState('home');
  const [openAlert, setOpenAlert] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  
  // Estados para submenús
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const [refinementOpen, setRefinementOpen] = useState(false);
  const [diagramsOpen, setDiagramsOpen] = useState(false);
  const [documentationOpen, setDocumentationOpen] = useState(false);
  const [architectureOpen, setArchitectureOpen] = useState(false);

  // Componente seleccionado basado en configuración
  const selectedComponent = useMemo(() => {
    const config = COMPONENT_CONFIG[selectedMenuItem];
    if (!config) return <Home />;
    const Component = config.component;
    return <Component />;
  }, [selectedMenuItem]);

  // Funciones de manejo optimizadas
  const handleDrawerOpen = useCallback(() => setOpen(true), []);
  const handleDrawerClose = useCallback(() => setOpen(false), []);
  
  const handleAlertClose = useCallback((event, reason) => {
    if (reason === "clickaway") return;
    setOpenAlert(false);
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode(prev => !prev);
    onDarkModeChange();
  }, [onDarkModeChange]);

  const logOut = useCallback(() => {
    sessionStorage.removeItem("ACCSSTKN");
    navigate("/");
  }, [navigate]);

  const selectMenuItem = useCallback((menuItem) => {
    setSelectedMenuItem(menuItem);
  }, []);

  // Componente Alert optimizado
  const Alert = React.forwardRef(function Alert(props, ref) {
    return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
  });

  // Componente de elemento de menú mejorado
const MenuListItem = ({ 
  icon, 
  text, 
  onClick, 
  isSelected = false, 
  isSubItem = false, 
  badge = null,
  children
}) => {
  // Función para obtener color específico del icono
  const getIconColor = () => {
    const iconColorMap = {
      'Inicio': '#FF6B35',
      'Asistente Desarrollo': '#4ECDC4',
      'Database Intelligence': '#45B7D1',
      'Base de Conocimiento': '#96CEB4',
      'Code Knowledge Engine': '#FFEAA7',
      'General': '#DDA0DD',
      'Legado': '#98D8C8',
      'Codigo Motores DB': '#F7DC6F',
      'GO': '#00ADD8',
      'JAVA': '#ED8B00',
      'Generador de Código': '#FF7675',
      'Refinamiento HU\'s': '#74B9FF',
      'Ref. Funcional': '#55A3FF',
      'Ref. No Funcional': '#FD79A8',
      'Ref. Técnico': '#FDCB6E',
      'UMLs Mermaid': '#6C5CE7',
      'UMLs': '#A29BFE',
      'Generación DEF': '#00B894',
      'Historias Usuario': '#00CEC9',
      'Historias Técnicas': '#E17055',
      'Modelado Datos': '#0984E3',
      'Doc Arquitectura General': '#6C5CE7',
      'Doc Propuesta': '#FD79A8',
      'Doc Migración': '#FDCB6E',
      'Doc Servicios': '#55A3FF',
      'Evaluación Arquitectura': '#E84393',
      'Genera Arqui ToBe': '#9B59B6',
      'Sistema de Análisis': '#F39C12',
      'Web Scraper': '#1ABC9C',
      'Genera UX': '#E74C3C',
      // Colores para secciones principales
      'Análisis de Código': '#E74C3C',
      'Refinamientos': '#3498DB',
      'Diagramas': '#9B59B6',
      'Documentación': '#27AE60',
      'Análisis de Arquitectura': '#E67E22',
      'Legado Main': '#E67E22',
      'generado Ui': '#E67E22'
    };
    
    return iconColorMap[text] || '#666';
  };

  return (
    <ListItemButton
      onClick={onClick}
      sx={{
        mx: isSubItem ? 1 : 0.5,
        mb: 0.5,
        borderRadius: isSubItem ? '8px' : '12px',
        minHeight: isSubItem ? 40 : 48,
        paddingLeft: isSubItem ? 3 : 2,
        // Mantener los colores de selección originales
        background: isSelected 
          ? `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.15)} 0%, ${alpha(theme.palette.secondary.main, 0.15)} 100%)`
          : 'transparent',
        border: isSelected 
          ? `1px solid ${alpha(theme.palette.primary.main, 0.3)}`
          : `1px solid transparent`,
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          background: isSelected 
            ? `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.2)} 0%, ${alpha(theme.palette.secondary.main, 0.2)} 100%)`
            : `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.secondary.main, 0.08)} 100%)`,
          transform: 'translateX(4px)',
          border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
          boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.15)}`
        },
        '& .MuiListItemIcon-root': {
          // SOLO cambiar el color del icono
          color: getIconColor(), // Icono siempre con su color específico
          minWidth: isSubItem ? '32px' : '40px',
          transition: 'color 0.2s ease'
        },
        '& .MuiListItemText-primary': {
          // Mantener colores de texto originales
          color: isSelected 
            ? theme.palette.primary.main 
            : theme.palette.primary.contrastText,
          fontSize: isSubItem ? '0.85rem' : '0.9rem',
          fontWeight: isSelected ? 600 : isSubItem ? 400 : 500,
          transition: 'all 0.2s ease'
        }
      }}
    >
      <ListItemIcon sx={{ fontSize: isSubItem ? '1.1rem' : '1.3rem' }}>
        {React.createElement(icon)}
      </ListItemIcon>
      <ListItemText primary={text} />
      {badge && (
        <Badge 
          badgeContent={badge} 
          color="secondary" 
          sx={{ ml: 1 }}
        />
      )}
      {children}
    </ListItemButton>
  );
};
  // Componente de sección expandible mejorado
// También actualiza el ExpandableSection para usar colores:
const ExpandableSection = ({ 
  icon, 
  text, 
  isOpen, 
  onToggle, 
  children,
  badge = null,
  sectionColor = null // Color específico para la sección
}) => {
  const getSectionColor = () => {
    if (sectionColor) return sectionColor;
    
    const sectionColors = {
      'Análisis de Código': '#E74C3C',
      'Refinamientos': '#3498DB',
      'Diagramas': '#9B59B6',
      'Documentación': '#27AE60',
      'Análisis de Arquitectura': '#E67E22'
    };
    
    return sectionColors[text] || theme.palette.primary.main;
  };

  return (
    <>
      <MenuListItem
        icon={icon}
        text={text}
        onClick={onToggle}
        badge={badge}
        iconColor={getSectionColor()}
      >
        <Box sx={{ 
          color: getSectionColor(),
          transition: 'transform 0.2s ease',
          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          filter: `drop-shadow(0 2px 4px ${alpha(getSectionColor(), 0.3)})`
        }}>
          <ExpandMore />
        </Box>
      </MenuListItem>
      <Collapse in={isOpen} timeout="auto" unmountOnExit>
        <List component="div" disablePadding sx={{ pl: 1 }}>
          {children}
        </List>
      </Collapse>
    </>
  );
};

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />

      {/* AppBar mejorado */}
      <AppBar position="fixed" open={open} sx={{ height: "70px" }}>
        <Toolbar sx={{ minHeight: '70px !important', px: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", mr: 2 }}>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              onClick={handleDrawerOpen}
              edge="start"
              sx={{ 
                mr: 2, 
                ...(open && { display: "none" }),
                bgcolor: alpha(theme.palette.common.white, 0.1),
                '&:hover': {
                  bgcolor: alpha(theme.palette.common.white, 0.2),
                  transform: 'scale(1.05)'
                }
              }}
            >
              <MenuIcon />
            </IconButton>
            
            <Box
              component="img"
              sx={{
                height: 60,
                width: 'auto',
                maxWidth: 160,
                objectFit: 'contain',
                filter: isDarkMode ? 'brightness(2)' : 'brightness(0.4)',
                transition: 'transform 0.2s ease',
                '&:hover': {
                  transform: 'scale(1.05)'
                }
              }}
              alt="Logo"
              src="bside.png"
            />
          </Box>

          <Box sx={{ flexGrow: 1 }} />
          
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center',
            bgcolor: alpha(theme.palette.common.white, 0.1),
            borderRadius: '12px',
            px: 2,
            py: 1,
            transition: 'all 0.2s ease',
            '&:hover': {
              bgcolor: alpha(theme.palette.common.white, 0.15)
            }
          }}>
            <Typography variant="body2" sx={{ mr: 2, fontWeight: 500 }}>
              Prueba de Concepto
            </Typography>
            <Avatar 
              sx={{ 
                bgcolor: alpha(theme.palette.common.white, 0.2),
                color: theme.palette.primary.main,
                width: 40,
                height: 40,
                border: `2px solid ${alpha(theme.palette.common.white, 0.3)}`
              }}
            />
          </Box>
        </Toolbar>
      </AppBar>

      {/* Drawer mejorado */}
      <Drawer
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            background: isDarkMode 
              ? `linear-gradient(180deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.background.paper, 0.9)} 100%)`
              : `linear-gradient(180deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
            borderRight: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
            boxShadow: `4px 0 20px ${alpha(theme.palette.common.black, 0.1)}`
          },
        }}
        variant="persistent"
        anchor="left"
        open={open}
      >
        <DrawerHeader>
          <Box sx={{ 
            display: "flex", 
            alignItems: "center", 
            zIndex: 1
          }}>
            <img 
              src="biaAzul.png" 
              alt="Header" 
              style={{
                height: '45px',
                filter: isDarkMode ? 'brightness(2) ' : 'brightness(0.4)',
                transition: 'transform 0.2s ease'
              }}
              onMouseOver={(e) => e.target.style.transform = 'scale(1.1)'}
              onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
            />
          </Box>
          <IconButton
            onClick={handleDrawerClose}
            sx={{ 
              bgcolor: alpha(theme.palette.common.white, 0.1),
              color: 'white',
              '&:hover': { 
                bgcolor: alpha(theme.palette.common.white, 0.2),
                transform: 'scale(1.1)'
              }
            }}
          >
            {theme.direction === "ltr" ? <ChevronLeftIcon /> : <ChevronRightIcon />}
          </IconButton>
        </DrawerHeader>
        
        <Divider sx={{ borderColor: alpha(theme.palette.primary.main, 0.2) }} />

        {/* Contenido del menú mejorado */}
        <Box sx={{ 
          flexGrow: 1, 
          overflowY: 'auto',
          px: 1,
          py: 2,
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: alpha(theme.palette.divider, 0.1),
          },
          '&::-webkit-scrollbar-thumb': {
            background: alpha(theme.palette.primary.main, 0.3),
            borderRadius: '3px',
          },
        }}>
          
          <Fade in={open} timeout={300}>
            <List>
              {/* HOME */}
              <MenuListItem
                icon={HomeIcon}
                text="Inicio"
                onClick={() => selectMenuItem('home')}
                isSelected={selectedMenuItem === 'home'}
              />
              
              <Divider sx={{ my: 1, borderColor: alpha(theme.palette.primary.main, 0.1) }} />
              
              {/* ASISTENTE DESARROLLO */}
              <MenuListItem
                icon={SmartToyIcon}
                text="Asistente Desarrollo"
                onClick={() => selectMenuItem('chat-general')}
                isSelected={selectedMenuItem === 'chat-general'}
              />
              
              <Divider sx={{ my: 1, borderColor: alpha(theme.palette.primary.main, 0.1) }} />
              
              {/* DATABASE INTELLIGENCE */}
              <MenuListItem
                icon={StorageIcon}
                text="Database Intelligence"
                onClick={() => selectMenuItem('database-intelligence')}
                isSelected={selectedMenuItem === 'database-intelligence'}
              />
              
              <Divider sx={{ my: 1, borderColor: alpha(theme.palette.primary.main, 0.1) }} />
              
              {/* BASE DE CONOCIMIENTO */}
              <MenuListItem
                icon={LibraryBooksIcon}
                text="Base de Conocimiento"
                onClick={() => selectMenuItem('base-conocimiento')}
                isSelected={selectedMenuItem === 'base-conocimiento'}
              />
              
              <Divider sx={{ my: 1, borderColor: alpha(theme.palette.primary.main, 0.1) }} />
              
              {/* ANÁLISIS DE CÓDIGO */}
              <ExpandableSection
                icon={AnalyticsIcon}
                text="Análisis de Código"
                isOpen={analysisOpen}
                onToggle={() => setAnalysisOpen(!analysisOpen)}
              >
                {/* ✅ ICONOS CORREGIDOS EN SUBMENÚS */}
                <MenuListItem
                  icon={AnalyticsIcon}
                  text="Análisis Seguridad"
                  onClick={() => selectMenuItem('analizador-seguridad')}
                  isSelected={selectedMenuItem === 'analizador-seguridad'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={AnalyticsIcon}
                  text="General"
                  onClick={() => selectMenuItem('codigo-general')}
                  isSelected={selectedMenuItem === 'codigo-general'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={ScienceIcon} // ✅ Cambiado a ScienceIcon para legado
                  text="Legado"
                  onClick={() => selectMenuItem('legado-repomix')}
                  isSelected={selectedMenuItem === 'legado-repomix'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={ScienceIcon} // ✅ Cambiado a ScienceIcon para legado
                  text="SpringBoot"
                  onClick={() => selectMenuItem('springBoot')}
                  isSelected={selectedMenuItem === 'springBoot'}
                  isSubItem={true}
                />                
                <MenuListItem
                  icon={StorageIcon} // ✅ Más apropiado para DB
                  text="Codigo Motores DB"
                  onClick={() => selectMenuItem('sql')}
                  isSelected={selectedMenuItem === 'sql'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={CodeIcon} // ✅ Cambiado a CodeIcon para GO
                  text="GO"
                  onClick={() => selectMenuItem('codigo-go')}
                  isSelected={selectedMenuItem === 'codigo-go'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={CodeIcon} // ✅ Cambiado a CodeIcon para JAVA
                  text="JAVA"
                  onClick={() => selectMenuItem('codigo-java')}
                  isSelected={selectedMenuItem === 'codigo-java'}
                  isSubItem={true}
                />
              </ExpandableSection>

              <Divider sx={{ my: 1, borderColor: alpha(theme.palette.primary.main, 0.1) }} />

              {/* GENERADOR DE CÓDIGO */}
              <MenuListItem
                icon={AutoAwesomeIcon} // ✅ Cambiado a AutoAwesomeIcon para generador
                text="Generador de Código"
                onClick={() => selectMenuItem('generador-codigo')}
                isSelected={selectedMenuItem === 'generador-codigo'}
              />

              <Divider sx={{ my: 1, borderColor: alpha(theme.palette.primary.main, 0.1) }} />

              {/* REFINAMIENTOS */}
              <ExpandableSection
                icon={FindReplaceIcon}
                text="Refinamientos"
                isOpen={refinementOpen}
                onToggle={() => setRefinementOpen(!refinementOpen)}
              >
                <MenuListItem
                  icon={FindReplaceIcon}
                  text="Refinamiento HU's"
                  onClick={() => selectMenuItem('refinamiento-hus')}
                  isSelected={selectedMenuItem === 'refinamiento-hus'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={FunctionsIcon}
                  text="Ref. Funcional"
                  onClick={() => selectMenuItem('ref-funcional')}
                  isSelected={selectedMenuItem === 'ref-funcional'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={SecurityIcon}
                  text="Ref. No Funcional"
                  onClick={() => selectMenuItem('ref-no-funcional')}
                  isSelected={selectedMenuItem === 'ref-no-funcional'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={EngineeringIcon}
                  text="Ref. Técnico"
                  onClick={() => selectMenuItem('ref-tecnico')}
                  isSelected={selectedMenuItem === 'ref-tecnico'}
                  isSubItem={true}
                />
              </ExpandableSection>

              <Divider sx={{ my: 1, borderColor: alpha(theme.palette.primary.main, 0.1) }} />

              {/* DIAGRAMAS */}
              <ExpandableSection
                icon={AccountTreeOutlinedIcon}
                text="Diagramas"
                isOpen={diagramsOpen}
                onToggle={() => setDiagramsOpen(!diagramsOpen)}
              >
                <MenuListItem
                  icon={AccountTreeOutlinedIcon}
                  text="UMLs Mermaid"
                  onClick={() => selectMenuItem('uml-mermaid')}
                  isSelected={selectedMenuItem === 'uml-mermaid'}
                  isSubItem={true}
                />

              </ExpandableSection>

              <Divider sx={{ my: 1, borderColor: alpha(theme.palette.primary.main, 0.1) }} />

              {/* DOCUMENTACIÓN */}
              <ExpandableSection
                icon={DescriptionIcon}
                text="Documentación"
                isOpen={documentationOpen}
                onToggle={() => setDocumentationOpen(!documentationOpen)}
              >
                <MenuListItem
                  icon={PlaylistAddIcon}
                  text="Generación DEF"
                  onClick={() => selectMenuItem('def')}
                  isSelected={selectedMenuItem === 'def'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={SchoolIcon} // ✅ Cambiado a SchoolIcon para historias usuario
                  text="Historias Usuario"
                  onClick={() => selectMenuItem('historias-usuario')}
                  isSelected={selectedMenuItem === 'historias-usuario'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={TimelineIcon}
                  text="Historias Técnicas"
                  onClick={() => selectMenuItem('historias-tecnicas')}
                  isSelected={selectedMenuItem === 'historias-tecnicas'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={StorageIcon} // ✅ Cambiado a StorageIcon para modelado datos
                  text="Modelado Datos"
                  onClick={() => selectMenuItem('modelado-datos')}
                  isSelected={selectedMenuItem === 'modelado-datos'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={ArchitectureIcon} // ✅ Cambiado a ArchitectureIcon
                  text="Doc Arquitectura General"
                  onClick={() => selectMenuItem('doc-arquitectura')}
                  isSelected={selectedMenuItem === 'doc-arquitectura'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={DescriptionIcon} // ✅ Cambiado a DescriptionIcon
                  text="Doc Propuesta"
                  onClick={() => selectMenuItem('doc-propuesta')}
                  isSelected={selectedMenuItem === 'doc-propuesta'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={PlaylistAddIcon}
                  text="Doc Migración"
                  onClick={() => selectMenuItem('doc-migracion')}
                  isSelected={selectedMenuItem === 'doc-migracion'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={TimelineIcon}
                  text="Doc Servicios"
                  onClick={() => selectMenuItem('doc-servicios')}
                  isSelected={selectedMenuItem === 'doc-servicios'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={TimelineIcon}
                  text="Documentacion Coppel"
                  onClick={() => selectMenuItem('doc-coppel')}
                  isSelected={selectedMenuItem === 'doc-coppel'}
                  isSubItem={true}
                />     
                <MenuListItem
                  icon={TimelineIcon}
                  text="Propuesta Coppel"
                  onClick={() => selectMenuItem('pro-coppel')}
                  isSelected={selectedMenuItem === 'pro-coppel'}
                  isSubItem={true}
                />    
                                <MenuListItem
                  icon={TimelineIcon}
                  text="Legado Main"
                  onClick={() => selectMenuItem('legado-main')}
                  isSelected={selectedMenuItem === 'legado-main'}
                  isSubItem={true}
                />                                
              </ExpandableSection>

              <Divider sx={{ my: 1, borderColor: alpha(theme.palette.primary.main, 0.1) }} />

              {/* ANÁLISIS DE ARQUITECTURA */}
              <ExpandableSection
                icon={ArchitectureIcon}
                text="Análisis de Arquitectura"
                isOpen={architectureOpen}
                onToggle={() => setArchitectureOpen(!architectureOpen)}
              >
                <MenuListItem
                  icon={ArchitectureIcon}
                  text="Evaluación Arquitectura"
                  onClick={() => selectMenuItem('arquitectura')}
                  isSelected={selectedMenuItem === 'arquitectura'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={ArchitectureIcon}
                  text="Genera Arqui ToBe"
                  onClick={() => selectMenuItem('arquitectura-tobe')}
                  isSelected={selectedMenuItem === 'arquitectura-tobe'}
                  isSubItem={true}
                />
              </ExpandableSection>

              <Divider sx={{ my: 1, borderColor: alpha(theme.palette.primary.main, 0.1) }} />

              {/* HERRAMIENTAS ADICIONALES */}
              <Typography 
                variant="overline" 
                sx={{ 
                  display: 'block',
                  px: 2,
                  py: 1,
                  color: alpha(theme.palette.primary.contrastText, 0.6),
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  letterSpacing: '1px'
                }}
              >
                Herramientas
              </Typography>

              <MenuListItem
                icon={PsychologyIcon} // ✅ Cambiado a PsychologyIcon para sistema análisis
                text="Sistema de Análisis"
                onClick={() => selectMenuItem('rag')}
                isSelected={selectedMenuItem === 'rag'}
              />

              <MenuListItem
                icon={ContentCopyIcon}
                text="Web Scraper"
                onClick={() => selectMenuItem('scrap')}
                isSelected={selectedMenuItem === 'scrap'}
              />
                <MenuListItem
                  icon={CodeIcon} // ✅ Cambiado a CodeIcon para JAVA
                  text="UI"
                  onClick={() => selectMenuItem('generador-ui')}
                  isSelected={selectedMenuItem === 'generador-ui'}
                  isSubItem={true}
                />
                <MenuListItem
                  icon={CodeIcon} // ✅ Cambiado a CodeIcon para JAVA
                  text="Procesador Documentos"
                  onClick={() => selectMenuItem('procesador-documentos')}
                  isSelected={selectedMenuItem === 'procesador-documentos'}
                  isSubItem={true}
                />                
              <MenuListItem
                icon={AutoAwesomeIcon} // ✅ Cambiado a AutoAwesomeIcon para UX
                text="Genera UX"
                onClick={() => selectMenuItem('ux')}
                isSelected={selectedMenuItem === 'ux'}
              />

            </List>
          </Fade>
        </Box>

        {/* Footer con configuraciones mejorado */}
        <Box
          sx={{
            borderTop: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.3)} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`,
            p: 1
          }}
        >
          <List>

                <MenuListItem
                  icon={CodeIcon} // ✅ Cambiado a CodeIcon para JAVA
                  text="Login"
                  onClick={() => selectMenuItem('login')}
                  isSelected={selectedMenuItem === 'login'}
                  isSubItem={true}
                />      
                <MenuListItem
                  icon={CodeIcon} // ✅ Cambiado a CodeIcon para JAVA
                  text="Admin Panel"
                  onClick={() => selectMenuItem('admin-panel')}
                  isSelected={selectedMenuItem === 'admin-panel'}
                  isSubItem={true}
                />                                  
            <MenuListItem
              icon={darkMode ? Brightness4Icon : Brightness7Icon}
              text={darkMode ? "Modo Claro" : "Modo Oscuro"}
              onClick={toggleDarkMode}
            />
            
            <MenuListItem
              icon={ExitToAppIcon}
              text="Cerrar Sesión"
              onClick={logOut}
            />
          </List>
        </Box>
      </Drawer>

      {/* Contenido principal mejorado */}
      <Main open={open} sx={{ 
        height: "100vh",
        background: isDarkMode 
          ? `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${alpha(theme.palette.primary.main, 0.01)} 100%)`
      }}>
        <DrawerHeader />
        
        <Box sx={{ 
          height: 'calc(100vh - 70px)',
          overflow: 'auto',
          position: 'relative'
        }}>
          <SwitchTransition mode="out-in">
            <CSSTransition
              key={selectedMenuItem}
              timeout={400}
              classNames="item"
              unmountOnExit
            >
              <Fade in={true} timeout={300}>
                <Box sx={{ p: 2 }}>
                  {selectedComponent}
                </Box>
              </Fade>
            </CSSTransition>
          </SwitchTransition>
        </Box>

        <Snackbar
          open={openAlert}
          autoHideDuration={6000}
          onClose={handleAlertClose}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "center",
          }}
        >
          <Alert
            onClose={handleAlertClose}
            severity="success"
            sx={{ 
              width: "100%",
              borderRadius: '12px',
              boxShadow: `0 8px 24px ${alpha(theme.palette.success.main, 0.2)}`
            }}
          >
            Mensaje
          </Alert>
        </Snackbar>
      </Main>
    </Box>
  );
}