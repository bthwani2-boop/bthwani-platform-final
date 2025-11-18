#!/bin/bash

# Build Script - Production Ready

set -e

echo "🚀 Starting build process..."

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check Node version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
  echo -e "${RED}❌ Node.js 18+ required. Current: $(node -v)${NC}"
  exit 1
fi
echo -e "${GREEN}✅ Node.js version: $(node -v)${NC}"

# Install dependencies
echo -e "${YELLOW}📦 Installing dependencies...${NC}"
npm ci

# Type check
echo -e "${YELLOW}🔍 Running type check...${NC}"
npm run type-check || {
  echo -e "${RED}❌ Type check failed${NC}"
  exit 1
}
echo -e "${GREEN}✅ Type check passed${NC}"

# Lint
echo -e "${YELLOW}🔍 Running linter...${NC}"
npm run lint || {
  echo -e "${RED}❌ Lint failed${NC}"
  exit 1
}
echo -e "${GREEN}✅ Lint passed${NC}"

# Tests
echo -e "${YELLOW}🧪 Running tests...${NC}"
npm test -- --coverage || {
  echo -e "${RED}❌ Tests failed${NC}"
  exit 1
}
echo -e "${GREEN}✅ Tests passed${NC}"

# Build
echo -e "${YELLOW}🏗️  Building application...${NC}"
npm run build || {
  echo -e "${RED}❌ Build failed${NC}"
  exit 1
}
echo -e "${GREEN}✅ Build successful${NC}"

# Verify build
if [ -d ".next" ]; then
  echo -e "${GREEN}✅ Build artifacts created${NC}"
else
  echo -e "${RED}❌ Build artifacts not found${NC}"
  exit 1
fi

echo -e "${GREEN}🎉 Build completed successfully!${NC}"

