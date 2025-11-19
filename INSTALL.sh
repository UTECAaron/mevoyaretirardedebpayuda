#!/bin/bash

echo "==================================="
echo "TechFlow Frontend - Setup Script"
echo "==================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Node.js no está instalado. Por favor instala Node.js desde https://nodejs.org"
    exit 1
fi

echo "Node.js version: $(node --version)"
echo "npm version: $(npm --version)"
echo ""

# Install dependencies
echo "Instalando dependencias..."
npm install

if [ $? -eq 0 ]; then
    echo ""
    echo "✓ Instalación completada exitosamente"
    echo ""
    echo "Para ejecutar la app en desarrollo:"
    echo "  npm run dev"
    echo ""
    echo "Para buildear para producción:"
    echo "  npm run build"
    echo ""
else
    echo "Error durante la instalación"
    exit 1
fi
