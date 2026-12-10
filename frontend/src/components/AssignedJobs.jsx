import React, { useEffect, useState } from 'react';
import { getJobs, updateJobStatus } from '../services/jobService';

const JOB_STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
];

const formatDate = (isoString) => {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const formatStatusLabel = (status) => {
  if (!status) return 'PENDING';
  return status.replace('_', ' ');
};

const AssignedJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [isFetching, setIsFetching] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [updatingJobId, setUpdatingJobId] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [updateError, setUpdateError] = useState('');

  const loadJobs = async () => {
    setIsFetching(true);
    setFetchError('');
    try {
      const result = await getJobs();
      setJobs(result.data || []);
    } catch (error) {
      setFetchError(
        error.response?.data?.message || 'Failed to load assigned jobs.'
      );
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleStatusChange = async (jobId, newStatus) => {
    setUpdateError('');
    setStatusMessage('');
    setUpdatingJobId(jobId);

    try {
      const result = await updateJobStatus(jobId, newStatus);
      const updatedJob = result.data;

      if (updatedJob) {
        setJobs((prev) =>
          prev.map((job) => (job.id === jobId ? updatedJob : job))
        );
      }

      setStatusMessage(
        `Updated "${updatedJob?.title || 'job'}" to ${formatStatusLabel(
          newStatus
        )}.`
      );
    } catch (error) {
      setUpdateError(
        error.response?.data?.message || 'Failed to update job status.'
      );
    } finally {
      setUpdatingJobId(null);
    }
  };

  return (
    <section className="dashboard-card">
      <div className="section-header">
        <div>
          <h2 className="section-title">My Assigned Jobs ({jobs.length})</h2>
          <p className="section-subtitle">
            View tasks assigned to you and update your progress status.
          </p>
        </div>
        <button
          type="button"
          className="secondary-btn"
          onClick={loadJobs}
          disabled={isFetching}
        >
          {isFetching ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {fetchError && (
        <div className="banner banner--error" role="alert">
          {fetchError}
        </div>
      )}

      {updateError && (
        <div className="banner banner--error" role="alert">
          {updateError}
        </div>
      )}

      {statusMessage && (
        <div className="banner banner--success" role="status">
          {statusMessage}
        </div>
      )}

      {isFetching ? (
        <p className="empty-state">Loading your assigned jobs...</p>
      ) : jobs.length === 0 ? (
        <p className="empty-state">
          No jobs have been assigned to you yet. Check back soon!
        </p>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Job</th>
                <th>Assigned By</th>
                <th>Priority</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => {
                const isUpdating = updatingJobId === job.id;
                return (
                  <tr key={job.id}>
                    <td>
                      <div className="cell-strong">{job.title}</div>
                      {job.description && (
                        <div className="job-desc-subtext">
                          {job.description}
                        </div>
                      )}
                    </td>
                    <td>{job.createdBy?.name || 'Admin'}</td>
                    <td>
                      <span
                        className={`status-badge priority-badge--${(
                          job.priority || 'MEDIUM'
                        ).toLowerCase()}`}
                      >
                        {job.priority}
                      </span>
                    </td>
                    <td>{formatDate(job.dueDate)}</td>
                    <td>
                      <span
                        className={`status-badge status-badge--${(
                          job.status || 'PENDING'
                        ).toLowerCase()}`}
                      >
                        {formatStatusLabel(job.status)}
                      </span>
                    </td>
                    <td>
                      <select
                        aria-label={`Status for ${job.title}`}
                        className="status-select"
                        value={job.status}
                        disabled={isUpdating}
                        onChange={(e) =>
                          handleStatusChange(job.id, e.target.value)
                        }
                      >
                        {JOB_STATUS_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default AssignedJobs;

