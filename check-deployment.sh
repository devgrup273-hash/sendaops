#!/bin/bash

echo "======================================"
echo "SendaOps Deployment Status Checker"
echo "======================================"
echo ""

echo "1. Current Git HEAD:"
git log --oneline -1
echo ""

echo "2. Latest commits:"
git log --oneline -5
echo ""

echo "3. Currently deployed bundle:"
DEPLOYED_BUNDLE=$(curl -s https://sendaops.amplify.app | grep -o "main-[A-Z0-9]*\.js" | head -1)
echo "   $DEPLOYED_BUNDLE"
echo ""

echo "4. Local build bundle:"
if [ -d "dist/sendaops/browser" ]; then
  LOCAL_BUNDLE=$(ls dist/sendaops/browser/main-*.js 2>/dev/null | xargs basename 2>/dev/null)
  echo "   $LOCAL_BUNDLE"
else
  echo "   No local build found (run: pnpm build)"
fi
echo ""

echo "5. MapComponent check in deployed bundle:"
if curl -s "https://sendaops.amplify.app/$DEPLOYED_BUNDLE" | grep -q "MapComponent\|app-map"; then
  echo "   ✅ MapComponent FOUND in deployed bundle"
else
  echo "   ❌ MapComponent NOT FOUND in deployed bundle"
  echo "   → This means the deployment is TOO OLD"
fi
echo ""

echo "======================================"
echo "DIAGNOSIS:"
echo "======================================"
if [ "$DEPLOYED_BUNDLE" = "main-MWEVDJB4.js" ]; then
  echo "❌ PROBLEM: Amplify is serving OLD deployment"
  echo ""
  echo "SOLUTION:"
  echo "1. Go to: https://console.aws.amazon.com/amplify/"
  echo "2. Click on 'SendaOps' app"
  echo "3. Left menu → Hosting → main branch"
  echo "4. Find deployment: 45bfd2f (or the most recent 'Succeeded')"
  echo "5. Click the 3 dots (...) next to it"
  echo "6. Select 'Set as production'"
  echo ""
else
  echo "✅ New deployment is active!"
  echo "If map still doesn't show, check browser console for errors."
fi
