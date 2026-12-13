#!/bin/bash

echo "🔍 Verificando versión desplegada en Amplify..."
echo ""

RESPONSE=$(curl -s https://sendaops-vfyf29.amplify.app/)

if echo "$RESPONSE" | grep -q "VERSION-FIX-SETTIMEOUT-7711420"; then
  echo "✅ VERSIÓN CORRECTA DESPLEGADA"
  echo "   El fix del setTimeout está en producción"
  exit 0
else
  echo "❌ VERSIÓN ANTIGUA TODAVÍA EN PRODUCCIÓN"
  echo "   Amplify aún no ha desplegado el commit 7711420"
  echo ""
  echo "Opciones:"
  echo "  1. Esperar más tiempo (Amplify puede tardar 5-10 minutos)"
  echo "  2. Revisar Amplify Console para ver estado del deploy"
  echo "  3. Hacer invalidación de caché de CloudFront/CDN"
  exit 1
fi
