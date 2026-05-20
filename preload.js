const { contextBridge, ipcRenderer } = require('electron')

const { marked } = require('marked')

contextBridge.exposeInMainWorld('api', {
  listNotes: () => ipcRenderer.invoke('notes:list'),
  createNote: () => ipcRenderer.invoke('notes:create'),
  saveNote: (note) => ipcRenderer.invoke('notes:save', note),
  deleteNote: (id) => ipcRenderer.invoke('notes:delete', id),
  exportNote: (note) => ipcRenderer.invoke('notes:export', note),
  renderMarkdown: (md) => marked.parse(md || '')
})
