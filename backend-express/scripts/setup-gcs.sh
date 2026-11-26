#!/bin/bash
set -e

# Automated Google Cloud Storage setup for Skey Store product images.
# This script creates a GCS bucket, service account, downloads a JSON key,
# configures bucket permissions, and updates the backend .env file.
# Requires: gcloud CLI installed and authenticated.

PROJECT_ID=${PROJECT_ID:-$(gcloud config get-value project 2>/dev/null)}
BUCKET_NAME=${BUCKET_NAME:-"skey-store-product-images-$RANDOM"}
REGION=${REGION:-"me-central2"}
SERVICE_ACCOUNT_NAME=${SERVICE_ACCOUNT_NAME:-"skey-store-storage-uploader"}
KEY_OUTPUT_DIR=${KEY_OUTPUT_DIR:-"$HOME/secure-keys"}

# ========================
# Pre-flight checks
# ========================
echo "🔍 Checking prerequisites..."

if ! command -v gcloud &> /dev/null; then
    echo "❌ gcloud CLI is not installed."
    echo "➡️  Download from: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

ACCOUNT=$(gcloud config get-value account 2>/dev/null)
if [ -z "$ACCOUNT" ]; then
    echo "❌ gcloud CLI is not authenticated."
    echo "➡️  Run: gcloud auth login"
    exit 1
fi

if [ -z "$PROJECT_ID" ]; then
    echo "❌ No GCP project configured."
    echo "➡️  Run: gcloud config set project YOUR_PROJECT_ID"
    exit 1
fi

echo "✅ gcloud is installed and authenticated."
echo "📁 Project ID: $PROJECT_ID"
echo "🪣 Bucket Name: $BUCKET_NAME"

# ========================
# Create Bucket
# ========================
echo ""
echo "🪣 Creating GCS bucket..."
if gcloud storage buckets list "gs://$BUCKET_NAME" --format="value(name)" &>/dev/null; then
    echo "⚠️  Bucket already exists: gs://$BUCKET_NAME"
else
    gcloud storage buckets create "gs://$BUCKET_NAME" \
        --project="$PROJECT_ID" \
        --location="$REGION" \
        --default-storage-class=STANDARD \
        --uniform-bucket-level-access
    echo "✅ Bucket created: gs://$BUCKET_NAME"
fi

# ========================
# Make bucket public for reading
# ========================
echo ""
echo "🌐 Configuring public read access..."
if gcloud storage buckets add-iam-policy-binding "gs://$BUCKET_NAME" \
    --member=allUsers \
    --role=roles/storage.objectViewer; then
    echo "✅ Public read access configured."
else
    echo "⚠️  Could not configure public access. You may need to do this manually."
fi

# ========================
# Create Service Account
# ========================
echo ""
echo "🔑 Creating service account..."
SERVICE_ACCOUNT_EMAIL="$SERVICE_ACCOUNT_NAME@$PROJECT_ID.iam.gserviceaccount.com"
if gcloud iam service-accounts list --filter="email:$SERVICE_ACCOUNT_EMAIL" --format="value(email)" 2>/dev/null | grep -q "$SERVICE_ACCOUNT_EMAIL"; then
    echo "⚠️  Service account already exists: $SERVICE_ACCOUNT_EMAIL"
else
    gcloud iam service-accounts create "$SERVICE_ACCOUNT_NAME" \
        --display-name="Skey Store Storage Uploader" \
        --project="$PROJECT_ID"
    echo "✅ Service account created: $SERVICE_ACCOUNT_EMAIL"
fi

# ========================
# Assign roles
# ========================
echo ""
echo "🔐 Assigning Storage Object Admin role..."
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="serviceAccount:$SERVICE_ACCOUNT_EMAIL" \
    --role="roles/storage.objectAdmin" \
    --condition=None
echo "✅ Role assigned."

# ========================
# Create and download JSON key
# ========================
echo ""
echo "📥 Creating JSON key file..."
mkdir -p "$KEY_OUTPUT_DIR"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
KEY_FILE_NAME="skey-store-gcs-key-$TIMESTAMP.json"
KEY_FILE_PATH="$KEY_OUTPUT_DIR/$KEY_FILE_NAME"

gcloud iam service-accounts keys create "$KEY_FILE_PATH" \
    --iam-account="$SERVICE_ACCOUNT_EMAIL" \
    --project="$PROJECT_ID"
echo "✅ Key file created: $KEY_FILE_PATH"

# ========================
# Update .env file
# ========================
echo ""
echo "📝 Updating backend .env file..."
ENV_FILE="$(dirname "$0")/../.env"

if [ ! -f "$ENV_FILE" ]; then
    cp "$(dirname "$0")/../.env.example" "$ENV_FILE"
    echo "✅ Created .env from .env.example"
fi

# Remove old GCS lines if exist
sed -i '/^GCS_PROJECT_ID=/d' "$ENV_FILE"
sed -i '/^GCS_BUCKET_NAME=/d' "$ENV_FILE"
sed -i '/^GOOGLE_APPLICATION_CREDENTIALS=/d' "$ENV_FILE"
sed -i '/^GCS_CREDENTIALS_JSON=/d' "$ENV_FILE"

# Add new GCS section
{
    echo ""
    echo "# Google Cloud Storage"
    echo "GCS_PROJECT_ID=$PROJECT_ID"
    echo "GCS_BUCKET_NAME=$BUCKET_NAME"
    echo "GOOGLE_APPLICATION_CREDENTIALS=$KEY_FILE_PATH"
} >> "$ENV_FILE"

echo "✅ .env updated with GCS configuration."

# ========================
# Summary
# ========================
echo ""
echo "🎉 Setup complete!"
echo "📁 Project ID: $PROJECT_ID"
echo "🪣 Bucket: gs://$BUCKET_NAME"
echo "🔑 Key File: $KEY_FILE_PATH"
echo "📝 Env File: $ENV_FILE"
echo ""
echo "➡️  Next step: Run 'npm run gcs:validate' to verify everything works."
