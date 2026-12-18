@echo off
chcp 65001 >nul
title AI Мир — локальный запуск
cd /d "%~dp0"
echo.
echo ==========================================
echo          AI Мир — локальный запуск
echo ==========================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Не найден Node.js. Установите Node.js версии 22 или новее.
  pause
  exit /b 1
)
where corepack >nul 2>nul
if errorlevel 1 (
  echo Не найден Corepack. Переустановите Node.js LTS с Corepack.
  pause
  exit /b 1
)
echo [1/4] Подготавливаем локальный пароль...
node scripts/prepare-local.mjs
if errorlevel 1 goto error
echo.
echo [2/4] Устанавливаем зависимости. Первый запуск может занять несколько минут...
call corepack pnpm install
if errorlevel 1 goto error
echo.
echo [3/4] Создаём локальную базу данных...
call corepack pnpm exec wrangler d1 migrations apply ai-world-db --local
if errorlevel 1 goto error
echo.
echo [4/4] Запускаем сайт только на этом компьютере...
echo Адрес: http://127.0.0.1:5173
echo Чтобы остановить сервер, нажмите Ctrl+C в этом окне.
echo.
call corepack pnpm dev -- --host 127.0.0.1
goto end
:error
echo.
echo Не удалось выполнить один из шагов. Скопируйте текст ошибки и пришлите мне.
pause
:end
