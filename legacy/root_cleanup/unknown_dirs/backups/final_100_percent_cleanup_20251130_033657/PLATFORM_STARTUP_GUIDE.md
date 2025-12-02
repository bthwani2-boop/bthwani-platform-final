# 🚀 BThwani Platform Startup Guide

## Overview

BThwani Platform is a comprehensive microservices-based system with 11 backend services, each implementing specific business domains. All services are built with NestJS and follow strict API contracts defined in OpenAPI specifications.

## 🏗️ Architecture

### Services Overview

| Service | Port | Domain | Status |
|---------|------|--------|--------|
| **srv-dsh** | 3001 | Delivery & Shopping | ✅ Production Ready |
| **srv-wlt** | 3002 | Wallet & Ledger | ✅ Production Ready |
| **srv-knz** | 3003 | Marketplace | ✅ Ready for Launch |
| **srv-amn** | 3004 | Safe Taxi | ✅ Ready for Launch |
| **srv-arb** | 3005 | Escrow & Bookings | ✅ Ready for Launch |
| **srv-snd** | 3006 | On-demand Services | ✅ Ready for Launch |
| **srv-esf** | 3007 | Blood Donation | ⚠️ Minor Issues |
| **srv-mrf** | 3008 | Lost & Found | ✅ Ready for Launch |
| **srv-kwd** | 3009 | Jobs Platform | ✅ Ready for Launch |
| **srv-fin** | 3010 | Financial Engine | ✅ Ready for Launch |
| **srv-hr** | 3011 | Human Resources | ✅ Ready for Launch |

## 📋 Prerequisites

### System Requirements
- **Node.js**: v18.0.0 or higher
- **npm**: v8.0.0 or higher
- **PostgreSQL**: v14.0 or higher
- **Redis**: v6.0 or higher (optional, for caching)
- **Docker**: v20.0 or higher (for observability)

### Environment Setup
```bash
# Clone the repository
git clone https://github.com/bthwani1/bthwani-platform.git
cd bthwani-platform

# Copy environment configuration
cp .env.example .env

# Edit .env with your configuration
nano .env  # or your preferred editor
```

## 🗄️ Database Setup

### Option 1: Local PostgreSQL
```bash
# Install PostgreSQL (Ubuntu/Debian)
sudo apt update
sudo apt install postgresql postgresql-contrib

# Create databases for each service
sudo -u postgres psql
```

```sql
-- Create databases
CREATE DATABASE bthwani_dsh;
CREATE DATABASE bthwani_wlt;
CREATE DATABASE bthwani_knz;
CREATE DATABASE bthwani_amn;
CREATE DATABASE bthwani_arb;
CREATE DATABASE bthwani_snd;
CREATE DATABASE bthwani_esf;
CREATE DATABASE bthwani_mrf;
CREATE DATABASE bthwani_kwd;
CREATE DATABASE bthwani_fin;
CREATE DATABASE bthwani_hr;

-- Create user (optional)
CREATE USER bthwani_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE bthwani_dsh TO bthwani_user;
-- Repeat for all databases...
```

### Option 2: Docker PostgreSQL
```bash
# Run PostgreSQL in Docker
docker run --name bthwani-postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_USER=postgres \
  -p 5432:5432 \
  -d postgres:14

# Create databases
docker exec -it bthwani-postgres psql -U postgres
# Then run the SQL commands above
```

## 🔧 Installation & Setup

### 1. Install Dependencies
```bash
# Install root dependencies
npm install

# Install dependencies for all services
npm run install:all
```

### 2. Setup Observability (Optional but Recommended)
```bash
# Setup observability stack
npm run observability:setup

# Start observability services
npm run observability:start
```

### 3. Database Migration
```bash
# Run migrations for all services
npm run migrate:all
```

## 🚀 Running the Platform

### Quick Start (All Services)
```bash
# Start all services at once
npm run start:all

# Check health of all services
npm run health:all
```

### Individual Service Start
```bash
# Start specific service
npm run start:service dsh  # Starts SRV-DSH on port 3001
npm run start:service wlt  # Starts SRV-WLT on port 3002
# ... etc

# Start in background (recommended for production-like setup)
npm run start:service dsh &
npm run start:service wlt &
```

