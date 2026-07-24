import React, { useEffect, useState } from 'react';
import { RiAddLine, RiSearchLine } from 'react-icons/ri';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';

const Donations = () => {
  const [donations, setDonations] = useState([]);
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const [donorId, setDonorId] = useState('');
  const [donationDate, setDonationDate] = useState(new Date().toISOString().split('T')[0]);
  const [units, setUnits] = useState('0.45');
  const [doctorName, setDoctorName] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');

  const fetchDonations = async () => {
    try {
      setLoading(true);
      const res = await api.get('/donations');
      setDonations(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setDonations([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchDonors = async () => {
    try {
      const res = await api.get('/donors');
      const data = Array.isArray(res.data) ? res.data : [];
      const active = data.filter((d) => d && d.status === 'Active');
      setDonors(active);
      if (active.length > 0 && active[0]) {
        setDonorId(active[0].id);
      }
    } catch (err) {
      console.error(err);
      setDonors([]);
    }
  };

  useEffect(() => {
    fetchDonations();
    fetchDonors();
  }, []);

  const filtered = Array.isArray(donations) ? donations.filter((don) => {
    if (!don) return false;
    return !search || 
      don.donor?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      don.doctorName?.toLowerCase().includes(search.toLowerCase());
  }) : [];

  const handleAddDonation = async (e) => {
    e.preventDefault();
    if (!donorId || !donationDate || !units || !doctorName) {
      setError('Please fill in all required fields.');
      return;
    }
    try {
      const selectedDonor = donors.find((d) => d && Number(d.id) === Number(donorId));
      
      if (!selectedDonor) {
        setError('Please select a valid donor.');
        return;
      }

      await api.post('/donations', {
        donor: selectedDonor,
        donationDate,
        units: parseFloat(units),
        doctorName,
        remarks,
      });
      setShowAddModal(false);
      setError('');
      setRemarks('');
      setDoctorName('');
      fetchDonations();
    } catch (err) {
      console.error(err);
      setError('Failed to record donation.');
    }
  };

  return (
    <div>
      <PageHeader
        title="Donation History"
        subtitle="Blood collection records — new donations auto-update inventory"
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Donations' }]}
        actions={
          <button type="button" onClick={() => setShowAddModal(true)} className="btn-primary" disabled={donors.length === 0}>
            <RiAddLine size={16} /> Record Donation
          </button>
        }
      />

      {donors.length === 0 && (
        <div className="alert alert-danger">Register at least one active donor before recording donations.</div>
      )}

      <div className="card">
        <div className="filters-bar">
          <div className="search-input-wrap">
            <RiSearchLine className="search-icon" size={16} />
            <input type="text" placeholder="Search by donor or doctor..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading donation history..." />
        ) : (
          <div className="nowa-table-container">
            <table className="nowa-table">
              <thead>
                <tr>
                  <th>Donation ID</th>
                  <th>Donor</th>
                  <th>Blood Group</th>
                  <th>Date</th>
                  <th>Volume</th>
                  <th>Doctor</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan="7" className="text-center">No donation records found.</td></tr>
                ) : (
                  filtered.map((don) => (
                    <tr key={don?.id}>
                      <td><strong>{don?.id ? String(don.id).substring(0, 8) + '...' : 'N/A'}</strong></td>
                      <td>
                        <div className="avatar-group-item">
                          <img src={don?.donor?.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'} className="avatar-small" alt="" />
                          <span>{don?.donor?.fullName || 'N/A'}</span>
                        </div>
                      </td>
                      <td><span className="badge info">{don?.donor?.bloodGroup?.groupName || 'N/A'}</span></td>
                      <td>{don?.donationDate}</td>
                      <td><strong>{don?.units !== undefined ? don.units.toFixed(2) : '0.00'} L</strong></td>
                      <td>{don?.doctorName}</td>
                      <td>{don?.remarks || '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Record Donation</h2>
              <button type="button" className="modal-close-btn" onClick={() => setShowAddModal(false)}>&times;</button>
            </div>
            {error && <div className="alert alert-danger">{error}</div>}
            <form onSubmit={handleAddDonation}>
              <div className="form-group">
                <label>Select Donor *</label>
                <select value={donorId} onChange={(e) => setDonorId(e.target.value)} required>
                  {donors.map((d) => (
                    <option key={d?.id} value={d?.id}>{d?.fullName} ({d?.bloodGroup?.groupName || '?'})</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Donation Date *</label>
                  <input type="date" value={donationDate} onChange={(e) => setDonationDate(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Volume (Liters) *</label>
                  <input type="number" step="0.01" value={units} onChange={(e) => setUnits(e.target.value)} required />
                </div>
              </div>
              <div className="form-group">
                <label>Supervising Doctor *</label>
                <input type="text" value={doctorName} onChange={(e) => setDoctorName(e.target.value)} placeholder="Dr. Smith" required />
              </div>
              <div className="form-group">
                <label>Remarks</label>
                <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} rows="3" />
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Record Donation</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Donations;