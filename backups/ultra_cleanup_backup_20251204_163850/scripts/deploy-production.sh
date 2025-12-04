#!/bin/bash

# Production Deployment Script for ARB & SND Services
# Date: 2025-01-15

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-bthwani}"
DB_USER="${DB_USER:-postgres}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Production Deployment Script${NC}"
echo -e "${GREEN}ARB & SND Services${NC}"
echo -e "${GREEN}========================================${NC}\n"

# Step 1: Backup
echo -e "${YELLOW}Step 1: Creating database backup...${NC}"
mkdir -p "$BACKUP_DIR"
BACKUP_FILE="$BACKUP_DIR/backup_before_production_$(date +%Y%m%d_%H%M%S).sql"
pg_dump -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" > "$BACKUP_FILE"
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Backup created: $BACKUP_FILE${NC}\n"
else
    echo -e "${RED}✗ Backup failed!${NC}"
    exit 1
fi

# Step 2: Verify database connection
echo -e "${YELLOW}Step 2: Verifying database connection...${NC}"
psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "SELECT version();" > /dev/null
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Database connection verified${NC}\n"
else
    echo -e "${RED}✗ Database connection failed!${NC}"
    exit 1
fi

# Step 3: Run migrations
echo -e "${YELLOW}Step 3: Running migrations...${NC}"
npm run migration:up
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Migrations completed successfully${NC}\n"
else
    echo -e "${RED}✗ Migrations failed!${NC}"
    echo -e "${YELLOW}You can rollback using the backup: $BACKUP_FILE${NC}"
    exit 1
fi

# Step 4: Verify tables
echo -e "${YELLOW}Step 4: Verifying tables...${NC}"

# Check SND providers table
psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "SELECT COUNT(*) FROM snd_providers;" > /dev/null
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ snd_providers table exists${NC}"
else
    echo -e "${RED}✗ snd_providers table not found!${NC}"
    exit 1
fi

# Check ARB amendments table
psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "SELECT COUNT(*) FROM booking_amendments;" > /dev/null
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ booking_amendments table exists${NC}"
else
    echo -e "${YELLOW}⚠ booking_amendments table not found (may already exist)${NC}"
fi

echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}Deployment completed successfully!${NC}"
echo -e "${GREEN}========================================${NC}\n"

echo -e "${YELLOW}Next steps:${NC}"
echo -e "1. Test API endpoints"
echo -e "2. Monitor scheduled jobs"
echo -e "3. Check application logs"
echo -e "\n${YELLOW}Backup location: $BACKUP_FILE${NC}\n"

