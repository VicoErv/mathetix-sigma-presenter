import React, { useEffect, useRef, useState } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

const LatexDisplay = ({ latex }) => {
    const containerRef = useRef(null);
    const [activeTab, setActiveTab] = useState('rendered'); // 'rendered' or 'raw'
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (latex && containerRef.current) {
            try {
                katex.render(latex, containerRef.current, {
                    throwOnError: false,
                    displayMode: true,
                    output: 'html' // Use HTML output for better accessibility/performance
                });
            } catch (error) {
                console.error("KaTeX rendering error:", error);
                containerRef.current.textContent = "Error rendering LaTeX";
            }
        }
    }, [latex, activeTab]);

    const handleCopy = () => {
        navigator.clipboard.writeText(latex);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!latex) return null;

    return (
        <div className="glass-panel" style={{ width: '100%', marginTop: '2rem', padding: '0', overflow: 'hidden' }}>
            <div style={{
                display: 'flex',
                borderBottom: '1px solid var(--border-color)',
                background: 'rgba(0,0,0,0.2)'
            }}>
                <button
                    onClick={() => setActiveTab('rendered')}
                    style={{
                        flex: 1,
                        padding: '1rem',
                        background: activeTab === 'rendered' ? 'rgba(255,255,255,0.05)' : 'transparent',
                        border: 'none',
                        color: activeTab === 'rendered' ? 'white' : 'var(--text-secondary)',
                        cursor: 'pointer',
                        fontWeight: 500,
                        borderBottom: activeTab === 'rendered' ? '2px solid #764ba2' : 'none'
                    }}
                >
                    Rendered Result
                </button>
                <button
                    onClick={() => setActiveTab('raw')}
                    style={{
                        flex: 1,
                        padding: '1rem',
                        background: activeTab === 'raw' ? 'rgba(255,255,255,0.05)' : 'transparent',
                        border: 'none',
                        color: activeTab === 'raw' ? 'white' : 'var(--text-secondary)',
                        cursor: 'pointer',
                        fontWeight: 500,
                        borderBottom: activeTab === 'raw' ? '2px solid #764ba2' : 'none'
                    }}
                >
                    Raw LaTeX
                </button>
            </div>

            <div style={{ padding: '2rem', minHeight: '150px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                {activeTab === 'rendered' ? (
                    <div ref={containerRef} style={{ fontSize: '1.5rem', overflowX: 'auto', maxWidth: '100%' }} />
                ) : (
                    <div style={{ width: '100%' }}>
                        <textarea
                            readOnly
                            value={latex}
                            style={{
                                width: '100%',
                                minHeight: '120px',
                                background: 'rgba(0,0,0,0.3)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '8px',
                                color: 'var(--text-primary)',
                                padding: '1rem',
                                fontFamily: 'monospace',
                                resize: 'vertical'
                            }}
                        />
                        <button
                            className="btn-primary"
                            onClick={handleCopy}
                            style={{
                                marginTop: '1rem',
                                width: '100%',
                                padding: '0.6rem',
                                background: copied ? '#48bb78' : undefined
                            }}
                        >
                            {copied ? 'Copied!' : 'Copy to Clipboard'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LatexDisplay;
