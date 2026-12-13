const { app, BrowserWindow, Menu, Tray, nativeImage, screen } = require('electron');
const path = require('node:path');

const PRESETS = [
  { id: 'snow', label: 'Snow' },
  { id: 'christmas', label: 'Christmas' },
  { id: 'new-year', label: 'New Year' },
  { id: 'halloween', label: 'Halloween' },
  { id: 'valentines', label: "Valentine's" },
  { id: 'diwali', label: 'Diwali' },
  { id: 'sakura', label: 'Sakura' },
  { id: 'autumn', label: 'Autumn' },
  { id: 'fireflies', label: 'Fireflies' },
  { id: 'rain', label: 'Rain' },
];

const INTERACTIONS = ['repel', 'attract', 'swirl', 'none'];

let overlayWindow = null;
let tray = null;

const state = {
  preset: process.env.YU_PRESET || 'snow',
  interaction: process.env.YU_INTERACTION || 'repel',
  intensity: Number(process.env.YU_INTENSITY) || 1,
  running: true,
};

function createTrayIcon() {
  // Minimal 16x16 yellow umbrella dot PNG (base64) so no external icon file is required
  const pngBase64 =
    'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAWklEQVR4nGNgGAWjgP6A' +
    'kYGB4T8DA8N/BihgYmBgYGBkZGRgYmRkZGBiZGRkYGJkZGRgYmRkZGBiZGRkYGJkZGRg' +
    'YmRkZGBiZGRkYGRkZGBgYGBgYGRkZADn2QYRAf4RKgAAAABJRU5ErkJggg==';
  return nativeImage.createFromDataURL(`data:image/png;base64,${pngBase64}`);
}

function sendOptions() {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.webContents.send('overlay:update-options', {
      preset: state.preset,
      interaction: state.interaction,
      intensity: state.intensity,
    });
  }
}

function rebuildTrayMenu() {
  if (!tray) return;

  const menu = Menu.buildFromTemplate([
    { label: 'yellow-umbrella Overlay', enabled: false },
    { type: 'separator' },
    {
      label: state.running ? 'Pause Effect' : 'Resume Effect',
      click: () => {
        state.running = !state.running;
        overlayWindow?.webContents.send('overlay:toggle-running', state.running);
        rebuildTrayMenu();
      },
    },
    {
      label: 'Preset',
      submenu: PRESETS.map((p) => ({
        label: p.label,
        type: 'radio',
        checked: state.preset === p.id,
        click: () => {
          state.preset = p.id;
          sendOptions();
          rebuildTrayMenu();
        },
      })),
    },
    {
      label: 'Pointer Interaction',
      submenu: INTERACTIONS.map((mode) => ({
        label: mode.charAt(0).toUpperCase() + mode.slice(1),
        type: 'radio',
        checked: state.interaction === mode,
        click: () => {
          state.interaction = mode;
          sendOptions();
          rebuildTrayMenu();
        },
      })),
    },
    {
      label: 'Density',
      submenu: [0.5, 1, 1.5, 2].map((val) => ({
        label: `${val}x`,
        type: 'radio',
        checked: state.intensity === val,
        click: () => {
          state.intensity = val;
          sendOptions();
          rebuildTrayMenu();
        },
      })),
    },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() },
  ]);

  tray.setContextMenu(menu);
}

function createOverlayWindow() {
  const { bounds } = screen.getPrimaryDisplay();

  overlayWindow = new BrowserWindow({
    x: bounds.x,
    y: bounds.y,
    width: bounds.width,
    height: bounds.height,
    transparent: true,
    frame: false,
    backgroundColor: '#00000000',
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    movable: false,
    focusable: false,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  overlayWindow.setAlwaysOnTop(true, 'screen-saver');
  // Click-through across all OS apps while forwarding mousemove for particle interaction
  overlayWindow.setIgnoreMouseEvents(true, { forward: true });

  overlayWindow.loadFile(path.join(__dirname, 'index.html'));
  overlayWindow.webContents.on('did-finish-load', sendOptions);
}

app.whenReady().then(() => {
  createOverlayWindow();

  tray = new Tray(createTrayIcon());
  tray.setToolTip('yellow-umbrella Overlay');
  rebuildTrayMenu();

  screen.on('display-metrics-changed', () => {
    if (!overlayWindow || overlayWindow.isDestroyed()) return;
    const { bounds } = screen.getPrimaryDisplay();
    overlayWindow.setBounds(bounds);
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
