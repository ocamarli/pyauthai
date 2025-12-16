// config.js - Configuración para Code Knowledge Engine
export const API_CONFIG = {
  BASE_URL: 'http://localhost:5000/api',
  ENDPOINTS: {
    // Gestión de proyectos
    PROJECTS: '/code-knowledge/projects',
    PROJECT_UPLOAD: '/code-knowledge/projects/upload',
    PROJECT_UPLOAD_ZIP: '/code-knowledge/projects/upload-zip',
    PROJECT_DELETE: (id) => `/code-knowledge/projects/${id}`,
    PROJECT_DETAILS: (id) => `/code-knowledge/projects/${id}`,
    PROJECT_ANALYSIS: (id) => `/code-knowledge/projects/${id}/analysis`,
    
    // Búsqueda y chat
    SEARCH: '/code-knowledge/search',
    CHAT: '/code-knowledge/chat',
    
    // Utilidades
    STATUS: '/code-knowledge/status',
    HEALTH: '/code-knowledge/health',
    DETECT_LANGUAGE: '/code-knowledge/detect-language',
    
    // Generación
    GENERATE_DOCS: '/code-knowledge/generate/documentation',
    GENERATE_CODE: '/code-knowledge/generate/code'
  },
  
  TIMEOUTS: {
    DEFAULT: 10000,
    UPLOAD: 30000,
    ANALYSIS: 60000,
    SEARCH: 15000,
    CHAT: 20000
  },
  
  SUPPORTED_LANGUAGES: [
    { value: 'legacy', label: 'Legacy (COBOL/FORTRAN)' },
    { value: 'python', label: 'Python' },
    { value: 'javascript', label: 'JavaScript' },
    { value: 'java', label: 'Java' },
    { value: 'go', label: 'Go' },
    { value: 'rust', label: 'Rust' },
    { value: 'csharp', label: 'C#' },
    { value: 'cpp', label: 'C++' }
  ],
  
  SEARCH_TYPES: [
    { value: 'hybrid', label: 'Híbrida (Recomendado)' },
    { value: 'semantic', label: 'Semántica' },
    { value: 'structural', label: 'Estructural' }
  ],
  
  MAX_FILE_SIZE: 100 * 1024 * 1024, // 100MB
  MAX_RESULTS: 50
};

export default API_CONFIG;
