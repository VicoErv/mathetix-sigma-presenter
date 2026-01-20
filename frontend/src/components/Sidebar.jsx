import React from 'react';

const Sidebar = ({ history, onSelect, onDelete }) => {
    return (
        <div style={{
            width: '300px',
            borderRight: '1px solid var(--border-color)',
            background: 'rgba(0,0,0,0.2)',
            height: '100vh',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            flexShrink: 0
        }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
                <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600 }}>History</h2>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Recent conversions
                </p>
            </div>

            <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                {history.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        No history yet
                    </div>
                ) : (
                    history.map((item) => (
                        <div
                            key={item.id}
                            className="glass-panel"
                            style={{ padding: '0.8rem', cursor: 'pointer', borderRadius: '12px', position: 'relative', border: '1px solid rgba(255,255,255,0.05)' }}
                            onClick={() => onSelect(item)}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                    {new Date(item.created_at).toLocaleDateString()}
                                </span>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete(item.id);
                                    }}
                                    style={{
                                        background: 'transparent',
                                        border: 'none',
                                        color: '#fc8181',
                                        cursor: 'pointer',
                                        fontSize: '0.8rem',
                                        padding: '0 4px'
                                    }}
                                    title="Delete"
                                >
                                    ✕
                                </button>
                            </div>
                            <div style={{
                                height: '60px',
                                background: '#000',
                                borderRadius: '6px',
                                marginBottom: '0.5rem',
                                overflow: 'hidden',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <img
                                    src={`http://127.0.0.1:5000${item.image_url}`}
                                    alt="Thumbnail"
                                    style={{ maxWidth: '100%', maxHeight: '100%', opacity: 0.8 }}
                                />
                            </div>
                            <div style={{
                                fontSize: '0.8rem',
                                fontFamily: 'monospace',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                color: 'var(--text-secondary)'
                            }}>
                                {item.latex}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Sidebar;
