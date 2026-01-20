#!/usr/bin/env bash

# This script runs before the build to copy google-services.json from EAS secrets
if [ -n "$GOOGLE_SERVICES_JSON" ]; then
  echo "Copying google-services.json from EAS secret..."
  echo "$GOOGLE_SERVICES_JSON" > google-services.json
  echo "✓ google-services.json created successfully"
else
  echo "⚠ GOOGLE_SERVICES_JSON secret not found"
fi
