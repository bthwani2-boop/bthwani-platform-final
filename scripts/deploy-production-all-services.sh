#!/bin/bash

# Production Deployment Script - All Services
# Date: 2025-11-18
# Services: DSH, ESF, AMN, KWD, WLT, ARB, SND, KNZ, MRF

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-bthwani_prod}"
DB_USER="${DB_USER:-postgres}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
DOCKER_REGISTRY="${DOCKER_REGISTRY:-}"
IMAGE_TAG="${IMAGE_TAG:-latest}"

# Service ports
declare -A SERVICE_PORTS=(
  ["dsh"]="3001"
  ["esf"]="3002"
  ["amn"]="3003"
  ["kwd"]="3004"
  ["wlt"]="3005"
  ["arb"]="3006"
  ["snd"]="3007"
  ["knz"]="3008"
  ["mrf"]="3009"
)

# Service Dockerfiles
declare -A SERVICE_DOCKERFILES=(
  ["dsh"]="docker/DshService.Dockerfile"
  ["esf"]="docker/EsfService.Dockerfile"
  ["amn"]="docker/AmnService.Dockerfile"
  ["kwd"]="docker/KwdService.Dockerfile"
  ["wlt"]="docker/WltService.Dockerfile"
  ["arb"]="docker/ArbService.Dockerfile"
  ["snd"]="docker/SndService.Dockerfile"
  ["knz"]="docker/KnzService.Dockerfile"
  ["mrf"]="docker/MrfService.Dockerfile"
)

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Production Deployment Script${NC}"
echo -e "${GREEN}All Services (9 Services)${NC}"
echo -e "${GREEN}========================================${NC}\n"

# Function to check command exists
check_command() {
  if ! command -v $1 &> /dev/null; then
    echo -e "${RED}✗ $1 not found! Please install $1.${NC}"
    exit 1
  fi
}

# Function to verify database connection
verify_database() {
  echo -e "${YELLOW}Verifying database connection...${NC}"
  if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "SELECT version();" > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Database connection verified${NC}\n"
    return 0
  else
    echo -e "${RED}✗ Database connection failed!${NC}"
    echo -e "${YELLOW}Please check:${NC}"
    echo -e "  - DB_HOST: $DB_HOST"
    echo -e "  - DB_PORT: $DB_PORT"
    echo -e "  - DB_USER: $DB_USER"
    echo -e "  - DB_NAME: $DB_NAME"
    exit 1
  fi
}

# Function to create backup
create_backup() {
  echo -e "${YELLOW}Step 1: Creating database backup...${NC}"
  mkdir -p "$BACKUP_DIR"
  BACKUP_FILE="$BACKUP_DIR/backup_before_production_$(date +%Y%m%d_%H%M%S).sql"
  
  if pg_dump -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" > "$BACKUP_FILE" 2>/dev/null; then
    echo -e "${GREEN}✓ Backup created: $BACKUP_FILE${NC}\n"
    echo "$BACKUP_FILE"
  else
    echo -e "${RED}✗ Backup failed!${NC}"
    exit 1
  fi
}

# Function to run migrations
run_migrations() {
  echo -e "${YELLOW}Step 2: Running database migrations...${NC}"
  if npm run migration:up > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Migrations completed successfully${NC}\n"
  else
    echo -e "${RED}✗ Migrations failed!${NC}"
    echo -e "${YELLOW}You can rollback using the backup${NC}"
    exit 1
  fi
}

# Function to build Docker image
build_image() {
  local service=$1
  local dockerfile=$2
  local image_name="bthwani-${service}:${IMAGE_TAG}"
  
  echo -e "${BLUE}Building ${service} service...${NC}"
  if docker build -f "$dockerfile" -t "$image_name" . > /dev/null 2>&1; then
    echo -e "${GREEN}✓ ${service} image built successfully${NC}"
    
    # Push to registry if configured
    if [ -n "$DOCKER_REGISTRY" ]; then
      docker tag "$image_name" "${DOCKER_REGISTRY}/${image_name}"
      docker push "${DOCKER_REGISTRY}/${image_name}" > /dev/null 2>&1
      echo -e "${GREEN}✓ ${service} image pushed to registry${NC}"
    fi
    
    return 0
  else
    echo -e "${RED}✗ ${service} image build failed!${NC}"
    return 1
  fi
}

