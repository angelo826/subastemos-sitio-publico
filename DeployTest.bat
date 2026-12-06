@echo off
setlocal enabledelayedexpansion

echo ========================================
echo  DEPLOY - ENTORNO TEST/DEV
echo  Proyecto: subastemosdev
echo  Servicio: sitio-publico
echo ========================================
echo.

echo Configurando proyecto GCP...
call gcloud config set project subastemosdev

echo.
echo Proyecto actual:
call gcloud config get-value project

echo.
set /p CONTINUE="Desea continuar con el deploy? (S/N): "

if /i "%CONTINUE%" neq "S" (
    echo Deploy cancelado.
    exit /b 1
)

echo.
echo Escribiendo variables publicas del build desde app-Dev.yaml en .env.production...
rem NEXT_PUBLIC_* se incrusta en el build (local y Cloud Build), donde las variables
rem de app-Dev.yaml no existen. Sin esto el sitio salia con canonical/robots/sitemap en localhost.
powershell -NoProfile -Command "(Select-String -Path 'app-Dev.yaml' -Pattern '^\s*(NEXT_PUBLIC_[A-Z0-9_]+):\s*\"?([^\"]*)\"?\s*$').Matches | ForEach-Object { $_.Groups[1].Value + '=' + $_.Groups[2].Value } | Set-Content -Encoding ascii .env.production"
findstr /b /c:"NEXT_PUBLIC_SITE_URL=https://" .env.production >nul
if errorlevel 1 (
    echo ERROR: NEXT_PUBLIC_SITE_URL no esta en app-Dev.yaml o no es https.
    del .env.production 2>nul
    pause
    exit /b 1
)
type .env.production

echo Verificando tipos (tsc --noEmit)...
call npm run typecheck
if errorlevel 1 (
    echo ERROR: El proyecto tiene errores de tipos. Deploy cancelado.
    pause
    exit /b 1
)

echo.
echo Construyendo el sitio (next build)...
call npm run build
if errorlevel 1 (
    echo ERROR: El build fallo.
    pause
    exit /b 1
)
echo Build completado correctamente.

echo.
echo Versiones existentes del servicio sitio-publico:
call gcloud app versions list --service=sitio-publico --sort-by=~version.createTime --project=subastemosdev

echo.
set /p VERSION="Ingrese la version a desplegar (ejemplo: dev-1-0-0): "

if "%VERSION%"=="" (
    echo Version vacia. Deploy cancelado.
    pause
    exit /b 1
)

echo.
set /p NO_PROMOTE="Desplegar sin promover trafico, para revisar antes de publicar? (S/N): "

set PROMOTE_FLAG=
if /i "%NO_PROMOTE%"=="S" set PROMOTE_FLAG=--no-promote

echo.
echo Desplegando version: %VERSION%
call gcloud app deploy app-Dev.yaml -v %VERSION% %PROMOTE_FLAG%
set DEPLOY_ERROR=%errorlevel%
del .env.production 2>nul
if not "%DEPLOY_ERROR%"=="0" (
    echo ERROR: El deploy fallo.
    pause
    exit /b 1
)

if errorlevel 1 (
    echo ERROR: El deploy fallo.
    pause
    exit /b 1
)

echo.
if defined PROMOTE_FLAG (
    echo Desplegado SIN promover trafico. Revisa la version en:
    echo   https://%VERSION%-dot-sitio-publico-dot-subastemosdev.nn.r.appspot.com
    echo.
    echo Cuando este validado, promuevelo con:
    echo   gcloud app services set-traffic sitio-publico --splits=%VERSION%=1 --project=subastemosdev
) else (
    echo Despliegue completado y publicado.
)
pause

:end
