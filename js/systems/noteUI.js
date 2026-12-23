export function createNoteUI(onToggle, onClose) {
  const interactBtn = document.getElementById('interact-btn');
  const modal = document.getElementById('note-modal');
  const titleEl = document.getElementById('note-title');
  const bodyEl = document.getElementById('note-body');
  const closeBtn = document.getElementById('close-note');

  let activeNote = null;
  let isOpen = false;

  function open(note) {
    if (!note) return;
    isOpen = true;
    titleEl.textContent = note.title;
    bodyEl.textContent = note.text;
    modal.classList.add('show');
    modal.style.display = 'flex';
    onToggle?.(true);
  }

  function close() {
    if (!isOpen) return;
    const closedId = activeNote?.id || null;
    isOpen = false;
    modal.classList.remove('show');
    modal.style.display = 'none';
    onToggle?.(false);
    onClose?.(closedId);
  }

  interactBtn.addEventListener('click', () => open(activeNote));
  closeBtn.addEventListener('click', close);

  return {
    get isOpen() { return isOpen; },
    get activeNote() { return activeNote; },
    openCurrent() { open(activeNote); },
    close,
    updateProximity(player, notes) {
      const px = player.x + player.width / 2;
      const py = player.y + player.height / 2;
      activeNote = notes.find((n) => {
        const nx = n.x + n.width / 2;
        const ny = n.y + n.height / 2;
        return Math.hypot(px - nx, py - ny) <= n.interactRadius;
      }) || null;
      interactBtn.style.display = activeNote ? 'block' : 'none';
    }
  };
}
