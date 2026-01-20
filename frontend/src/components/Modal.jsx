import React from 'react';
import LatexDisplay from './LatexDisplay';
import Latex from 'react-latex-next';
import 'katex/dist/katex.min.css';

const Modal = ({ item, onClose }) => {
    if (!item) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '2rem'
        }} onClick={onClose}>
            <div
                className="glass-panel"
                style={{
                    width: '100%',
                    maxWidth: '800px',
                    maxHeight: '90vh',
                    display: 'flex',
                    flexDirection: 'column',
                    overflowY: 'auto',
                    background: '#0f0f13', // Solid background for readability
                    boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
                }}
                onClick={(e) => e.stopPropagation()}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                    <h2 style={{ margin: 0 }}>Result Details</h2>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'transparent',
                            border: '1px solid var(--border-color)',
                            color: 'white',
                            borderRadius: '50%',
                            width: '32px',
                            height: '32px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        ✕
                    </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div>
                        <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Original Image</h3>
                        <div style={{
                            background: 'black',
                            borderRadius: '12px',
                            padding: '1rem',
                            textAlign: 'center',
                            border: '1px solid var(--border-color)'
                        }}>
                            <img
                                src={`http://127.0.0.1:5000${item.image_url}`}
                                alt="Original"
                                style={{ maxWidth: '100%', maxHeight: '300px' }}
                            />
                        </div>
                    </div>

                    <div>
                        <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Transcription</h3>
                        <LatexDisplay latex={item.latex} />
                    </div>

                    {item.description && (
                        <div>
                            <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>AI Explanation</h3>
                            <div className="glass-panel" style={{ padding: '1.5rem', fontSize: '1rem', lineHeight: '1.6', borderRadius: '12px', color: 'var(--text-secondary)' }}>
                                <Latex>{item.description}</Latex>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Modal;