### Stop Services
```bash
# Stop all services
npm run stop:all

# Stop observability
npm run observability:stop
```

## 🔍 Service Endpoints

### API Documentation
Each service provides Swagger documentation:
- **DSH**: http://localhost:3001/api/docs
- **WLT**: http://localhost:3002/api/docs
- **KNZ**: http://localhost:3003/api/docs
- **AMN**: http://localhost:3004/api/docs
- **ARB**: http://localhost:3005/api/docs
- **SND**: http://localhost:3006/api/docs
- **ESF**: http://localhost:3007/api/docs
- **MRF**: http://localhost:3008/api/docs
- **KWD**: http://localhost:3009/api/docs
- **FIN**: http://localhost:3010/api/docs
- **HR**: http://localhost:3011/api/docs

### Health Checks
```bash
# Individual health checks
curl http://localhost:3001/health
curl http://localhost:3002/health
# ... etc

# All services health check
npm run health:all
```

## 📊 Monitoring & Observability

### Grafana Dashboards
- **URL**: http://localhost:3000
- **Username**: admin
- **Password**: admin

### Prometheus Metrics
- **URL**: http://localhost:9090
- **Metrics Endpoint**: `/metrics` on each service

### Jaeger Tracing
- **URL**: http://localhost:16686

### Logs
```bash
# View all service logs
npm run logs:all

# Individual service logs
tail -f logs/srv-dsh.log
tail -f logs/srv-wlt.log
```

## 🧪 Testing

### Run All Tests
```bash
npm run test:all
```

### Run Service-Specific Tests
```bash
cd services/srv-dsh && npm test
cd services/srv-wlt && npm test
```

### Integration Tests
```bash
npm run test:integration
```

### End-to-End Tests
```bash
npm run test:e2e
```

## 🔒 Security & Configuration

### Environment Variables
```bash
# Required for all services
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=password
JWT_SECRET=your-super-secret-jwt-key

# Service-specific
VAR_ESF_MAX_RADIUS_KM=50
VAR_WLT_COD_COVERAGE_RATIO=0.85
VAR_KNZ_FEE_PCT=0.025
```

### API Keys & Secrets
- Store sensitive configuration in environment variables
- Never commit secrets to version control
- Use different secrets for each environment (dev/staging/prod)

## 🐛 Troubleshooting

### Common Issues

#### Service Won't Start
```bash
# Check if port is already in use
netstat -tulpn | grep :3001

# Check service logs
tail -f logs/srv-dsh.log

# Check database connection
psql -h localhost -U postgres -d bthwani_dsh
```

#### Database Connection Issues
```bash
# Test database connectivity
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME

# Check database status
docker ps | grep postgres
```

#### Dependency Issues
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# For specific service
cd services/srv-dsh
rm -rf node_modules package-lock.json
npm install
```

## 📈 Performance & Scaling

### Production Deployment
```bash
# Use PM2 for production
npm install -g pm2
pm2 start ecosystem.config.js

# Or use Docker Compose
docker-compose -f docker/production.yml up -d
```

### Load Balancing
- Use nginx or traefik for load balancing
- Configure sticky sessions for stateful services
- Implement rate limiting at load balancer level

## 🤝 Contributing

### Development Workflow
1. Create feature branch from `main`
2. Implement changes following Z6 standards
3. Run tests: `npm run test:all`
4. Check parity: `npm run check:parity`
5. Create pull request with detailed description

### Code Standards
- Follow NestJS best practices
- Maintain OpenAPI contract compliance
- Implement comprehensive error handling
- Add unit and integration tests

## 📞 Support

### Documentation
- **API Contracts**: `oas/Master_OpenAPI.yaml`
- **Architecture**: `docs/ARCHITECTURE.md`
- **Deployment**: `docs/DEPLOYMENT.md`

### Getting Help
- Check service-specific README files
- Review logs in `logs/` directory
- Use health check endpoints for diagnostics
- Check parity reports in `reports/`

---

## 🎯 Quick Reference

```bash
# Start everything
npm run start:all

# Check health
npm run health:all

# Stop everything
npm run stop:all

# Run tests
npm run test:all

# View logs
npm run logs:all
```

**Happy coding with BThwani Platform! 🚀**
