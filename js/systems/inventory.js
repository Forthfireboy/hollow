// Nút túi đồ + bảng túi đồ: phần trên (vũ khí | kỹ năng, công cụ), phần dưới (kho đồ)
const DAGGER = `<svg viewBox="0 0 64 96" width="70%" height="70%">
  <path d="M32 4 L42 24 L39 62 H25 L22 24 Z" fill="#8d8f94" stroke="#d0d3d8" stroke-width="2"/>
  <path d="M32 10 V60" stroke="#5c5f66" stroke-width="2"/>
  <path d="M25 30l7 4-5 7zM36 47l4 6-6 5zM33 16l5 5-4 3z" fill="#a4532a"/>
  <rect x="17" y="62" width="30" height="7" rx="2" fill="#6e4a2c"/>
  <rect x="27" y="69" width="10" height="18" fill="#4a3020"/>
  <circle cx="32" cy="90" r="5" fill="#8a4a26"/>
</svg>`;

export function createInventory(onOpen) {
  const stage = document.getElementById('stage-frame');
  const ui = 'box-sizing:border-box;border:1px solid rgba(255,255,255,0.35);border-radius:8px;background:rgba(17,19,24,0.78);color:#fff;';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Túi đồ');
  btn.style.cssText = ui + 'position:absolute;left:26.75%;top:2.67%;width:4%;height:7.11%;display:none;padding:0;cursor:pointer;pointer-events:auto;z-index:4;';
  btn.innerHTML = '<svg viewBox="0 0 32 32" width="100%" height="100%" fill="none" stroke="#fff" stroke-width="2"><path d="M8 12h16l2 15H6z"/><path d="M12 12V9a4 4 0 0 1 8 0v3"/></svg>';

  // Ô vuông co theo chiều cao khung game (đơn vị cqh) để vừa cả màn hình nhỏ
  const S = '9cqh';
  const GAP = '1cqh';
  const slot = (kind, label) => `<div data-slot="${kind}" title="${label}" style="${ui}width:${S};height:${S};border-radius:4px"></div>`;
  const grid = (cols, html) => `<div style="display:grid;grid-template-columns:repeat(${cols},${S});gap:${GAP}">${html}</div>`;
  const label = (text) => `<div style="font-size:2.4cqh;opacity:0.7;margin-bottom:0.5cqh">${text}</div>`;

  const panel = document.createElement('div');
  panel.style.cssText = 'position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,0.7);z-index:7;pointer-events:auto;container-type:size;font:bold 16px sans-serif;';
  panel.innerHTML = `
    <div style="${ui}background:rgba(17,19,24,0.95);padding:2cqh;display:flex;flex-direction:column;gap:1.5cqh">
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:3.5cqh">
        <span>TÚI ĐỒ</span>
        <button type="button" data-close style="${ui}font-size:2.8cqh;padding:0.5cqh 2cqh;cursor:pointer">Đóng</button>
      </div>
      <div style="display:flex;gap:${GAP};align-items:flex-start">
        <div>${label('VŨ KHÍ')}
          <div data-slot="weapon" style="${ui}width:calc(2*${S} + ${GAP});height:calc(3*${S} + 2*${GAP} + 2.9cqh);display:flex;flex-direction:column;align-items:center;justify-content:center">
            ${DAGGER}<span style="font-size:2.6cqh">Dao găm gỉ</span>
          </div>
        </div>
        <div>${label('KỸ NĂNG')}${grid(2, slot('skill', 'Kỹ năng').repeat(4))}
          ${label('CÔNG CỤ')}${grid(2, slot('tool', 'Công cụ').repeat(2))}
        </div>
      </div>
      <div style="border-top:1px solid rgba(255,255,255,0.35);padding-top:1.5cqh">${grid(4, slot('bag', 'Kho đồ').repeat(12))}</div>
    </div>`;
  stage.append(btn, panel);

  let isOpen = false;
  const set = (open) => { isOpen = open; panel.style.display = open ? 'flex' : 'none'; };
  btn.addEventListener('click', () => { btn.blur(); set(true); onOpen?.(); });
  panel.querySelector('[data-close]').addEventListener('click', () => set(false));

  return {
    get isOpen() { return isOpen; },
    close() { set(false); },
    setVisible(v) { btn.style.display = v ? 'block' : 'none'; }
  };
}
