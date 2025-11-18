# Production Deployment Script - All Services (PowerShell)
# Date: 2025-11-18
# Services: DSH, ESF, AMN, KWD, WLT, ARB, SND, KNZ, MRF

$ErrorActionPreference = "Stop"

# Configuration
$DB_HOST = if ($env:DB_HOST) { $env:DB_HOST } else { "localhost" }
$DB_PORT = if ($env:DB_PORT) { $env:DB_PORT } else { "5432" }
$DB_NAME = if ($env:DB_NAME) { $env:DB_NAME } else { "bthwani_prod" }
$DB_USER = if ($env:DB_USER) { $env:DB_USER } else { "postgres" }
$BACKUP_DIR = if ($env:BACKUP_DIR) { $env:BACKUP_DIR } else { "./backups" }
$DOCKER_REGISTRY = if ($env:DOCKER_REGISTRY) { $env:DOCKER_REGISTRY } else { "" }
$IMAGE_TAG = if ($env:IMAGE_TAG) { $env:IMAGE_TAG } else { "latest" }

# Service ports
$SERVICE_PORTS = @{
    "dsh" = "3001"
    "esf" = "3002"
    "amn" = "3003"
    "kwd" = "3004"
    "wlt" = "3005"
    "arb" = "3006"
    "snd" = "3007"
    "knz" = "3008"
    "mrf" = "3009"
}

# Service Dockerfiles
$SERVICE_DOCKERFILES = @{
    "dsh" = "docker/DshService.Dockerfile"
    "esf" = "docker/EsfService.Dockerfile"
    "amn" = "docker/AmnService.Dockerfile"
    "kwd" = "docker/KwdService.Dockerfile"
    "wlt" = "docker/WltService.Dockerfile"
    "arb" = "docker/ArbService.Dockerfile"
    "snd" = "docker/SndService.Dockerfile"
    "knz" = "docker/KnzService.Dockerfile"
    "mrf" = "docker/MrfService.Dockerfile"
}

Write-Host "========================================" -ForegroundColor Green
Write-Host "Production Deployment Script" -ForegroundColor Green
Write-Host "All Services (9 Services)" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Function to check command exists
function Test-Command {
    param($Command)
    if (-not (Get-Command $Command -ErrorAction SilentlyContinue)) {
        Write-Host "✗ $Command not found! Please install $Command." -ForegroundColor Red
        exit 1
    }
}

# Function to verify database connection
function Test-DatabaseConnection {
    Write-Host "Verifying database connection..." -ForegroundColor Yellow
    try {
        $env:PGPASSWORD = $env:DB_PASSWORD
        $result = psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "SELECT version();" 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✓ Database connection verified" -ForegroundColor Green
            Write-Host ""
            return $true
        } else {
            throw "Connection failed"
        }
    } catch {
        Write-Host "✗ Database connection failed!" -ForegroundColor Red
        Write-Host "Please check:" -ForegroundColor Yellow
        Write-Host "  - DB_HOST: $DB_HOST"
        Write-Host "  - DB_PORT: $DB_PORT"
        Write-Host "  - DB_USER: $DB_USER"
        Write-Host "  - DB_NAME: $DB_NAME"
        exit 1
    }
}

# Function to create backup
function New-Backup {
    Write-Host "Step 1: Creating database backup..." -ForegroundColor Yellow
    if (-not (Test-Path $BACKUP_DIR)) {
        New-Item -ItemType Directory -Path $BACKUP_DIR | Out-Null
    }
    
    $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
    $BACKUP_FILE = Join-Path $BACKUP_DIR "backup_before_production_$timestamp.sql"
    
    try {
        $env:PGPASSWORD = $env:DB_PASSWORD
        pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME | Out-File -FilePath $BACKUP_FILE -Encoding UTF8
        Write-Host "✓ Backup created: $BACKUP_FILE" -ForegroundColor Green
        Write-Host ""
        return $BACKUP_FILE
    } catch {
        Write-Host "✗ Backup failed!" -ForegroundColor Red
        exit 1
    }
}

# Function to run migrations
function Invoke-Migrations {
    Write-Host "Step 2: Running database migrations..." -ForegroundColor Yellow
    try {
        npm run migration:up 2>&1 | Out-Null
        Write-Host "✓ Migrations completed successfully" -ForegroundColor Green
        Write-Host ""
    } catch {
        Write-Host "✗ Migrations failed!" -ForegroundColor Red
        Write-Host "You can rollback using the backup" -ForegroundColor Yellow
        exit 1
    }
}

# Function to build Docker image
function Build-Image {
    param($Service, $Dockerfile)
    $imageName = "bthwani-${Service}:${IMAGE_TAG}"
    
    Write-Host "Building ${Service} service..." -ForegroundColor Blue
    try {
        docker build -f $Dockerfile -t $imageName . 2>&1 | Out-Null
        Write-Host "✓ ${Service} image built successfully" -ForegroundColor Green
        
        if ($DOCKER_REGISTRY) {
            docker tag $imageName "${DOCKER_REGISTRY}/${imageName}" 2>&1 | Out-Null
            docker push "${DOCKER_REGISTRY}/${imageName}" 2>&1 | Out-Null
            Write-Host "✓ ${Service} image pushed to registry" -ForegroundColor Green
        }
        
        return $true
    } catch {
        Write-Host "✗ ${Service} image build failed!" -ForegroundColor Red
        return $false
    }
}

