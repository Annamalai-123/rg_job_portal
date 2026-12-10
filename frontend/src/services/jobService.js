import api from './api';

/**
 * Fetches jobs visible to the authenticated user:
 * - ADMIN: all jobs
 * - DESIGNER: only jobs assigned to them
 * GET /api/jobs
 */
export const getJobs = async () => {
  const response = await api.get('/jobs');
  return response.data;
};

/**
 * Creates and assigns a new job to a Designer (ADMIN only).
 * POST /api/jobs
 */
export const createJob = async ({
  title,
  description,
  assignedTo,
  priority,
  dueDate,
}) => {
  const response = await api.post('/jobs', {
    title,
    description,
    assignedTo,
    priority,
    dueDate: dueDate || null,
  });
  return response.data;
};

/**
 * Updates a job's status (PENDING | IN_PROGRESS | COMPLETED).
 * PATCH /api/jobs/:id/status
 */
export const updateJobStatus = async (jobId, status) => {
  const response = await api.patch(`/jobs/${jobId}/status`, { status });
  return response.data;
};

