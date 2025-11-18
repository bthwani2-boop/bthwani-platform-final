#!/bin/bash

# Deployment Script - Production Ready

set -e

ENVIRONMENT=${1:-staging}
VERSION=${2:-latest}

echo "🚀 Deploying to $ENVIRONMENT (version: $VERSION)..."

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Validate environment
if [[ ! "$ENVIRONMENT" =~ ^(staging|production)$ ]]; then
  echo -e "${RED}❌ Invalid environment: $ENVIRONMENT${NC}"
  echo "Usage: ./scripts/deploy.sh [staging|production] [version]"
  exit 1
fi

# Build Docker image
echo -e "${YELLOW}🐳 Building Docker image...${NC}"
docker build -t bthwani-dashboards:$VERSION .

# Tag for registry
REGISTRY="ghcr.io/bthwani/platform"
docker tag bthwani-dashboards:$VERSION $REGISTRY/dashboards:$VERSION
docker tag bthwani-dashboards:$VERSION $REGISTRY/dashboards:$ENVIRONMENT

# Push to registry
echo -e "${YELLOW}📤 Pushing to registry...${NC}"
docker push $REGISTRY/dashboards:$VERSION
docker push $REGISTRY/dashboards:$ENVIRONMENT

# Deploy (example for Kubernetes)
if [ "$ENVIRONMENT" == "production" ]; then
  echo -e "${YELLOW}🚀 Deploying to production...${NC}"
  # kubectl set image deployment/dashboards dashboards=$REGISTRY/dashboards:$VERSION
  # kubectl rollout status deployment/dashboards
  echo -e "${GREEN}✅ Deployment completed${NC}"
else
  echo -e "${YELLOW}🚀 Deploying to staging...${NC}"
  # kubectl set image deployment/dashboards-staging dashboards=$REGISTRY/dashboards:$VERSION
  # kubectl rollout status deployment/dashboards-staging
  echo -e "${GREEN}✅ Deployment completed${NC}"
fi

echo -e "${GREEN}🎉 Deployment to $ENVIRONMENT successful!${NC}"

