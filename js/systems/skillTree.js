// Menu cây kỹ năng: ô ở giữa, hai nhánh mờ sang hai bên
export function createSkillTree(onOpen) {
  const stage = document.getElementById('stage-frame');
  const ui = 'box-sizing:border-box;border:1px solid rgba(255,255,255,0.35);border-radius:8px;color:#fff;';

  // Vùng bấm trong suốt đè lên icon cây kỹ năng (vẽ trên canvas, x=254)
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Cây kỹ năng');
  btn.style.cssText = 'position:absolute;left:31.75%;top:2.67%;width:4%;height:7.11%;display:none;padding:0;border:none;background:transparent;cursor:pointer;pointer-events:auto;z-index:4;';

  const panel = document.createElement('div');
  panel.style.cssText = 'position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,0.7);z-index:7;pointer-events:auto;font:bold 16px sans-serif;';
  panel.innerHTML = `
    <div style="${ui}position:relative;width:80%;height:80%;background:rgba(17,19,24,0.95)">
      <div style="position:absolute;top:12px;left:16px">CÂY KỸ NĂNG</div>
      <div style="position:absolute;bottom:12px;left:16px;display:flex;align-items:center;gap:8px">
        <span style="width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 0 10px 3px #bfe4ff"></span>
        <span>Linh hồn cô đặc: <span data-count>0</span></span>
      </div>
      <button type="button" data-close style="${ui}position:absolute;top:10px;right:12px;background:none;padding:4px 14px;cursor:pointer">Đóng</button>
      <svg viewBox="0 0 400 200" style="position:absolute;inset:12% 5%;width:90%;height:76%" fill="none" stroke="#fff">
        <g opacity="0.3" stroke-width="5">
          <path d="M172 100 H115 L80 65 H20"/>
          <path d="M228 100 H285 L320 135 H380"/>
        </g>
        <rect x="172" y="72" width="56" height="56" rx="6" stroke-width="4" fill="#12151c"/>
      </svg>
    </div>`;
  stage.append(btn, panel);

  let isOpen = false;
  const set = (open) => { isOpen = open; panel.style.display = open ? 'flex' : 'none'; };
  btn.addEventListener('click', () => { btn.blur(); set(true); onOpen?.(); });
  panel.querySelector('[data-close]').addEventListener('click', () => set(false));

  return {
    get isOpen() { return isOpen; },
    close() { set(false); },
    update(visible, condensed) {
      btn.style.display = visible ? 'block' : 'none';
      panel.querySelector('[data-count]').textContent = condensed;
    }
  };
}