# Function to deploy service
function Deploy-Service {
    param($Service, $Port)
    $imageName = "bthwani-${Service}:${IMAGE_TAG}"
    $containerName = "bthwani-${Service}"
    
    Write-Host "Deploying ${Service} service on port ${Port}..." -ForegroundColor Blue
    
    # Stop existing container if running
    $existing = docker ps -a --filter "name=$containerName" --format "{{.Names}}" 2>&1
    if ($existing -eq $containerName) {
        docker stop $containerName 2>&1 | Out-Null
        docker rm $containerName 2>&1 | Out-Null
    }
    
    # Run new container
    try {
        $dbUrl = if ($env:DB_URL) { $env:DB_URL } else { "postgresql://${DB_USER}@${DB_HOST}:${DB_PORT}/${DB_NAME}" }
        docker run -d `
            --name $containerName `
            -p "${Port}:3000" `
            -e NODE_ENV=production `
            -e SERVICE_NAME="${Service}" `
            -e DB_URL=$dbUrl `
            --restart unless-stopped `
            $imageName 2>&1 | Out-Null
        
        Write-Host "✓ ${Service} service deployed on port ${Port}" -ForegroundColor Green
        return $true
    } catch {
        Write-Host "✗ ${Service} service deployment failed!" -ForegroundColor Red
        return $false
    }
}

# Function to check health
function Test-Health {
    param($Service, $Port)
    $maxAttempts = 30
    $attempt = 0
    
    Write-Host "Checking ${Service} health..." -ForegroundColor Yellow
    
    while ($attempt -lt $maxAttempts) {
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:${Port}/api/${Service}/health/live" -Method GET -TimeoutSec 2 -ErrorAction SilentlyContinue
            if ($response.StatusCode -eq 200) {
                Write-Host "✓ ${Service} health check passed" -ForegroundColor Green
                return $true
            }
        } catch {
            # Continue trying
        }
        $attempt++
        Start-Sleep -Seconds 2
    }
    
    Write-Host "✗ ${Service} health check failed after ${maxAttempts} attempts" -ForegroundColor Red
    return $false
}

# Main deployment flow
function Main {
    # Pre-flight checks
    Write-Host "Pre-flight checks..." -ForegroundColor Yellow
    Test-Command "docker"
    Test-Command "psql"
    Test-Command "npm"
    Write-Host "✓ All commands available" -ForegroundColor Green
    Write-Host ""
    
    # Verify database
    Test-DatabaseConnection
    
    # Create backup
    $BACKUP_FILE = New-Backup
    
    # Run migrations
    Invoke-Migrations
    
    # Build and deploy services
    Write-Host "Step 3: Building Docker images..." -ForegroundColor Yellow
    Write-Host ""
    $FAILED_SERVICES = @()
    
    foreach ($service in $SERVICE_DOCKERFILES.Keys) {
        $dockerfile = $SERVICE_DOCKERFILES[$service]
        if (-not (Build-Image $service $dockerfile)) {
            $FAILED_SERVICES += $service
        }
    }
    
    if ($FAILED_SERVICES.Count -gt 0) {
        Write-Host "✗ Failed to build: $($FAILED_SERVICES -join ', ')" -ForegroundColor Red
        exit 1
    }
    
    Write-Host ""
    Write-Host "Step 4: Deploying services..." -ForegroundColor Yellow
    Write-Host ""
    $FAILED_DEPLOYMENTS = @()
    
    foreach ($service in $SERVICE_PORTS.Keys) {
        $port = $SERVICE_PORTS[$service]
        if (-not (Deploy-Service $service $port)) {
            $FAILED_DEPLOYMENTS += $service
        }
    }
    
    if ($FAILED_DEPLOYMENTS.Count -gt 0) {
        Write-Host "✗ Failed to deploy: $($FAILED_DEPLOYMENTS -join ', ')" -ForegroundColor Red
        exit 1
    }
    
    # Health checks
    Write-Host ""
    Write-Host "Step 5: Health checks..." -ForegroundColor Yellow
    Write-Host ""
    $FAILED_HEALTH = @()
    
    foreach ($service in $SERVICE_PORTS.Keys) {
        $port = $SERVICE_PORTS[$service]
        if (-not (Test-Health $service $port)) {
            $FAILED_HEALTH += $service
        }
    }
    
    if ($FAILED_HEALTH.Count -gt 0) {
        Write-Host "✗ Health check failed for: $($FAILED_HEALTH -join ', ')" -ForegroundColor Red
        Write-Host "Please check logs: docker logs bthwani-<service>" -ForegroundColor Yellow
        exit 1
    }
    
    # Success
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "Deployment completed successfully!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    
    Write-Host "Deployed Services:" -ForegroundColor Yellow
    foreach ($service in $SERVICE_PORTS.Keys) {
        $port = $SERVICE_PORTS[$service]
        Write-Host "  ✓ ${service} - http://localhost:${port}" -ForegroundColor Green
    }
    
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "1. Monitor logs: docker logs -f bthwani-<service>"
    Write-Host "2. Test API endpoints"
    Write-Host "3. Monitor scheduled jobs"
    Write-Host "4. Check metrics and performance"
    Write-Host ""
    Write-Host "Backup location: $BACKUP_FILE" -ForegroundColor Yellow
    Write-Host ""
}

# Run main function
Main

