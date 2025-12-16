// apiService.js - Servicio para llamadas a la API del Code Knowledge Engine
import API_CONFIG from './config.js';

class CodeKnowledgeApiService {
  constructor() {
    this.baseUrl = API_CONFIG.BASE_URL;
    this.timeouts = API_CONFIG.TIMEOUTS;
  }

  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      timeout: options.timeout || this.timeouts.DEFAULT,
      ...options
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // Gestión de proyectos
  async getProjects() {
    return this.makeRequest(API_CONFIG.ENDPOINTS.PROJECTS);
  }

  async uploadProject(projectData) {
    return this.makeRequest(API_CONFIG.ENDPOINTS.PROJECT_UPLOAD, {
      method: 'POST',
      body: JSON.stringify(projectData),
      timeout: this.timeouts.UPLOAD
    });
  }

  async uploadProjectZip(formData) {
    return this.makeRequest(API_CONFIG.ENDPOINTS.PROJECT_UPLOAD_ZIP, {
      method: 'POST',
      body: formData,
      headers: {}, // Remove Content-Type para FormData
      timeout: this.timeouts.UPLOAD
    });
  }

  async getProjectDetails(projectId) {
    return this.makeRequest(API_CONFIG.ENDPOINTS.PROJECT_DETAILS(projectId));
  }

  async deleteProject(projectId) {
    return this.makeRequest(API_CONFIG.ENDPOINTS.PROJECT_DELETE(projectId), {
      method: 'DELETE'
    });
  }

  async analyzeProject(projectId) {
    return this.makeRequest(API_CONFIG.ENDPOINTS.PROJECT_ANALYSIS(projectId), {
      timeout: this.timeouts.ANALYSIS
    });
  }

  // Búsqueda
  async search(searchData) {
    return this.makeRequest(API_CONFIG.ENDPOINTS.SEARCH, {
      method: 'POST',
      body: JSON.stringify(searchData),
      timeout: this.timeouts.SEARCH
    });
  }

  // Chat
  async chat(chatData) {
    return this.makeRequest(API_CONFIG.ENDPOINTS.CHAT, {
      method: 'POST',
      body: JSON.stringify(chatData),
      timeout: this.timeouts.CHAT
    });
  }

  // Utilidades
  async getStatus() {
    return this.makeRequest(API_CONFIG.ENDPOINTS.STATUS);
  }

  async getHealth() {
    return this.makeRequest(API_CONFIG.ENDPOINTS.HEALTH);
  }

  async detectLanguage(pathData) {
    return this.makeRequest(API_CONFIG.ENDPOINTS.DETECT_LANGUAGE, {
      method: 'POST',
      body: JSON.stringify(pathData)
    });
  }

  // Generación
  async generateDocumentation(generationData) {
    return this.makeRequest(API_CONFIG.ENDPOINTS.GENERATE_DOCS, {
      method: 'POST',
      body: JSON.stringify(generationData),
      timeout: this.timeouts.ANALYSIS
    });
  }

  async generateCode(generationData) {
    return this.makeRequest(API_CONFIG.ENDPOINTS.GENERATE_CODE, {
      method: 'POST',
      body: JSON.stringify(generationData),
      timeout: this.timeouts.ANALYSIS
    });
  }
}

export default new CodeKnowledgeApiService();
