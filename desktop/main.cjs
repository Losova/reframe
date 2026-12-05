const { app, BrowserWindow, dialog, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const DESKTOP_PORT = 37817;

function getEnvTemplate() {
  return [
    '# Ghostframe runs locally by default. No Supabase or OpenAI keys are required.',
    'STORAGE_MODE=local',
    'AI_FALLBACK_ENABLED=true',
    '# Optional cloud mode:',
    '# SUPABASE_URL=https://your-project-id.supabase.co',
    '# SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key',
    '# SUPABASE_SECRET_KEY=your-supabase-service-role-key',
    '# OPENAI_API_KEY=your-openai-api-key',
    `APP_BASE_URL=http://127.0.0.1:${DESKTOP_PORT}`,
    'MONTHLY_PRICE_USD=18',
    ''
  ].join('\n');
}

function prepareDesktopEnvironment() {
  const userDataPath = app.getPath('userData');
  const envPath = path.join(userDataPath, '.env');
  const uploadsPath = path.join(userDataPath, 'temporary-uploads');
  const dataPath = path.join(userDataPath, 'local-data');
  const appPath = app.getAppPath();

  fs.mkdirSync(userDataPath, { recursive: true });
  fs.mkdirSync(uploadsPath, { recursive: true });
  fs.mkdirSync(dataPath, { recursive: true });

  if (!fs.existsSync(envPath)) {
    fs.writeFileSync(envPath, getEnvTemplate(), 'utf8');
  }

  process.env.HOST = '127.0.0.1';
  process.env.PORT = String(DESKTOP_PORT);
  process.env.STORAGE_MODE = process.env.STORAGE_MODE || 'local';
  process.env.AI_FALLBACK_ENABLED = process.env.AI_FALLBACK_ENABLED || 'true';
  process.env.APP_BASE_URL = `http://127.0.0.1:${DESKTOP_PORT}`;
  process.env.REFRAME_CLIENT_DIST_DIR = path.join(appPath, 'client/dist');
  process.env.REFRAME_ENV_FILE = envPath;
  process.env.REFRAME_DATA_DIR = dataPath;
  process.env.REFRAME_UPLOAD_DIR = uploadsPath;

  return {
    envPath,
    serverUrl: `http://127.0.0.1:${DESKTOP_PORT}`
  };
}

function createWindow(serverUrl) {
  const window = new BrowserWindow({
    backgroundColor: '#070706',
    height: 920,
    minHeight: 720,
    minWidth: 1080,
    show: false,
    title: 'Ghostframe',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    },
    width: 1440
  });

  window.once('ready-to-show', () => window.show());
  window.loadURL(serverUrl);

  return window;
}

async function startDesktopApp() {
  const { envPath, serverUrl } = prepareDesktopEnvironment();

  try {
    const serverModulePath = path.join(app.getAppPath(), 'server/src/index.js');
    const { startServer } = await import(`file://${serverModulePath}`);

    await startServer();
    createWindow(serverUrl);
  } catch (error) {
    const choice = dialog.showMessageBoxSync({
      buttons: ['Open .env file', 'Quit'],
      defaultId: 0,
      detail:
        `${error.message}\n\nGhostframe runs locally by default and does not require Supabase or OpenAI keys. Its optional environment file is here:\n${envPath}`,
      message: 'Ghostframe could not start',
      type: 'error'
    });

    if (choice === 0) {
      await shell.openPath(envPath);
    }

    app.quit();
  }
}

app.whenReady().then(startDesktopApp);

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow(`http://127.0.0.1:${DESKTOP_PORT}`);
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
