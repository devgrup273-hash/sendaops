#!/bin/bash
# Check if AWS Location Service route endpoint is deployed

echo "🔍 Verificando deploy del endpoint de rutas..."
echo ""

MAX_ATTEMPTS=20
ATTEMPT=1
SLEEP_TIME=15

while [ $ATTEMPT -le $MAX_ATTEMPTS ]; do
  echo "Intento $ATTEMPT/$MAX_ATTEMPTS..."
  
  RESPONSE=$(curl -s -w "\n%{http_code}" "https://sendaops.3-145-211-61.sslip.io/api/shipments/TR-2071/route?ws=demo")
  HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
  BODY=$(echo "$RESPONSE" | head -n-1)
  
  if [ "$HTTP_CODE" = "200" ]; then
    echo ""
    echo "✅ ¡Endpoint de rutas disponible!"
    echo ""
    echo "📊 Datos de ruta:"
    echo "$BODY" | python3 -m json.tool | grep -E "(distance_km|duration_min|geometry_points|provider)" | head -5
    echo ""
    echo "🎉 Deploy completado exitosamente"
    exit 0
  elif [ "$HTTP_CODE" = "404" ]; then
    echo "   ⏳ Backend aún no actualizado (404)"
  elif [ "$HTTP_CODE" = "000" ]; then
    echo "   ⏳ Servidor no responde (reiniciando?)"
  else
    echo "   ⚠️  HTTP $HTTP_CODE - Backend respondiendo pero con error"
  fi
  
  if [ $ATTEMPT -lt $MAX_ATTEMPTS ]; then
    echo "   Esperando ${SLEEP_TIME}s..."
    sleep $SLEEP_TIME
  fi
  
  ATTEMPT=$((ATTEMPT + 1))
done

echo ""
echo "❌ Timeout: El endpoint no se deployó en 5 minutos"
echo "   Revisa: https://github.com/devgrup273-hash/sendaops/actions"
exit 1
