# Quick Setup Script for MERN Stack Airtable Form Builder

Write-Host "🚀 MERN Stack Airtable Form Builder - Quick Setup" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host ""

# Check if MongoDB is running
Write-Host "Checking MongoDB..." -ForegroundColor Yellow
try {
    $mongoCheck = Test-NetConnection -ComputerName localhost -Port 27017 -WarningAction SilentlyContinue
    if ($mongoCheck.TcpTestSucceeded) {
        Write-Host "✓ MongoDB is running" -ForegroundColor Green
    } else {
        Write-Host "✗ MongoDB is not running. Please start MongoDB first." -ForegroundColor Red
        Write-Host "  Run: mongod" -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Host "⚠ Could not check MongoDB status" -ForegroundColor Yellow
}

Write-Host ""

# Backend setup
Write-Host "Setting up Backend..." -ForegroundColor Yellow
Set-Location backend

if (!(Test-Path ".env")) {
    Write-Host "Creating .env file from .env.example..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "⚠ Please update .env with your Airtable credentials!" -ForegroundColor Red
}

if (!(Test-Path "node_modules")) {
    Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
    npm install
}

Write-Host "✓ Backend setup complete" -ForegroundColor Green
Write-Host ""

# Frontend setup
Write-Host "Setting up Frontend..." -ForegroundColor Yellow
Set-Location ../frontend

if (!(Test-Path ".env")) {
    Write-Host "Creating .env file from .env.example..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
}

if (!(Test-Path "node_modules")) {
    Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
    npm install
}

Write-Host "✓ Frontend setup complete" -ForegroundColor Green
Write-Host ""

Set-Location ..

Write-Host "=================================================" -ForegroundColor Cyan
Write-Host "✅ Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "1. Update backend/.env with your Airtable OAuth credentials" -ForegroundColor White
Write-Host "2. Start backend:  cd backend && npm run dev" -ForegroundColor White
Write-Host "3. Start frontend: cd frontend && npm run dev" -ForegroundColor White
Write-Host "4. Visit http://localhost:5173" -ForegroundColor White
Write-Host ""
Write-Host "📖 See README.md for detailed instructions" -ForegroundColor Yellow
Write-Host "=================================================" -ForegroundColor Cyan
