const getApiBase = () => {
  const hostname = window.location.hostname || '127.0.0.1';
  const protocol = window.location.protocol || 'http:';
  return `${protocol}//${hostname}:5000/api`;
};

export const API_BASE = getApiBase();
export const SERVER_BASE = API_BASE.replace('/api', '');
