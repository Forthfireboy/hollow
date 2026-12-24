// Nút túi đồ cạnh icon cây kỹ năng + bảng túi đồ (chưa có vật phẩm)
export function createInventory(onOpen) {
  const stage = document.getElementById('stage-frame');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Túi đồ');
  // Cạnh icon cây kỹ năng (x=214, 32px trên khung 800x450)
  btn.style.cssText = 'position:absolute;left:26.75%;top:2.67%;width:4%;height:7.11%;display:none;padding:0;box-sizing:border-box;border:1px solid rgba(255,255,255,0.35);border-radius:8px;background:rgba(17,19,24,0.78);cursor:pointer;pointer-events:auto;z-index:4;';
  btn.innerHTML = '<svg viewBox="0 0 32 32" width="100%" height="100%" fill="none" stroke="#fff" stroke-width="2"><path d="M8 12h16l2 15H6z"/><path d="M12 12V9a4 4 0 0 1 8 0v3"/></svg>';

  const panel = document.createElement('div');
  panel.style.cssText = 'position:absolute;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;gap:12px;background:rgba(0,0,0,0.75);color:#fff;z-index:7;pointer-events:auto;font:bold 16px sans-serif;';
  const slots = '<div style="width:44px;height:44px;border:1px solid #888;background:#12151c"></div>'.repeat(12);
  panel.innerHTML = `<div>TÚI ĐỒ</div><div style="display:grid;grid-template-columns:repeat(4,44px);gap:8px">${slots}</div><button type="button" style="padding:6px 16px;cursor:pointer">Đóng</button>`;
  stage.append(btn, panel);

  let isOpen = false;
  const set = (open) => { isOpen = open; panel.style.display = open ? 'flex' : 'none'; };
  btn.addEventListener('click', () => { btn.blur(); set(true); onOpen?.(); });
  panel.querySelector('button').addEventListener('click', () => set(false));

  return {
    get isOpen() { return isOpen; },
    close() { set(false); },
    setVisible(v) { btn.style.display = v ? 'block' : 'none'; }
  };
}
