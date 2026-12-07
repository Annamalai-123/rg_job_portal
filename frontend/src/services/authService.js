import api from './api';

/**
 * Authenticates an Admin or Designer user via POST /api/auth/login.
 * Expected backend response:
 * {
 *   success: true,
 *   message: "Login successful.",
 *   token: "<jwt>",
 *   user: { id, name, email, role }
 * }
 */
export const loginUser = async ({ email, password }) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

/**
 * Returns the dashboard route corresponding to a user role.
 */
export const getDashboardRoute = (role) => {
  if (role === 'ADMIN') return '/admin/dashboard';
  if (role === 'DESIGNER') return '/designer/dashboard';
  return '/login';
};
