-- Criar as tabelas de URLs
-- Criar tabela de URLs
CREATE TABLE IF NOT EXISTS urls (
    id SERIAL PRIMARY KEY,
    original_url TEXT NOT NULL,
    short_code VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    clicks INTEGER DEFAULT 0
);

-- Criar índice para busca rápida
CREATE INDEX idx_short_code ON urls (short_code);

-- Inserir alguns dados de exemplo
INSERT INTO
    urls (
        original_url,
        short_code,
        clicks
    )
VALUES (
        'https://www.google.com',
        'google',
        0
    ),
    (
        'https://www.github.com',
        'github',
        0
    ) ON CONFLICT (short_code) DO NOTHING;