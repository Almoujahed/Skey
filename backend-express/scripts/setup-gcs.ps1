#Requires -Version 5.1
<#
.SYNOPSIS
    Automated Google Cloud Storage setup for Skey Store product images.
.DESCRIPTION
    This script creates a GCS bucket, service account, downloads a JSON key,
    configures bucket permissions, and updates the backend .env file.
    Requires: gcloud CLI installed and authenticated.
#>

param(
    [Parameter(Mandatory = $false)]
    [string]$ProjectId = (gcloud config get-value project 2>$null),

    [Parameter(Mandatory = $false)]
    [string]$BucketName = "skey-store-product-images-$(Get-Random -Minimum 1000 -Maximum 9999)",

    [Parameter(Mandatory = $false)]
    [string]$Region = "me-central2",

    [Parameter(Mandatory = $false)]
    [string]$ServiceAccountName = "skey-store-storage-uploader",

    [Parameter(Mandatory = $false)]
    [string]$KeyOutputDir = "$env:USERPROFILE\secure-keys"
)

function Test-GcloudInstalled {
    try {
        $null = Get-Command gcloud -ErrorAction Stop
        return $true
    }
    catch {
        return $false
    }
}

function Test-GcloudAuthenticated {
    $account = gcloud config get-value account 2>$null
    return -not [string]::IsNullOrWhiteSpace($account)
}

# ========================
# Pre-flight checks
# ========================
Write-Host "🔍 Checking prerequisites..." -ForegroundColor Cyan

if (-not (Test-GcloudInstalled)) {
    Write-Host "❌ gcloud CLI is not installed." -ForegroundColor Red
    Write-Host "➡️  Download from: https://cloud.google.com/sdk/docs/install" -ForegroundColor Yellow
    exit 1
}

if (-not (Test-GcloudAuthenticated)) {
    Write-Host "❌ gcloud CLI is not authenticated." -ForegroundColor Red
    Write-Host "➡️  Run: gcloud auth login" -ForegroundColor Yellow
    exit 1
}

if ([string]::IsNullOrWhiteSpace($ProjectId)) {
    Write-Host "❌ No GCP project configured." -ForegroundColor Red
    Write-Host "➡️  Run: gcloud config set project YOUR_PROJECT_ID" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ gcloud is installed and authenticated." -ForegroundColor Green
Write-Host "📁 Project ID: $ProjectId" -ForegroundColor Cyan
Write-Host "🪣 Bucket Name: $BucketName" -ForegroundColor Cyan

# ========================
# Create Bucket
# ========================
Write-Host "`n🪣 Creating GCS bucket..." -ForegroundColor Cyan
$bucketExists = gcloud storage buckets list gs://$BucketName --format="value(name)" 2>$null
if ($bucketExists) {
    Write-Host "⚠️  Bucket already exists: gs://$BucketName" -ForegroundColor Yellow
}
else {
    gcloud storage buckets create gs://$BucketName `
        --project=$ProjectId `
        --location=$Region `
        --default-storage-class=STANDARD `
        --uniform-bucket-level-access

    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to create bucket." -ForegroundColor Red
        exit 1
    }
    Write-Host "✅ Bucket created: gs://$BucketName" -ForegroundColor Green
}

# ========================
# Make bucket public for reading
# ========================
Write-Host "`n🌐 Configuring public read access..." -ForegroundColor Cyan
gcloud storage buckets add-iam-policy-binding gs://$BucketName `
    --member=allUsers `
    --role=roles/storage.objectViewer

if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  Could not configure public access. You may need to do this manually." -ForegroundColor Yellow
}
else {
    Write-Host "✅ Public read access configured." -ForegroundColor Green
}

# ========================
# Create Service Account
# ========================
Write-Host "`n🔑 Creating service account..." -ForegroundColor Cyan
$serviceAccountEmail = "$ServiceAccountName@$ProjectId.iam.gserviceaccount.com"
$saExists = gcloud iam service-accounts list --filter="email:$serviceAccountEmail" --format="value(email)" 2>$null

if ($saExists) {
    Write-Host "⚠️  Service account already exists: $serviceAccountEmail" -ForegroundColor Yellow
}
else {
    gcloud iam service-accounts create $ServiceAccountName `
        --display-name="Skey Store Storage Uploader" `
        --project=$ProjectId

    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to create service account." -ForegroundColor Red
        exit 1
    }
    Write-Host "✅ Service account created: $serviceAccountEmail" -ForegroundColor Green
}

# ========================
# Assign roles
# ========================
Write-Host "`n🔐 Assigning Storage Object Admin role..." -ForegroundColor Cyan
gcloud projects add-iam-policy-binding $ProjectId `
    --member="serviceAccount:$serviceAccountEmail" `
    --role="roles/storage.objectAdmin" `
    --condition=None

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to assign role." -ForegroundColor Red
    exit 1
}
Write-Host "✅ Role assigned." -ForegroundColor Green

# ========================
# Create and download JSON key
# ========================
Write-Host "`n📥 Creating JSON key file..." -ForegroundColor Cyan
if (-not (Test-Path $KeyOutputDir)) {
    New-Item -ItemType Directory -Path $KeyOutputDir -Force | Out-Null
}

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$keyFileName = "skey-store-gcs-key-$timestamp.json"
$keyFilePath = Join-Path $KeyOutputDir $keyFileName

gcloud iam service-accounts keys create $keyFilePath `
    --iam-account=$serviceAccountEmail `
    --project=$ProjectId

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to create key file." -ForegroundColor Red
    exit 1
}
Write-Host "✅ Key file created: $keyFilePath" -ForegroundColor Green

