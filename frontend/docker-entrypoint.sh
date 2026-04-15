#!/bin/sh
set -e

echo "📦 Installing dependencies..."
npm ci

echo "🚀 Starting Angular dev server..."
exec "$@"
