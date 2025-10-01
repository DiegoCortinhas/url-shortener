# 🔗 Encurtador de URL

Sistema completo de encurtamento de URLs com **Fastify**, **React** e **PostgreSQL** em Docker.

## 🚀 Tecnologias

- **Backend**: Fastify + TypeScript
- **Frontend**: React + TypeScript
- **Banco de Dados**: PostgreSQL (Docker)
- **Containerização**: Docker + Docker Compose

## 📁 Estrutura do Projeto

```
url-shortener/
├── docker-compose.yml          # Orquestração dos containers
├── init.sql                    # Script de inicialização do banco
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       └── index.ts           # Servidor Fastify
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── tsconfig.json
    ├── public/
    │   └── index.html
    └── src/
        ├── index.tsx
        ├── index.css
        ├── App.tsx
        └── App.css
```

## 🛠️ Setup Rápido

### 1. Criar estrutura de pastas

```bash
mkdir url-shortener
cd url-shortener

# Criar subpastas
mkdir -p backend/src frontend/src frontend/public
```

### 2. Criar arquivos

Copie os arquivos dos artefatos para suas respectivas pastas:

- `docker-compose.yml` → raiz do projeto
- `init.sql` → raiz do projeto
- Arquivos do backend → pasta `backend/`
- Arquivos do frontend → pasta `frontend/`

### 3. Iniciar aplicação

```bash
# Iniciar todos os containers
docker-compose up --build

# Ou em background
docker-compose up -d --build
```

### 4. Acessar aplicação

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

## 📦 Estrutura dos Containers

### PostgreSQL
- **Porta**: 5432
- **Database**: urlshortener
- **User**: postgres
- **Password**: postgres123

### Backend (Fastify)
- **Porta**: 3001
- **Hot Reload**: Habilitado
- **TypeScript**: Sim

### Frontend (React)
- **Porta**: 3000
- **Hot Reload**: Habilitado
- **TypeScript**: Sim

## 🔧 Comandos Úteis

### Docker Compose

```bash
# Iniciar
docker-compose up

# Iniciar em background
docker-compose up -d

# Parar
docker-compose down

# Ver logs
docker-compose logs -f

# Ver logs de um serviço específico
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres

# Reconstruir containers
docker-compose up --build

# Parar e remover volumes (apaga dados do banco)
docker-compose down -v
```

### Acessar containers

```bash
# Shell no backend
docker-compose exec backend sh

# Shell no frontend
docker-compose exec frontend sh

# Shell no PostgreSQL
docker-compose exec postgres psql -U postgres -d urlshortener
```

### Comandos SQL úteis

```sql
-- Ver todas as URLs
SELECT * FROM urls;

-- Contar URLs
SELECT COUNT(*) FROM urls;

-- URLs mais clicadas
SELECT * FROM urls ORDER BY clicks DESC LIMIT 10;

-- Deletar todas as URLs
DELETE FROM urls;
```

## 🎯 Funcionalidades

### Frontend
- ✅ Formulário para criar URL encurtada
- ✅ Campo mostra URL gerada automaticamente
- ✅ Lista todas as URLs criadas
- ✅ Contador de cliques
- ✅ Copiar URL com um clique
- ✅ Deletar URLs
- ✅ Design responsivo
- ✅ Notificações de sucesso/erro

### Backend (API)
- ✅ `POST /api/urls` - Criar URL encurtada
- ✅ `GET /api/urls` - Listar todas as URLs
- ✅ `GET /api/urls/:shortCode` - Buscar URL específica
- ✅ `DELETE /api/urls/:shortCode` - Deletar URL
- ✅ `GET /:shortCode` - Redirecionar para URL original
- ✅ `GET /health` - Health check

### Validações
- ✅ URL deve ser válida
- ✅ Código deve ter 3-50 caracteres
- ✅ Código aceita apenas: letras, números, hífens e underscores
- ✅ Código não pode estar duplicado
- ✅ Todas as requisições são validadas

## 📝 Exemplos de Uso

### Criar URL via cURL

```bash
curl -X POST http://localhost:3001/api/urls \
  -H "Content-Type: application/json" \
  -d '{
    "originalUrl": "https://www.google.com",
    "shortCode": "google"
  }'
```

### Listar URLs

```bash
curl http://localhost:3001/api/urls
```

### Acessar URL encurtada

```bash
curl -L http://localhost:3001/google
# Será redirecionado para https://www.google.com
```

## 🔒 Segurança

- ✅ Validação de entrada no backend
- ✅ Prevenção de SQL injection (queries parametrizadas)
- ✅ CORS configurado
- ✅ Validação de tipos com TypeScript
- ✅ Códigos únicos no banco de dados

## 🐛 Troubleshooting

### Erro ao conectar com banco de dados

```bash
# Verificar se PostgreSQL está rodando
docker-compose ps postgres

# Ver logs do PostgreSQL
docker-compose logs postgres

# Reiniciar serviço
docker-compose restart postgres
```

### Porta já em uso

```bash
# Verificar portas ocupadas
lsof -i :3000
lsof -i :3001
lsof -i :5432

# Mudar portas no docker-compose.yml
```

### Erro de permissão

```bash
# Dar permissões
sudo chmod -R 755 backend frontend

# Reconstruir
docker-compose down
docker-compose up --build
```

### Frontend não conecta no backend

```bash
# Verificar variável de ambiente
echo $REACT_APP_API_URL

# Deve ser: http://localhost:3001
```

## 🔄 Desenvolvimento

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm start
```

## 📊 Banco de Dados

### Schema

```sql
CREATE TABLE urls (
    id SERIAL PRIMARY KEY,
    original_url TEXT NOT NULL,
    short_code VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    clicks INTEGER DEFAULT 0
);
```

## 🚀 Deploy

### Produção

Para deploy em produção, considere:

1. Alterar senha do PostgreSQL
2. Configurar variáveis de ambiente
3. Usar HTTPS
4. Adicionar rate limiting
5. Implementar autenticação
6. Backup do banco de dados

## 📄 Licença

MIT

---

## 🎉 Pronto para usar!

```bash
docker-compose up -d
open http://localhost:3000
```

Seu encurtador de URL está funcionando! 🚀