#!/usr/bin/env node

// Script para verificar si la nueva versión está desplegada
// bypassing CloudFront cache

const https = require('https');

const url = 'https://sendaops-vfyf29.amplify.app/?_cache_bust=' + Date.now();

console.log('🔍 Verificando versión desplegada...\n');

const options = {
  headers: {
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
  }
};

https.get(url, options, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('📊 Headers recibidos:');
    console.log('  ETag:', res.headers.etag);
    console.log('  Age:', res.headers.age || '0');
    console.log('  Date:', res.headers.date);
    console.log('  Cache-Control:', res.headers['cache-control'] || 'not set');
    console.log('');
    
    // Buscar el version marker
    if (data.includes('VERSION-FIX-SETTIMEOUT-7711420')) {
      console.log('✅ VERSIÓN NUEVA DETECTADA!');
      console.log('   El fix del setTimeout está en producción\n');
      
      // Buscar el hash del JS bundle
      const jsMatch = data.match(/main-([A-Z0-9]+)\.js/);
      if (jsMatch) {
        console.log('📦 Bundle hash:', jsMatch[0]);
      }
      
      process.exit(0);
    } else {
      console.log('❌ VERSIÓN ANTIGUA');
      console.log('   CloudFront aún sirve cache viejo\n');
      
      // Buscar el hash del JS bundle
      const jsMatch = data.match(/main-([A-Z0-9]+)\.js/);
      if (jsMatch) {
        console.log('📦 Bundle hash (viejo):', jsMatch[0]);
      }
      
      console.log('\n💡 Opciones:');
      console.log('   1. Esperar 5-10 minutos más');
      console.log('   2. Invalidar cache en Amplify Console');
      console.log('   3. Abrir en modo incógnito: ' + url);
      
      process.exit(1);
    }
  });
}).on('error', (err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