# ========================
# Update .env file
# ========================
Write-Host "`n📝 Updating backend .env file..." -ForegroundColor Cyan
$envFile = Join-Path $PSScriptRoot ".." ".env"

if (-not (Test-Path $envFile)) {
    $envExample = Join-Path $PSScriptRoot ".." ".env.example"
    Copy-Item $envExample $envFile
    Write-Host "✅ Created .env from .env.example" -ForegroundColor Green
}

$envContent = Get-Content $envFile -Raw

# Normalize path for .env (use forward slashes)
$envKeyPath = $keyFilePath -replace '\\', '/'

# Remove old GCS lines if exist
$envContent = $envContent -replace '(?m)^GCS_PROJECT_ID=.*\r?\n?', ''
$envContent = $envContent -replace '(?m)^GCS_BUCKET_NAME=.*\r?\n?', ''
$envContent = $envContent -replace '(?m)^GOOGLE_APPLICATION_CREDENTIALS=.*\r?\n?', ''
$envContent = $envContent -replace '(?m)^GCS_CREDENTIALS_JSON=.*\r?\n?', ''

# Add new GCS section
$gcsBlock = @"

# Google Cloud Storage
GCS_PROJECT_ID=$ProjectId
GCS_BUCKET_NAME=$BucketName
GOOGLE_APPLICATION_CREDENTIALS=$envKeyPath
"@

$envContent = $envContent.TrimEnd() + $gcsBlock

Set-Content -Path $envFile -Value $envContent -NoNewline
Write-Host "✅ .env updated with GCS configuration." -ForegroundColor Green

# ========================
# Summary
# ========================
Write-Host "`n🎉 Setup complete!" -ForegroundColor Green
Write-Host "📁 Project ID: $ProjectId" -ForegroundColor Cyan
Write-Host "🪣 Bucket: gs://$BucketName" -ForegroundColor Cyan
Write-Host "🔑 Key File: $keyFilePath" -ForegroundColor Cyan
Write-Host "📝 Env File: $envFile" -ForegroundColor Cyan
Write-Host "`n➡️  Next step: Run 'npm run gcs:validate' to verify everything works." -ForegroundColor Yellow
