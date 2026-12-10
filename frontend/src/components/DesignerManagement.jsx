import React, { useEffect, useState } from 'react';
import { createDesigner, getDesigners } from '../services/designerService';

const formatDate = (isoString) => {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const DesignerManagement = ({ onDesignerCreated }) => {
  const [designers, setDesigners] = useState([]);
  const [isFetching, setIsFetching] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const loadDesigners = async () => {
    setIsFetching(true);
    setFetchError('');
    try {
      const result = await getDesigners();
      setDesigners(result.data || []);
    } catch (error) {
      setFetchError(
        error.response?.data?.message || 'Failed to load designers.'
      );
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    loadDesigners();
  }, []);

  const handleCreateDesigner = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccessMessage('');

    if (!name.trim() || !email.trim()) {
      setFormError('Please enter both name and email address.');
      return;
    }

    setIsCreating(true);
    try {
      const result = await createDesigner({
        name: name.trim(),
        email: email.trim(),
      });

      if (result.data) {
        setDesigners((prev) => [result.data, ...prev]);
        if (onDesignerCreated) {
          onDesignerCreated(result.data);
        }
      }

      setSuccessMessage(
        `${result.data?.name || 'Designer'} added as INVITED. They can now activate their account by setting a password.`
      );
      setName('');
      setEmail('');
    } catch (error) {
      setFormError(
        error.response?.data?.message || 'Failed to create designer.'
      );
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="management-stack">
      <section className="dashboard-card">
        <div className="section-header">
          <div>
            <h2 className="section-title">Add Designer</h2>
            <p className="section-subtitle">
              Create a new designer account. New accounts start as INVITED until
              the designer sets their password.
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

        <form className="inline-form" onSubmit={handleCreateDesigner} noValidate>
          <div className="inline-form-field">
            <label className="field-label" htmlFor="designer-name">
              Full Name
            </label>
            <input
              id="designer-name"
              type="text"
              className="field-input"
              placeholder="e.g. Priya Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isCreating}
              required
            />
          </div>

          <div className="inline-form-field">
            <label className="field-label" htmlFor="designer-email">
              Email Address
            </label>
            <input
              id="designer-email"
              type="email"
              className="field-input"
              placeholder="designer@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isCreating}
              required
            />
          </div>

          <div className="inline-form-action">
            <button
              type="submit"
              className="primary-btn"
              disabled={isCreating}
            >
              {isCreating ? 'Creating...' : 'Create Designer'}
            </button>
          </div>
        </form>
      </section>

      <section className="dashboard-card">
        <div className="section-header">
          <div>
            <h2 className="section-title">Designers ({designers.length})</h2>
            <p className="section-subtitle">
              All registered designers and their current account status.
            </p>
          </div>
          <button
            type="button"
            className="secondary-btn"
            onClick={loadDesigners}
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

        {isFetching ? (
          <p className="empty-state">Loading designers...</p>
        ) : designers.length === 0 ? (
          <p className="empty-state">
            No designers found yet. Use the form above to add your first
            designer.
          </p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {designers.map((designer) => (
                  <tr key={designer.id}>
                    <td className="cell-strong">{designer.name}</td>
                    <td>{designer.email}</td>
                    <td>
                      <span
                        className={`status-badge status-badge--${(
                          designer.status || 'INVITED'
                        ).toLowerCase()}`}
                      >
                        {designer.status}
                      </span>
                    </td>
                    <td>{formatDate(designer.createdAt)}</td>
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

export default DesignerManagement;

