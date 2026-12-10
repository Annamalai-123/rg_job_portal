import React, { useEffect, useState } from 'react';
import { getDesigners } from '../services/designerService';
import { createJob, getJobs } from '../services/jobService';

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

const JobManagement = ({ designerRefreshKey = 0 }) => {
  const [jobs, setJobs] = useState([]);
  const [designers, setDesigners] = useState([]);
  const [isFetchingJobs, setIsFetchingJobs] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [dueDate, setDueDate] = useState('');

  const [isCreating, setIsCreating] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const loadJobs = async () => {
    setIsFetchingJobs(true);
    setFetchError('');
    try {
      const result = await getJobs();
      setJobs(result.data || []);
    } catch (error) {
      setFetchError(error.response?.data?.message || 'Failed to load jobs.');
    } finally {
      setIsFetchingJobs(false);
    }
  };

  const loadDesigners = async () => {
    try {
      const result = await getDesigners();
      const activeOrInvited = (result.data || []).filter(
        (designer) => designer.status !== 'INACTIVE'
      );
      setDesigners(activeOrInvited);
    } catch {
      // DesignerManagement already surfaces designer fetch errors
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    loadDesigners();
  }, [designerRefreshKey]);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccessMessage('');

    if (!title.trim()) {
      setFormError('Please enter a job title.');
      return;
    }

    if (!assignedTo) {
      setFormError('Please select a designer to assign this job to.');
      return;
    }

    setIsCreating(true);
    try {
      const result = await createJob({
        title: title.trim(),
        description: description.trim(),
        assignedTo,
        priority,
        dueDate: dueDate || null,
      });

      if (result.data) {
        setJobs((prev) => [result.data, ...prev]);
      }

      setSuccessMessage(
        `Job "${result.data?.title || title.trim()}" assigned to ${
          result.data?.assignedTo?.name || 'designer'
        }.`
      );
      setTitle('');
      setDescription('');
      setAssignedTo('');
      setPriority('MEDIUM');
      setDueDate('');
    } catch (error) {
      setFormError(error.response?.data?.message || 'Failed to create job.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="management-stack">
      <section className="dashboard-card">
        <div className="section-header">
          <div>
            <h2 className="section-title">Create &amp; Assign Job</h2>
            <p className="section-subtitle">
              Create a new design task and assign it directly to a designer.
            </p>
          </div>
        </div>

        {formError && (
          <div className="banner banner--error" role="alert">
            {formError}
          </div>
        )}

        {successMessage && (
          <div className="banner banner--success" role="status">
            {successMessage}
          </div>
        )}

        <form className="job-form" onSubmit={handleCreateJob} noValidate>
          <div className="job-form-grid">
            <div className="inline-form-field">
              <label className="field-label" htmlFor="job-title">
                Job Title
              </label>
              <input
                id="job-title"
                type="text"
                className="field-input"
                placeholder="e.g. Q4 Product Banner Set"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isCreating}
                required
              />
            </div>

            <div className="inline-form-field">
              <label className="field-label" htmlFor="job-designer">
                Assign to Designer
              </label>
              <select
                id="job-designer"
                className="field-input"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                disabled={isCreating || designers.length === 0}
                required
              >
                <option value="">
                  {designers.length === 0
                    ? 'No designers available yet'
                    : 'Select a designer...'}
                </option>
                {designers.map((designer) => (
                  <option key={designer.id} value={designer.id}>
                    {designer.name} ({designer.email}) — {designer.status}
                  </option>
                ))}
              </select>
            </div>

            <div className="inline-form-field">
              <label className="field-label" htmlFor="job-priority">
                Priority
              </label>
              <select
                id="job-priority"
                className="field-input"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                disabled={isCreating}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            <div className="inline-form-field">
              <label className="field-label" htmlFor="job-due-date">
                Due Date (Optional)
              </label>
              <input
                id="job-due-date"
                type="date"
                className="field-input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                disabled={isCreating}
              />
            </div>
          </div>

          <div className="inline-form-field">
            <label className="field-label" htmlFor="job-description">
              Description / Brief (Optional)
            </label>
            <textarea
              id="job-description"
              className="field-input field-textarea"
              rows={3}
              placeholder="Include deliverables, dimensions, or reference notes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isCreating}
            />
          </div>

          <div className="job-form-actions">
            <button
              type="submit"
              className="primary-btn"
              disabled={isCreating || designers.length === 0}
            >
              {isCreating ? 'Creating...' : 'Create & Assign Job'}
            </button>
          </div>
        </form>
      </section>

      <section className="dashboard-card">
        <div className="section-header">
          <div>
            <h2 className="section-title">All Jobs ({jobs.length})</h2>
            <p className="section-subtitle">
              Track job assignments, priorities, due dates, and progress.
            </p>
          </div>
          <button
            type="button"
            className="secondary-btn"
            onClick={loadJobs}
            disabled={isFetchingJobs}
          >
            {isFetchingJobs ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {fetchError && (
          <div className="banner banner--error" role="alert">
            {fetchError}
          </div>
        )}

        {isFetchingJobs ? (
          <p className="empty-state">Loading jobs...</p>
        ) : jobs.length === 0 ? (
          <p className="empty-state">
            No jobs created yet. Use the form above to create and assign your
            first job.
          </p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Assigned To</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Due Date</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <div className="cell-strong">{job.title}</div>
                      {job.description && (
                        <div className="job-desc-subtext">{job.description}</div>
                      )}
                    </td>
                    <td>
                      {job.assignedTo ? (
                        <>
                          <div className="cell-strong">
                            {job.assignedTo.name}
                          </div>
                          <div className="job-desc-subtext">
                            {job.assignedTo.email}
                          </div>
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      <span
                        className={`status-badge priority-badge--${(
                          job.priority || 'MEDIUM'
                        ).toLowerCase()}`}
                      >
                        {job.priority}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`status-badge status-badge--${(
                          job.status || 'PENDING'
                        ).toLowerCase()}`}
                      >
                        {formatStatusLabel(job.status)}
                      </span>
                    </td>
                    <td>{formatDate(job.dueDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default JobManagement;

