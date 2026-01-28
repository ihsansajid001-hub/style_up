#!/bin/bash

echo "========================================"
echo "Style Up - Install and Run"
echo "========================================"
echo ""

# Check if Node.js is installed
echo "Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed!"
    echo ""
    echo "Please install Node.js from https://nodejs.org/"
    echo "Then run this script again."
    exit 1
fi

echo "✓ Node.js found: $(node --version)"
echo "✓ npm found: $(npm --version)"
echo ""

# Navigate to frontend folder
echo "Navigating to frontend folder..."
cd frontend || {
    echo "ERROR: frontend folder not found!"
    exit 1
}
echo "✓ In frontend folder"
echo ""

# Install dependencies
echo "========================================"
echo "Installing dependencies..."
echo "This may take 2-5 minutes..."
echo "========================================"
echo ""

npm install

if [ $? -ne 0 ]; then
    echo ""
    echo "ERROR: npm install failed!"
    echo "Try running: npm cache clean --force"
    echo "Then run this script again."
    exit 1
fi

echo ""
echo "========================================"
echo "✓ Installation complete!"
echo "========================================"
echo ""
echo "Starting development server..."
echo ""
echo "The app will open at: http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop the server"
echo "========================================"
echo ""

# Run development server
npm run dev
