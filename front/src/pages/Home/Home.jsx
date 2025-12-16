import React from "react";
import { 
  Grid, 
  Box, 
  Typography, 
  Card, 
  CardContent, 
  Container,
  Fade,
  useTheme,
  alpha
} from "@mui/material";
import { 
  Code as CodeIcon,
  Speed as SpeedIcon,
  Psychology as PsychologyIcon,
  AutoAwesome as AutoAwesomeIcon
} from "@mui/icons-material";

const Home = (props) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';

  const features = [
    {
      icon: <CodeIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      title: "Optimización de Código",
      description: "Mejora la calidad y eficiencia de tu código con sugerencias inteligentes"
    },
    {
      icon: <SpeedIcon sx={{ fontSize: 40, color: theme.palette.secondary.main }} />,
      title: "Desarrollo Ágil",
      description: "Acelera tus procesos de desarrollo con herramientas automatizadas"
    },
    {
      icon: <PsychologyIcon sx={{ fontSize: 40, color: theme.palette.success.main }} />,
      title: "IA Inteligente",
      description: "Asistente potenciado por IA para resolver problemas complejos"
    },
    {
      icon: <AutoAwesomeIcon sx={{ fontSize: 40, color: theme.palette.warning.main }} />,
      title: "Experiencia Mejorada",
      description: "Interfaz intuitiva diseñada para maximizar tu productividad"
    }
  ];

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: isDarkMode 
          ? `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
        py: 4
      }}
    >
      <Container maxWidth="lg">
        {/* Header Section */}
        <Fade in={true} timeout={1000}>
          <Box textAlign="center" mb={6}>
            <Box
              component="img"
              sx={{
                height: 180,
                width: 'auto',
                objectFit: 'contain',
                mb: 3,
                filter: isDarkMode ? 'brightness(1.1)' : 'none'
              }}
              alt="Coppel Logo"
              src="bMAI.png"
            />
            
            <Typography
              variant="h3"
              component="h1"
              gutterBottom
              sx={{
                fontWeight: 'bold',
                background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 2
              }}
            >
              Asistente de Desarrollo IA
            </Typography>
            
            <Typography
              variant="h6"
              color="text.secondary"
              sx={{ maxWidth: 600, mx: 'auto', lineHeight: 1.6 }}
            >
              Potencia tu desarrollo con herramientas inteligentes diseñadas para 
              optimizar procesos y acelerar la entrega de proyectos
            </Typography>
          </Box>
        </Fade>

        {/* Features Grid */}
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Fade in={true} timeout={1000 + (index * 200)}>
                <Card
                  sx={{
                    height: '100%',
                    transition: 'all 0.3s ease-in-out',
                    cursor: 'pointer',
                    background: isDarkMode
                      ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`
                      : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: isDarkMode
                        ? `0 12px 24px ${alpha(theme.palette.primary.main, 0.2)}`
                        : `0 12px 24px ${alpha(theme.palette.primary.main, 0.15)}`,
                      border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`
                    }
                  }}
                >
                  <CardContent sx={{ textAlign: 'center', p: 3 }}>
                    <Box mb={2}>
                      {feature.icon}
                    </Box>
                    <Typography
                      variant="h6"
                      component="h3"
                      gutterBottom
                      sx={{ fontWeight: 'bold' }}
                    >
                      {feature.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ lineHeight: 1.5 }}
                    >
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Fade>
            </Grid>
          ))}
        </Grid>

        {/* Call to Action Section */}
        <Fade in={true} timeout={2000}>
          <Box
            textAlign="center"
            mt={8}
            p={4}
            sx={{
              background: isDarkMode
                ? `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.secondary.main, 0.1)} 100%)`
                : `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
              borderRadius: 3,
              border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
            }}
          >
            <Typography
              variant="h5"
              component="h2"
              gutterBottom
              sx={{ fontWeight: 'bold' }}
            >
              ¿Listo para optimizar tu desarrollo?
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ maxWidth: 500, mx: 'auto' }}
            >
              Comienza a usar nuestras herramientas de IA para mejorar tu flujo de trabajo 
              y crear código más eficiente
            </Typography>
          </Box>
        </Fade>
      </Container>
    </Box>
  );
};

export default Home;