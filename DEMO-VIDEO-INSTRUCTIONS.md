# 🎥 GENERAR VIDEO DEMO CON PLAYWRIGHT

## ✅ LO QUE HACE ESTE SCRIPT:

Playwright ejecutará automáticamente todas las acciones del demo:
- ✅ Abre SendaOps en el navegador
- ✅ Navega por todas las secciones
- ✅ Hace hover en marcadores del mapa
- ✅ Activa/desactiva heatmap
- ✅ Muestra las 4 gráficas de analytics
- ✅ Escribe prompt en AI Dispatcher
- ✅ Ejecuta análisis predictivo
- ✅ **GRABA TODO EN VIDEO HD**

---

## 🚀 OPCIÓN 1: GENERAR VIDEO AUTOMÁTICO (RECOMENDADO)

### PASO 1: Verificar que el backend esté corriendo

```bash
# Verificar API
curl https://sendaops.3-145-211-61.sslip.io/health
```

Si no responde, arranca el backend:
```bash
cd backend
python -m uvicorn main:app --reload
```

### PASO 2: Ejecutar el script de video

```bash
cd /Users/jdev/directori-worspace/my-stuff-dev/svelte/sendaops

# Generar video (velocidad normal)
pnpm run demo:video

# O generar video en cámara lenta (más fácil de seguir)
pnpm run demo:video:slow
```

### PASO 3: Encontrar el video generado

El video se guarda en:
```
test-results/demo-video-Generate-complete-demo-video-for-competition-chromium/video.webm
```

**NOTA:** Playwright guarda en formato `.webm`, necesitas convertir a `.mp4`

---

## 🔄 CONVERTIR .webm A .mp4

### Con FFmpeg (Mac/Linux):

```bash
# Instalar FFmpeg si no lo tienes
brew install ffmpeg

# Convertir
ffmpeg -i test-results/*/video.webm -c:v libx264 -crf 23 -preset medium -c:a aac sendaops-demo.mp4
```

### Con CloudConvert (Online - No instalar nada):

1. Ir a: https://cloudconvert.com/webm-to-mp4
2. Upload el archivo `video.webm`
3. Click "Convert"
4. Download `sendaops-demo.mp4`

### Con VLC (Gratis, Mac/Windows):

1. Abrir VLC Player
2. Media → Convert/Save
3. Add el archivo `.webm`
4. Click "Convert/Save"
5. Profile: Video - H.264 + MP3 (MP4)
6. Start

---

## 🎬 OPCIÓN 2: GRABAR MANUALMENTE CON QUICKTIME

Si prefieres tener más control:

### PASO 1: Abrir QuickTime Player

```
Applications → QuickTime Player
```

### PASO 2: Nueva Grabación de Pantalla

```
File → New Screen Recording
```

### PASO 3: Configurar

- Click flecha abajo → Elegir micrófono
- Options → Show Mouse Clicks in Recording (opcional)

### PASO 4: Grabar

1. Click botón rojo
2. Click "Start Recording"
3. Abre https://sendaops.amplify.app
4. Sigue el script manualmente (ver abajo)
5. Click ⏹️ en menu bar para parar

### PASO 5: Guardar

```
File → Save → sendaops-demo.mov
```

---

## 📋 SCRIPT MANUAL (Si grabas con QuickTime)

Sigue estas acciones en orden:

### 1. INTRO (15 seg)
- [ ] Abrir https://sendaops.amplify.app
- [ ] Esperar a que cargue completamente
- [ ] Pausa 3 segundos

### 2. MAPA (30 seg)
- [ ] Scroll al mapa
- [ ] Hover marcador verde → ver tooltip
- [ ] Hover marcador rojo → ver tooltip
- [ ] Click botón "Heat" → aparece heatmap
- [ ] Click "Heat" otra vez → desaparece
- [ ] Zoom in un poco

### 3. ANALYTICS (30 seg)
- [ ] Scroll a Analytics
- [ ] Mover mouse sobre cada una de las 4 gráficas
- [ ] Hover para ver tooltip en una barra

### 4. AI DISPATCHER (40 seg)
- [ ] Scroll a "Smart Dispatch"
- [ ] Click en textarea
- [ ] Escribir: "Urgent delivery to Santa Ana for Central Pharmacy order PH-991"
- [ ] Click "Run AI Dispatch"
- [ ] Esperar respuesta (10-15 seg)
- [ ] Scroll suave para ver resultado

### 5. PREDICTIVE AI (35 seg)
- [ ] Scroll a "IA PREDICTIVA"
- [ ] Click botón "🚨 Urgent shipment..."
- [ ] Esperar respuesta (10-15 seg)
- [ ] Leer resultado

### 6. CIERRE (15 seg)
- [ ] Scroll arriba
- [ ] Mostrar URL en browser
- [ ] Pausa 3 segundos

**DURACIÓN TOTAL: ~2:45 minutos**

---

## 🎙️ AGREGAR AUDIO (VOICE-OVER)

Una vez que tengas el video sin audio:

