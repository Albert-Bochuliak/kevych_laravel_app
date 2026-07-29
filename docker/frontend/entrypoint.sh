#!/usr/bin/env sh
set -eu

cd /app

if [ ! -f package.json ]; then
  cat > package.json <<'JSON'
{
  "name": "task-app-frontend",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite --host 0.0.0.0 --port 5173",
    "build": "vite build",
    "preview": "vite preview --host 0.0.0.0 --port 4173"
  },
  "devDependencies": {
    "vite": "^7.0.5"
  }
}
JSON

  cat > index.html <<'HTML'
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Task Management App</title>
  </head>
  <body>
    <div id="app">
      <h1>Task Management App</h1>
      <p>Frontend scaffold is ready.</p>
    </div>
  </body>
</html>
HTML
fi

if [ ! -d node_modules ]; then
  npm install
fi

exec npm run dev
