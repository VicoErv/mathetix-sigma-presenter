import React, { useState, useEffect } from 'react';
import axios from 'axios';
import UploadZone from './components/UploadZone';
import LatexDisplay from './components/LatexDisplay';
import Sidebar from './components/Sidebar';
import Modal from './components/Modal';
import './index.css';

function App() {
  const [latex, setLatex] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // History State
  const [history, setHistory] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);

  const fetchHistory = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:5000/api/history');
      setHistory(res.data);
    } catch (err) {
      console.error("Failed to fetch history", err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await axios.delete(`http://127.0.0.1:5000/api/history/${id}`);
        fetchHistory();
        if (selectedItem && selectedItem.id === id) {
          setSelectedItem(null);
        }
      } catch (err) {
        console.error("Failed to delete", err);
      }
    }
  };

  const handleFileSelect = async (file) => {
    setLoading(true);
    setError('');
    setLatex('');

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await axios.post('http://127.0.0.1:5000/api/convert', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data && response.data.latex) {
        setLatex(response.data.latex);
        // Refresh history to show new item
        fetchHistory();
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to process image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', width: '100%', minHeight: '100vh' }}>
      <Sidebar
        history={history}
        onSelect={setSelectedItem}
        onDelete={handleDelete}
      />

      <div style={{ flex: 1, padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h1 style={{
            fontSize: '3rem',
            fontWeight: 700,
            marginBottom: '0.5rem',
            background: 'linear-gradient(to right, #fff, #a1a1aa)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Mathetix
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
            The intelligent bridge between visual math and digital code.
          </p>
        </header>

        <main style={{ width: '100%', maxWidth: '800px' }}>
          <UploadZone onFileSelect={handleFileSelect} />

          {loading && (
            <div className="glass-panel" style={{ marginTop: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              <div className="loading-dots" style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                Processing
              </div>
            </div>
          )}

          {error && (
            <div style={{
              marginTop: '2rem',
              padding: '1rem',
              background: 'rgba(229, 62, 62, 0.2)',
              border: '1px solid rgba(229, 62, 62, 0.5)',
              borderRadius: '12px',
              color: '#fc8181',
              textAlign: 'center'
            }}>
              {error}
            </div>
          )}

          <LatexDisplay latex={latex} />
        </main>
      </div>

      <Modal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
      />
    </div>
  );
}

export default App;
