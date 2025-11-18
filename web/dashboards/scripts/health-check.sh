#!/bin/bash

# Health Check Script

URL=${1:-http://localhost:3003/api/health}
MAX_RETRIES=5
RETRY_DELAY=2

echo "🏥 Health check: $URL"

for i in $(seq 1 $MAX_RETRIES); do
  if curl -f -s "$URL" > /dev/null; then
    echo "✅ Health check passed"
    exit 0
  fi
  
  if [ $i -lt $MAX_RETRIES ]; then
    echo "⏳ Retrying in ${RETRY_DELAY}s... ($i/$MAX_RETRIES)"
    sleep $RETRY_DELAY
  fi
done

echo "❌ Health check failed after $MAX_RETRIES attempts"
exit 1