### OPCIÓN A: iMovie (Mac)

1. Abrir iMovie
2. Create New → Movie
3. Importar video `sendaops-demo.mp4`
4. Grabar voice-over:
   - Window → Record Voiceover
   - Lee el script (ver SUBMISSION-MASTER-GUIDE.md)
   - Graba mientras ves el video
5. Export → File → 1080p

### OPCIÓN B: Kapwing (Online)

1. Ir a https://www.kapwing.com
2. Upload `sendaops-demo.mp4`
3. Click "Voiceover" en toolbar
4. Grabar audio mientras ves video
5. Export → Download

### OPCIÓN C: DaVinci Resolve (Profesional)

1. Descargar gratis: https://www.blackmagicdesign.com/products/davinciresolve
2. Import video
3. Record audio track
4. Sync con video
5. Export como MP4

---

## 📝 SCRIPT DE AUDIO (Para voice-over)

### VERSIÓN INGLÉS:

Ver archivo: `SUBMISSION-MASTER-GUIDE.md` → Sección "VIDEO SCRIPT"

### VERSIÓN ESPAÑOL:

```
SendaOps es una consola logística impulsada por IA para pequeños 
distribuidores en El Salvador. Construida con AWS Amplify Gen 3 
y Amazon Bedrock. Seguimiento en tiempo real, despacho con IA, 
y análisis predictivo por menos de un dólar al mes.

[... ver guía completa en SUBMISSION-MASTER-GUIDE.md ...]
```

---

## 🎯 COMPARACIÓN: Playwright vs Manual

| Característica | Playwright Auto | QuickTime Manual |
|----------------|-----------------|------------------|
| **Tiempo** | 5 min (+ conversión) | 10-15 min |
| **Consistencia** | 100% reproducible | Varía cada vez |
| **Calidad** | HD, timing perfecto | Depende de ti |
| **Errores** | Ninguno | Posibles |
| **Control** | Automatizado | Total control |
| **Audio** | Agregar después | Grabar junto o después |

**MI RECOMENDACIÓN:** 

1. **Generar video con Playwright** (5 min)
2. **Convertir .webm a .mp4** con CloudConvert (2 min)
3. **Agregar voice-over** con iMovie o Kapwing (15 min)

**TOTAL: 22 minutos para video completo profesional**

---

## ⚠️ TROUBLESHOOTING

### Problema: Playwright no encuentra elementos

**Solución:**
```bash
# Actualizar selectores en el test
# O aumentar timeouts
```

### Problema: Backend no responde (AI no funciona)

**Solución:**
```bash
# Verificar backend
curl https://sendaops.3-145-211-61.sslip.io/health

# Si falla, re-deployar backend
```

### Problema: Video .webm no se puede abrir

**Solución:**
- Usar FFmpeg para convertir
- O usar VLC Player que soporta .webm

### Problema: Video sale muy rápido

**Solución:**
```bash
# Usar versión slow-mo
pnpm run demo:video:slow
```

---

## 📤 SUBIR A YOUTUBE

Una vez que tengas `sendaops-demo.mp4` final:

1. Ir a: https://studio.youtube.com
2. Click "Create" → "Upload videos"
3. Seleccionar `sendaops-demo.mp4`
4. **Título:**
   ```
   SendaOps - AI-Powered Logistics on AWS Amplify | AWS Amplify Ideas Competition
   ```
5. **Descripción:** (ver SUBMISSION-MASTER-GUIDE.md)
6. **Visibility:** Public
7. Click "Publish"
8. **Copiar URL** del video

---

## ✅ CHECKLIST FINAL

Antes de subir a YouTube:

- [ ] Video dura < 3 minutos
- [ ] Se ve en HD (1920x1080 o 1280x720 mínimo)
- [ ] Audio se escucha claro
- [ ] Muestra todas las features:
  - [ ] Mapa interactivo con rutas reales
  - [ ] Heatmap toggle
  - [ ] 4 gráficas analytics
  - [ ] AI Dispatcher con prompt
  - [ ] Predictive AI con análisis
  - [ ] URLs visibles
- [ ] Mencionas "AWS Amplify Gen 3" y "Amazon Bedrock"
- [ ] Se ve profesional (sin errores obvios)

---

## 🚀 PRÓXIMO PASO

Después de tener el video en YouTube:

1. **Copiar URL del video**
2. **Pegar en artículo** (builder.aws.com)
3. **Pegar en GitHub README**
4. **Pegar en formulario de submission**

Ver: `SUBMISSION-MASTER-GUIDE.md` para siguientes pasos.

---

## 💡 TIPS PRO

1. **Genera 2-3 versiones** del video con Playwright, elige la mejor
2. **Música de fondo** (opcional): busca música libre en YouTube Audio Library
3. **Subtítulos** (opcional): YouTube puede generarlos automáticamente
4. **Thumbnail personalizado**: Screenshot de SendaOps con texto llamativo

---

¿Listo para generar el video? 🎥

```bash
pnpm run demo:video
```
