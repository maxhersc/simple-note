const api = window.api
const api = window.api

let notes = []
let currentIndex = 0

const editor = document.getElementById('editor-area')
const status = document.getElementById('status')

let saveTimer = null
const SAVE_DELAY = 700
let wheelCooldown = false

async function init() {
  notes = (await api.listNotes()) || []
  if (!notes.length) {
    const n = await api.createNote()
    if (n) notes = [n]
  }
  currentIndex = 0
  showCurrent()
}

function showCurrent() {
  const note = notes[currentIndex]
  editor.value = note ? (note.body || '') : ''
  updateStatus()
  setTimeout(() => editor.focus(), 50)
}

function updateStatus() {
  status.textContent = `${currentIndex + 1} / ${notes.length}`
}

function scheduleSave() {
  if (!notes[currentIndex]) return
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(async () => {
    const note = notes[currentIndex]
    const res = await api.saveNote({ id: note.id, body: note.body })
    if (res && res.id) note.id = res.id
    if (res && res.updatedAt) note.updatedAt = res.updatedAt
    saveTimer = null
  }, SAVE_DELAY)
}

editor.addEventListener('input', () => {
  if (!notes[currentIndex]) return
  notes[currentIndex].body = editor.value
  scheduleSave()
})

async function navigateTo(newIndex) {
  if (newIndex === currentIndex) return
  if (newIndex < 0 || newIndex > notes.length - 1) return
  if (saveTimer) { clearTimeout(saveTimer); await api.saveNote({ id: notes[currentIndex].id, body: notes[currentIndex].body }); saveTimer = null }
  currentIndex = newIndex
  showCurrent()
}

async function createAndOpen() {
  if (saveTimer) { clearTimeout(saveTimer); await api.saveNote({ id: notes[currentIndex].id, body: notes[currentIndex].body }); saveTimer = null }
  const n = await api.createNote()
  if (n) {
    notes.push(n)
    currentIndex = notes.length - 1
    showCurrent()
  }
}

async function handleSwipeLeft() {
  if (currentIndex >= notes.length - 1) await createAndOpen()
  else await navigateTo(currentIndex + 1)
}

async function handleSwipeRight() {
  if (currentIndex > 0) await navigateTo(currentIndex - 1)
}

// touch swipe
let touchStartX = null
let touchLastX = null
editor.addEventListener('touchstart', (e) => {
  if (e.touches.length !== 1) return
  touchStartX = e.touches[0].clientX
  touchLastX = touchStartX
})
editor.addEventListener('touchmove', (e) => {
  if (touchStartX === null) return
  touchLastX = e.touches[0].clientX
})
editor.addEventListener('touchend', async () => {
  if (touchStartX === null) return
  const dx = touchLastX - touchStartX
  if (Math.abs(dx) > 60) {
    if (dx < 0) await handleSwipeLeft()
    else await handleSwipeRight()
  }
  touchStartX = null
  touchLastX = null
})

// trackpad horizontal scroll
editor.addEventListener('wheel', (e) => {
  if (wheelCooldown) return
  const dx = e.deltaX
  const dy = e.deltaY
  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 60) {
    wheelCooldown = true
    if (dx < 0) handleSwipeLeft()
    else handleSwipeRight()
    setTimeout(() => (wheelCooldown = false), 300)
  }
})

// keyboard (Alt+ArrowRight = next, Alt+ArrowLeft = previous)
document.addEventListener('keydown', (e) => {
  if (e.altKey && e.key === 'ArrowRight') { e.preventDefault(); handleSwipeLeft() }
  if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); handleSwipeRight() }
})

window.addEventListener('DOMContentLoaded', init)
  bodyInput.addEventListener('input', () => { debounceSave(); updatePreview(); })
deleteBtn.addEventListener('click', deleteCurrentNote)
exportBtn.addEventListener('click', exportCurrentNote)

window.addEventListener('DOMContentLoaded', loadNotes)
