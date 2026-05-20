const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('path')
const fs = require('fs')

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })
  win.loadFile('index.html')
}

app.whenReady().then(() => {
  const userDataPath = app.getPath('userData')
  const notesDir = path.join(userDataPath, 'notes')
  if (!fs.existsSync(notesDir)) fs.mkdirSync(notesDir, { recursive: true })

  ipcMain.handle('notes:list', async () => {
    try {
      const files = fs.readdirSync(notesDir).filter(f => f.endsWith('.md'))
      const notes = files.map(f => {
        const filePath = path.join(notesDir, f)
        const id = path.basename(f, '.md')
        let content = ''
        try { content = fs.readFileSync(filePath, 'utf8') } catch (e) { content = '' }
        const stats = fs.statSync(filePath)
        return { id, body: content, createdAt: stats.ctimeMs, updatedAt: stats.mtimeMs }
      })
      notes.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
      return notes
    } catch (err) {
      console.error('Failed to list notes', err)
      return []
    }
  })

  ipcMain.handle('notes:create', async () => {
    try {
      const id = String(Date.now())
      const filePath = path.join(notesDir, `${id}.md`)
      fs.writeFileSync(filePath, '', 'utf8')
      const stats = fs.statSync(filePath)
      return { id, body: '', createdAt: stats.ctimeMs, updatedAt: stats.mtimeMs }
    } catch (err) {
      console.error('Failed to create note', err)
      return null
    }
  })

  ipcMain.handle('notes:save', async (event, note) => {
    try {
      const id = note.id || String(Date.now())
      const filePath = path.join(notesDir, `${id}.md`)
      fs.writeFileSync(filePath, note.body || '', 'utf8')
      const stats = fs.statSync(filePath)
      return { id, createdAt: stats.ctimeMs, updatedAt: stats.mtimeMs }
    } catch (err) {
      console.error('Failed to save note', err)
      return { error: String(err) }
    }
  })

  ipcMain.handle('notes:delete', async (event, id) => {
    try {
      const filePath = path.join(notesDir, `${id}.md`)
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
      return { success: true }
    } catch (err) {
      console.error('Failed to delete note', err)
      return { success: false, error: String(err) }
    }
  })

  ipcMain.handle('notes:export', async (event, { title = 'note', body = '' }) => {
    try {
      const result = await dialog.showSaveDialog({
        title: 'Export Note',
        defaultPath: `${title}.txt`
      })
      const outPath = result.filePath || (result.filePaths && result.filePaths[0])
      if (result.canceled || !outPath) return { success: false }
      fs.writeFileSync(outPath, `${title}\n\n${body}`, 'utf8')
      return { success: true }
    } catch (err) {
      console.error('Failed to export note', err)
      return { success: false, error: String(err) }
    }
  })

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