# Function to deploy service
deploy_service() {
  local service=$1
  local port=$2
  local image_name="bthwani-${service}:${IMAGE_TAG}"
  local container_name="bthwani-${service}"
  
  echo -e "${BLUE}Deploying ${service} service on port ${port}...${NC}"
  
  # Stop existing container if running
  if docker ps -a | grep -q "$container_name"; then
    docker stop "$container_name" > /dev/null 2>&1 || true
    docker rm "$container_name" > /dev/null 2>&1 || true
  fi
  
  # Run new container
  if docker run -d \
    --name "$container_name" \
    -p "${port}:3000" \
    -e NODE_ENV=production \
    -e SERVICE_NAME="${service}" \
    -e DB_URL="${DB_URL:-postgresql://${DB_USER}@${DB_HOST}:${DB_PORT}/${DB_NAME}}" \
    --restart unless-stopped \
    "$image_name" > /dev/null 2>&1; then
    echo -e "${GREEN}✓ ${service} service deployed on port ${port}${NC}"
    return 0
  else
    echo -e "${RED}✗ ${service} service deployment failed!${NC}"
    return 1
  fi
}

# Function to check health
check_health() {
  local service=$1
  local port=$2
  local max_attempts=30
  local attempt=0
  
  echo -e "${YELLOW}Checking ${service} health...${NC}"
  
  while [ $attempt -lt $max_attempts ]; do
    if curl -s -f "http://localhost:${port}/api/${service}/health/live" > /dev/null 2>&1; then
      echo -e "${GREEN}✓ ${service} health check passed${NC}"
      return 0
    fi
    attempt=$((attempt + 1))
    sleep 2
  done
  
  echo -e "${RED}✗ ${service} health check failed after ${max_attempts} attempts${NC}"
  return 1
}

# Main deployment flow
main() {
  # Pre-flight checks
  echo -e "${YELLOW}Pre-flight checks...${NC}"
  check_command "docker"
  check_command "psql"
  check_command "npm"
  check_command "curl"
  echo -e "${GREEN}✓ All commands available${NC}\n"
  
  # Verify database
  verify_database
  
  # Create backup
  BACKUP_FILE=$(create_backup)
  
  # Run migrations
  run_migrations
  
  # Build and deploy services
  echo -e "${YELLOW}Step 3: Building Docker images...${NC}\n"
  FAILED_SERVICES=()
  
  for service in "${!SERVICE_DOCKERFILES[@]}"; do
    dockerfile="${SERVICE_DOCKERFILES[$service]}"
    if ! build_image "$service" "$dockerfile"; then
      FAILED_SERVICES+=("$service")
    fi
  done
  
  if [ ${#FAILED_SERVICES[@]} -gt 0 ]; then
    echo -e "${RED}✗ Failed to build: ${FAILED_SERVICES[*]}${NC}"
    exit 1
  fi
  
  echo -e "\n${YELLOW}Step 4: Deploying services...${NC}\n"
  FAILED_DEPLOYMENTS=()
  
  for service in "${!SERVICE_PORTS[@]}"; do
    port="${SERVICE_PORTS[$service]}"
    if ! deploy_service "$service" "$port"; then
      FAILED_DEPLOYMENTS+=("$service")
    fi
  done
  
  if [ ${#FAILED_DEPLOYMENTS[@]} -gt 0 ]; then
    echo -e "${RED}✗ Failed to deploy: ${FAILED_DEPLOYMENTS[*]}${NC}"
    exit 1
  fi
  
  # Health checks
  echo -e "\n${YELLOW}Step 5: Health checks...${NC}\n"
  FAILED_HEALTH=()
  
  for service in "${!SERVICE_PORTS[@]}"; do
    port="${SERVICE_PORTS[$service]}"
    if ! check_health "$service" "$port"; then
      FAILED_HEALTH+=("$service")
    fi
  done
  
  if [ ${#FAILED_HEALTH[@]} -gt 0 ]; then
    echo -e "${RED}✗ Health check failed for: ${FAILED_HEALTH[*]}${NC}"
    echo -e "${YELLOW}Please check logs: docker logs bthwani-<service>${NC}"
    exit 1
  fi
  
  # Success
  echo -e "\n${GREEN}========================================${NC}"
  echo -e "${GREEN}Deployment completed successfully!${NC}"
  echo -e "${GREEN}========================================${NC}\n"
  
  echo -e "${YELLOW}Deployed Services:${NC}"
  for service in "${!SERVICE_PORTS[@]}"; do
    port="${SERVICE_PORTS[$service]}"
    echo -e "  ${GREEN}✓${NC} ${service} - http://localhost:${port}"
  done
  
  echo -e "\n${YELLOW}Next steps:${NC}"
  echo -e "1. Monitor logs: docker logs -f bthwani-<service>"
  echo -e "2. Test API endpoints"
  echo -e "3. Monitor scheduled jobs"
  echo -e "4. Check metrics and performance"
  echo -e "\n${YELLOW}Backup location: $BACKUP_FILE${NC}\n"
}

# Run main function
main

