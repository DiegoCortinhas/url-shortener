import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

interface Url {
    id: number;
    original_url: string;
    short_code: string;
    created_at: string;
    clicks: number;
}

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function App() {
    const [originalUrl, setOriginalUrl] = useState('');
    const [shortCode, setShortCode] = useState('');
    const [generatedUrl, setGeneratedUrl] = useState('');
    const [urls, setUrls] = useState<Url[]>([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    useEffect(() => {
        fetchUrls();
    }, []);

    const fetchUrls = async () => {
        try {
            const response = await axios.get(`${API_URL}/api/urls`);
            if (response.data.success) {
                setUrls(response.data.data);
            }
        } catch (error) {
            console.error('Erro ao buscar URLs:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);
        setGeneratedUrl('');

        try {
            const response = await axios.post(`${API_URL}/api/urls`, {
                originalUrl,
                shortCode
            });

            if (response.data.success) {
                const generated = `${window.location.origin}/${response.data.data.short_code}`;
                setGeneratedUrl(generated);
                setMessage({ type: 'success', text: 'URL encurtada criada com sucesso!' });
                setOriginalUrl('');
                setShortCode('');
                fetchUrls();
            }
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || 'Erro ao criar URL encurtada';
            setMessage({ type: 'error', text: errorMessage });
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (shortCode: string) => {
        if (!window.confirm('Deseja realmente deletar esta URL?')) return;

        try {
            const response = await axios.delete(`${API_URL}/api/urls/${shortCode}`);
            if (response.data.success) {
                setMessage({ type: 'success', text: 'URL deletada com sucesso!' });
                fetchUrls();
            }
        } catch (error: any) {
            setMessage({ type: 'error', text: 'Erro ao deletar URL' });
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        setMessage({ type: 'success', text: 'URL copiada para área de transferência!' });
        setTimeout(() => setMessage(null), 3000);
    };

    return (
        <div className="app">
            <div className="container">
                <header>
                    <h1>🔗 Encurtador de URL</h1>
                    <p>Transforme URLs longas em links curtos e personalizados</p>
                </header>

                <div className="form-card">
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="originalUrl">URL Original</label>
                            <input
                                type="url"
                                id="originalUrl"
                                value={originalUrl}
                                onChange={(e) => setOriginalUrl(e.target.value)}
                                placeholder="https://exemplo.com/minha-url-muito-longa"
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="shortCode">Código Personalizado</label>
                            <input
                                type="text"
                                id="shortCode"
                                value={shortCode}
                                onChange={(e) => setShortCode(e.target.value.toLowerCase())}
                                placeholder="meu-codigo"
                                required
                                disabled={loading}
                                minLength={3}
                                maxLength={50}
                                pattern="[a-zA-Z0-9-_]+"
                            />
                            <small>Use apenas letras, números, hífens e underscores (mínimo 3 caracteres)</small>
                        </div>

                        <button type="submit" disabled={loading} className="submit-btn">
                            {loading ? 'Criando...' : '✨ Encurtar URL'}
                        </button>
                    </form>

                    {message && (
                        <div className={`message ${message.type}`}>
                            {message.text}
                        </div>
                    )}

                    {generatedUrl && (
                        <div className="generated-url">
                            <h3>URL Gerada:</h3>
                            <div className="url-display">
                                <input type="text" value={generatedUrl} readOnly />
                                <button onClick={() => copyToClipboard(generatedUrl)} className="copy-btn">
                                    📋 Copiar
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="urls-list">
                    <h2>URLs Criadas</h2>
                    {urls.length === 0 ? (
                        <p className="empty-state">Nenhuma URL encurtada ainda.</p>
                    ) : (
                        <div className="urls-grid">
                            {urls.map((url) => (
                                <div key={url.id} className="url-card">
                                    <div className="url-info">
                                        <div className="url-original">
                                            <strong>Original:</strong>
                                            <a href={url.original_url} target="_blank" rel="noopener noreferrer">
                                                {url.original_url}
                                            </a>
                                        </div>
                                        <div className="url-short">
                                            <strong>Encurtada:</strong>
                                            <a href={`${window.location.origin}/${url.short_code}`} target="_blank" rel="noopener noreferrer">
                                                {window.location.origin}/{url.short_code}
                                            </a>
                                            <button
                                                onClick={() => copyToClipboard(`${window.location.origin}/${url.short_code}`)}
                                                className="icon-btn"
                                            >
                                                📋
                                            </button>
                                        </div>
                                        <div className="url-stats">
                                            <span>👆 {url.clicks} cliques</span>
                                            <span>📅 {new Date(url.created_at).toLocaleDateString('pt-BR')}</span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(url.short_code)}
                                        className="delete-btn"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default App;