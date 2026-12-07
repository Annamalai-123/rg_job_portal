import api from './api';

/**
 * Fetches all Designer accounts (ADMIN only).
 * GET /api/designers
 */
export const getDesigners = async () => {
  const response = await api.get('/designers');
  return response.data;
};

/**
 * Creates a new Designer account with status "INVITED" (ADMIN only).
 * POST /api/designers
 */
export const createDesigner = async ({ name, email }) => {
  const response = await api.post('/designers', { name, email });
  return response.data;
};

