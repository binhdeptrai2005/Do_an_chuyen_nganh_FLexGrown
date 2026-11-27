/* =====================================================================
   FlexGrown – Baki Rigs: mô hình chuyển động riêng cho TỪNG bài tập
   ---------------------------------------------------------------------
   Ý tưởng
   - Một bộ xương nhìn nghiêng (quay mặt sang PHẢI) dùng chung cho mọi bài:
     xương chậu > đùi > cẳng chân > bàn chân, thân > đầu, thân > cánh tay > cẳng tay.
   - Mỗi bài tập chỉ là một BẢNG TƯ THẾ (keys) theo thời gian 0 → 1.
     Bộ máy nội suy mượt (PCHIP), giải IK 2 đoạn cho chân/tay (bàn chân đứng yên
     trên sàn, bàn tay bám thanh tạ/xà/sàn) rồi sinh @keyframes CSS cho từng khớp.
   - Dùng lại đúng hệ có sẵn: .baki-rig / .baki-part / .baki-clock / #baki-aura,
     nên nút Tạm dừng, 0.5x–1.5x và chọn nhịp trong workouts.html chạy y như cũ.

   Quy ước góc (độ)
   - Mọi góc là góc XOAY THEO CHIỀU KIM ĐỒNG HỒ trên màn hình.
   - tr  : góc thân so với phương thẳng đứng, + = ngả ra trước (nhìn sang phải).
   - hd  : cúi/ngửa đầu so với thân, + = cúi.
   - hip : toạ độ khớp háng trong viewBox 260×240. y = null → tự duỗi thẳng chân.
   - aN/aF : đích mắt cá chân (IK). hN/hF : đích cổ tay (IK).
   - fN/fF : góc BÀN CHÂN trong thế giới (0 = phẳng, + = nhón gót lên).
   Mỗi key chỉ cần ghi các kênh thay đổi; kênh còn lại lấy từ `base`.
   Chân/tay xa (F) mặc định bằng chân/tay gần (N).

   Mỗi bài có `phaseCount` nhịp chia đều chu kỳ → khớp với mảng phases trong
   data.js (MOTION_BY_EXERCISE). Pose tại cuối mỗi nhịp là tư thế đặc trưng
   của nhịp đó (nút "tua tới nhịp" dừng đúng ở đó).
   ===================================================================== */

const BakiRigs = (() => {
  'use strict';

  /* ---------- Hình học bộ xương (viewBox 260×240, sàn y=212) ---------- */
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const GROUND = 212;      // mặt sàn
  const AY = 208;          // y mắt cá chân khi bàn chân đặt phẳng trên sàn
  const HF = 205.5;        // y cổ tay khi lòng bàn tay chống sàn
  const L = { thigh: 38, shin: 36, torso: 50, upper: 28, fore: 26, foot: 16 };
  const HIP0 = [130, 134]; // háng ở tư thế gốc (đứng thẳng)

  /* ---------- Hàm hình học dùng khi viết tư thế ---------- */
  const T = (dx, dy) => ({ tr: [dx, dy] });                       // đích gắn vào thân (xoay theo thân)
  const sh = (hip, tr) => [hip[0] + L.torso * Math.sin(tr * D2R), hip[1] - L.torso * Math.cos(tr * D2R)];
  const toeAnkle = (tx, w) => [tx - L.foot * Math.cos(w * D2R), AY - L.foot * Math.sin(w * D2R)]; // mũi chân chạm sàn tại x=tx
  const ballAnkle = (bx, by, w) => [bx - 12 * Math.cos(w * D2R), by - 12 * Math.sin(w * D2R)];    // xoay quanh lòng bàn chân (bx,by)
  const n1 = v => Math.round(v * 10) / 10;

  /* ---------- Vật dụng cầm tay (vẽ trong hệ toạ độ cẳng tay, cổ tay = 130,138) ---------- */
  const plate = (r) => `<circle cx="130" cy="138" r="${r}" fill="#334155"/><circle cx="130" cy="138" r="${n1(r * 0.66)}" fill="#64748b"/><circle cx="130" cy="138" r="${Math.max(2, n1(r * 0.2))}" fill="#e2e8f0"/>`;

  /* =====================================================================
     BỘ GIẢI: nội suy + IK
     ===================================================================== */
  // Nội suy PCHIP tuần hoàn (không vọt quá cực trị, tự dừng mượt ở đỉnh/đáy)
  function makeInterp(times, vals) {
    const Tm = times.slice(), V = vals.slice();
    if (Tm[Tm.length - 1] < 1) { Tm.push(1); V.push(V[0]); }
    const m = Tm.length - 1, h = [], del = [];
    for (let i = 0; i < m; i++) { h[i] = Tm[i + 1] - Tm[i]; del[i] = (V[i + 1] - V[i]) / h[i]; }
    const D = new Array(m + 1);
    for (let i = 0; i <= m; i++) {
      const ip = i === 0 ? m - 1 : i - 1, inx = i === m ? 0 : i;
      const d0 = del[ip], d1 = del[inx];
      if (d0 * d1 <= 0) D[i] = 0;
      else { const w1 = 2 * h[inx] + h[ip], w2 = h[inx] + 2 * h[ip]; D[i] = (w1 + w2) / (w1 / d0 + w2 / d1); }
    }
    return (t) => {
      t = Math.min(1, Math.max(0, t));
      let k = 0;
      while (k < m - 1 && t > Tm[k + 1]) k++;
      const s = (t - Tm[k]) / h[k], s2 = s * s, s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * V[k] + (s3 - 2 * s2 + s) * h[k] * D[k]
           + (-2 * s3 + 3 * s2) * V[k + 1] + (s3 - s2) * h[k] * D[k + 1];
    };
  }

  // IK 2 đoạn: gốc p → đích q, đoạn a & b. side=-1: khớp lệch phía NGƯỢC chiều kim đồng hồ.
  function ik2(p, q, a, b, side) {
    const dx = q[0] - p[0], dy = q[1] - p[1];
    const d = Math.hypot(dx, dy);
    const max = a + b - 0.02, min = Math.abs(a - b) + 0.02;
    const dc = Math.min(max, Math.max(min, d));
    const psi = Math.atan2(dy, dx);
    const cosB = (a * a + dc * dc - b * b) / (2 * a * dc);
    const beta = Math.acos(Math.max(-1, Math.min(1, cosB)));
    const ang = psi + side * beta;
    return {
      joint: [p[0] + a * Math.cos(ang), p[1] + a * Math.sin(ang)],
      end: [p[0] + dc * Math.cos(psi), p[1] + dc * Math.sin(psi)],
      err: Math.max(0, d - max, min - d)
    };
  }
  const dirOf = (R) => [-Math.sin(R * D2R), Math.cos(R * D2R)];          // vector đơn vị sau khi xoay R° (CW) từ hướng "xuống"
  const downAngle = (vx, vy) => Math.atan2(-vx || 0, vy) * R2D;        // góc CW đưa hướng "xuống" về vector v

  /* ---------- Giải 1 tư thế → xoay/dịch cho từng bộ phận + toạ độ thế giới ---------- */
  function solvePose(p, spec) {
    const ks = spec.kneeSide ?? -1, es = spec.elbowSide ?? 1;
    const tr = p.tr, pel = p.pel ?? tr;
    const hip = [p.hip[0], p.hip[1]];
    let err = 0;

    // Chân
    const leg = (s) => {
      let a = p['a' + s] ?? (s === 'F' ? p.aN : null);
      if (Array.isArray(a) && !Number.isFinite(hip[1])) {
        // hip.y = null → duỗi thẳng chân gần (ví dụ nhón gót)
        const dxh = hip[0] - a[0];
        hip[1] = a[1] - Math.sqrt(Math.max(1, (L.thigh + L.shin) ** 2 * 0.9996 - dxh * dxh));
      }
      let thW, snW, knee, ankle;
      if (a) {
        const r = ik2(hip, a, L.thigh, L.shin, ks); err = Math.max(err, r.err);
        thW = downAngle(r.joint[0] - hip[0], r.joint[1] - hip[1]);
        snW = downAngle(r.end[0] - r.joint[0], r.end[1] - r.joint[1]);
        knee = r.joint; ankle = r.end;
      } else {
        thW = p['th' + s] ?? p.thN; snW = thW + (p['kn' + s] ?? p.knN ?? 0);
        const d1 = dirOf(thW), d2 = dirOf(snW);
        knee = [hip[0] + L.thigh * d1[0], hip[1] + L.thigh * d1[1]];
        ankle = [knee[0] + L.shin * d2[0], knee[1] + L.shin * d2[1]];
      }
      const fRel = p['rf' + s] ?? p.rfN;
      const fW = fRel !== undefined ? snW + fRel : (p['f' + s] ?? p.fN ?? 0);
      return { thW, snW, fW, knee, ankle };
    };
    const legN = (p.aN === undefined || p.aN) ? leg('N') : leg('N');
    const legF = leg('F');

    // Vai & tay
    const shoulder = sh(hip, tr);
    const arm = (s) => {
      let h = p['h' + s] ?? (s === 'F' ? p.hN : undefined);
      let uW, fW, elbow, wrist;
      if (h) {
        if (!Array.isArray(h)) {
          const c = Math.cos(tr * D2R), sn = Math.sin(tr * D2R), [dx, dy] = h.tr;
          h = [hip[0] + dx * c - dy * sn, hip[1] + dx * sn + dy * c];
        }
        const r = ik2(shoulder, h, L.upper, L.fore, es); err = Math.max(err, r.err);
        uW = downAngle(r.joint[0] - shoulder[0], r.joint[1] - shoulder[1]);
        fW = downAngle(r.end[0] - r.joint[0], r.end[1] - r.joint[1]);
        elbow = r.joint; wrist = r.end;
      } else {
        uW = -(p['ua' + s] ?? p.uaN ?? 0);
        fW = uW - (p['el' + s] ?? p.elN ?? 0);
        const d1 = dirOf(uW), d2 = dirOf(fW);
        elbow = [shoulder[0] + L.upper * d1[0], shoulder[1] + L.upper * d1[1]];
        wrist = [elbow[0] + L.fore * d2[0], elbow[1] + L.fore * d2[1]];
      }
      return { uW, fW, elbow, wrist };
    };
    const armN = arm('N'), armF = arm('F');
    const hc = dirOf(tr), headC = [
      hip[0] + (3 * Math.cos(tr * D2R) + 73 * Math.sin(tr * D2R)),
      hip[1] + (3 * Math.sin(tr * D2R) - 73 * Math.cos(tr * D2R))
    ];

    const parts = {
      root: [hip[0] - HIP0[0], hip[1] - HIP0[1], pel],
      tr: tr - pel,
      hd: p.hd ?? 0,
      thN: legN.thW - pel, snN: legN.snW - legN.thW, ftN: legN.fW - legN.snW,
      thF: legF.thW - pel, snF: legF.snW - legF.thW, ftF: legF.fW - legF.snW,
      uaN: armN.uW - tr, faN: armN.fW - armN.uW,
      uaF: armF.uW - tr, faF: armF.fW - armF.uW
    };
    const world = {
      hip, shoulder, headC, kneeN: legN.knee, ankleN: legN.ankle, kneeF: legF.knee, ankleF: legF.ankle,
      elbowN: armN.elbow, wristN: armN.wrist, wristF: armF.wrist, tr, pel, footN: legN.fW, footF: legF.fW
    };
    return { parts, world, err };
  }

  /* ---------- Lấy mẫu cả chu kỳ ---------- */
  const PART_KEYS = ['tr', 'hd', 'thN', 'snN', 'ftN', 'thF', 'snF', 'ftF', 'uaN', 'faN', 'uaF', 'faF'];

  function buildChannels(spec) {
    const base = spec.base, keys = spec.keys, chan = {};
    const names = new Set(Object.keys(base));
    keys.forEach(k => Object.keys(k).forEach(n => { if (n !== 't') names.add(n); }));
    names.forEach(name => {
      const get = (k) => (k[name] !== undefined ? k[name] : base[name]);
      const first = get(keys[0]);
      if (first === undefined || first === null) return;
      const kind = (first && first.tr) ? 'tr' : Array.isArray(first) ? 'vec' : 'num';
      const times = keys.map(k => k.t);
      const comp = (v, i) => {
        if (kind === 'num') return v;
        const arr = kind === 'tr' ? v.tr : v;
        return arr[i] === null ? NaN : arr[i];
      };
      const dim = kind === 'num' ? 1 : 2;
      const fns = [];
      for (let i = 0; i < dim; i++) fns.push(makeInterp(times, keys.map(k => comp(get(k), i))));
      chan[name] = { kind, fns };
    });
    return chan;
  }

  function poseAt(chan, t) {
    const p = {};
    for (const name in chan) {
      const c = chan[name];
      if (c.kind === 'num') p[name] = c.fns[0](t);
      else { const v = [c.fns[0](t), c.fns[1](t)]; p[name] = c.kind === 'tr' ? { tr: v } : v; }
    }
    return p;
  }

  const CACHE = {};
  function prepare(mode) {
    if (CACHE[mode]) return CACHE[mode];
    const spec = SPECS[mode];
    const N = spec.samples || 48;
    const chan = spec.keys ? buildChannels(spec) : null;
    const samples = [];
    const prev = {};
    let maxErr = 0;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const pose = chan ? poseAt(chan, t) : Object.assign({}, spec.base, spec.fn(t === 1 ? 0 : t));
      const full = Object.assign({}, spec.base, pose);
      if (!Array.isArray(full.hip)) full.hip = [HIP0[0], HIP0[1]];
      const sol = solvePose(full, spec);
      maxErr = Math.max(maxErr, sol.err);
      // Mở góc để không bị nhảy 360° giữa 2 mẫu liền kề
      PART_KEYS.forEach(k => {
        let v = sol.parts[k];
        if (prev[k] !== undefined) { while (v - prev[k] > 180) v -= 360; while (v - prev[k] < -180) v += 360; }
        prev[k] = sol.parts[k] = v;
      });
      samples.push({ parts: sol.parts, world: sol.world, err: sol.err });
    }
    const out = { spec, samples, maxErr, w0: samples[0].world };
    CACHE[mode] = out;
    return out;
  }

  /* =====================================================================
     SINH CSS (@keyframes theo từng bộ phận, chỉ sinh khi bài được mở)
     ===================================================================== */
  const BASE_CSS = `
.bx-rig .baki-part{transform-box:view-box;animation-timing-function:linear;animation-duration:var(--baki-cycle,2400ms);animation-iteration-count:infinite}
.bx-rig .bx-root,.bx-rig .bx-tr,.bx-rig .bx-thN,.bx-rig .bx-thF{transform-origin:130px 134px}
.bx-rig .bx-hd{transform-origin:130px 80px}
.bx-rig .bx-snN,.bx-rig .bx-snF{transform-origin:130px 172px}
.bx-rig .bx-ftN,.bx-rig .bx-ftF{transform-origin:130px 208px}
.bx-rig .bx-uaN,.bx-rig .bx-uaF{transform-origin:130px 84px}
.bx-rig .bx-faN,.bx-rig .bx-faF{transform-origin:130px 112px}
.bx-rig .bx-cable{transform-origin:0 0}
@media (prefers-reduced-motion: reduce){.bx-rig .baki-part{animation-duration:calc(var(--baki-cycle,2400ms)*1.6)}}`;

  function tf(key, v) {
    if (key === 'root') return `translate(${n1(v[0])}px,${n1(v[1])}px) rotate(${n1(v[2])}deg)`;
    return `rotate(${n1(v)}deg)`;
  }

  function buildCss(mode, data) {
    const { spec, samples } = data;
    const N = samples.length - 1;
    const scope = `.baki-motion-${mode}`;
    let css = '';
    const emit = (cls, name, frames) => {
      const uniq = new Set(frames);
      if (uniq.size === 1) {                       // đứng yên → chỉ gán transform tĩnh
        css += `${scope} .${cls}{transform:${frames[0]}}\n`;
        return;
      }
      let kf = '';
      frames.forEach((f, i) => { kf += `${(i / N * 100).toFixed(3)}%{transform:${f}}`; });
      css += `@keyframes bxk-${mode}-${name}{${kf}}\n${scope} .${cls}{animation-name:bxk-${mode}-${name}}\n`;
    };
    emit('bx-root', 'root', samples.map(s => tf('root', s.parts.root)));
    PART_KEYS.forEach(k => emit('bx-' + k, k, samples.map(s => tf(k, s.parts[k]))));
    (spec.extras || []).forEach(ex => {
      emit(ex.cls, ex.cls, samples.map(s => ex.tf(s.world)));
    });
    if (spec.css) css += spec.css.replace(/__M__/g, scope);
    return css;
  }

  function injectCss(mode, data) {
    if (typeof document === 'undefined') return;
    if (!document.getElementById('bx-css-base')) {
      const b = document.createElement('style'); b.id = 'bx-css-base'; b.textContent = BASE_CSS; document.head.appendChild(b);
    }
    const id = 'bx-css-' + mode;
    if (document.getElementById(id)) return;
    const s = document.createElement('style'); s.id = id; s.textContent = buildCss(mode, data); document.head.appendChild(s);
  }

  /* =====================================================================
     VẼ SVG
     ===================================================================== */
  const DEFS = `<defs>
    <linearGradient id="bxSkin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></linearGradient>
    <linearGradient id="bxPants" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#047857"/></linearGradient>
  </defs>`;
  const COL = { near: '#c2570c', far: '#d18f55', hand: '#b45309', hair: '#111827' };
  const limb = (d, w, c) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;

  function legSvg(s, c) {
    return `<g class="baki-part bx-th${s}">${limb('M130 134 L130 172', 14, c)}
      <g class="baki-part bx-sn${s}">${limb('M130 172 L130 208', 12, c)}${s === 'N' ? '__SHIN_N__' : '__SHIN_F__'}
        <g class="baki-part bx-ft${s}">${limb('M124 208 L146 208', 8, c)}</g>
      </g></g>`;
  }
  function armSvg(s, c, hold) {
    return `<g class="baki-part bx-ua${s}">${limb('M130 84 L130 112', 11, c)}
      <g class="baki-part bx-fa${s}">${limb('M130 112 L130 138', 10, c)}<circle cx="130" cy="140" r="5.5" fill="${COL.hand}"/>${hold || ''}</g></g>`;
  }

  function figureSvg(spec, w0) {
    const shinN = spec.shinN ? spec.shinN(w0) : '', shinF = spec.shinF ? spec.shinF(w0) : '';
    const legN = legSvg('N', COL.near).replace('__SHIN_N__', shinN).replace('__SHIN_F__', '');
    const legF = legSvg('F', COL.far).replace('__SHIN_F__', shinF).replace('__SHIN_N__', '');
    const holdN = spec.hold ? spec.hold(w0, 'N') : '';
    const holdF = spec.hold && spec.holdBoth ? spec.hold(w0, 'F') : '';
    const head = `<g class="baki-part bx-hd"><g transform="translate(133 61)">
        <circle r="14" fill="url(#bxSkin)"/>
        <path d="M-14 -6 L-26 -12 L-15 -14 L-20 -25 L-7 -18 L-2 -30 L5 -18 L15 -22 L12 -10 Q0 -16 -14 -6 Z" fill="${COL.hair}"/>
        <line x1="4" y1="0.5" x2="12" y2="2.5" stroke="${COL.hair}" stroke-width="2.2" stroke-linecap="round"/>
      </g></g>`;
    const torso = `<path d="M118 82 Q131 75 147 85 L143 138 L119 138 Z" fill="url(#bxSkin)" stroke="url(#bxSkin)" stroke-width="3" stroke-linejoin="round"/>
      <path d="M122 104 Q138 113 147 99" stroke="#78350f" stroke-width="2" fill="none" opacity=".5"/>
      <rect x="124" y="70" width="12" height="14" rx="4" fill="${COL.near}"/>`;
    return `
      <g class="baki-part bx-root">
        <g transform="translate(-6 0)">${legF}</g>
        ${legN}
        <g class="baki-part bx-tr">
          <g transform="translate(-5 0)">${armSvg('F', COL.far, holdF)}</g>
          ${torso}${head}
        </g>
        <rect x="117" y="124" width="30" height="26" rx="9" fill="url(#bxPants)"/>
        <g class="baki-part bx-tr">
          ${spec.torsoFront ? spec.torsoFront(w0) : ''}
          ${armSvg('N', COL.near, holdN)}
        </g>
      </g>`;
  }

  function buildSvg(mode, cycleMs) {
    const data = prepare(mode);
    const { spec, w0 } = data;
    injectCss(mode, data);
    const props = spec.props ? spec.props(w0, data) : { back: '', front: '' };
    const [ax, arx] = spec.aura || [130, 62];
    const extra = spec.extraSvg ? spec.extraSvg(w0) : '';
    return `<svg viewBox="0 0 260 240" class="w-full max-h-56 mx-auto select-none" role="img" aria-label="Model Baki Hanma hướng dẫn động tác ${spec.label || ''}">
      ${DEFS}
      <ellipse id="baki-aura" class="baki-aura" cx="${ax}" cy="211" rx="${arx}" ry="8" fill="rgba(16,185,129,0.25)"/>
      <line x1="12" y1="212" x2="248" y2="212" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="4 4"/>
      ${props.back || ''}
      <g id="baki-rig" class="baki-rig baki-phased bx-rig baki-motion-${mode}" style="--baki-cycle:${cycleMs || spec.cycleMs}ms">
        <g class="baki-clock"></g>
        ${extra}
        ${figureSvg(spec, w0)}
      </g>
      ${props.front || ''}
    </svg>`;
  }

  /* =====================================================================
     DANH SÁCH BÀI TẬP (mỗi bài: base + keys; t = thời điểm trong chu kỳ 0→1)
     ===================================================================== */
  const SPECS = {};
  const STAND = { hip: [130, 134], tr: 0, hd: 0, aN: [130, AY], fN: 0, uaN: 0, elN: 0 };

  /* ---------- 1. Bench Press – Đẩy ngực tạ đòn (nằm ngửa trên ghế) ----------
     0–25% Hạ tạ chạm ngực · 25–50% Chạm nhẹ, siết bả vai · 50–75% Đẩy lên · 75–100% Khóa tay ở đỉnh */
  (() => {
    const hip = [176, 150], bx = hip[0] - 50 + 22;     // bar nằm trên ngực (cách vai ~22 về phía chân)
    SPECS['bx-benchpress'] = {
      label: 'đẩy ngực tạ đòn', cycleMs: 5200, aura: [140, 96],
      base: { hip, tr: -90, pel: -90, hd: 0, aN: [hip[0] + 22, AY], fN: 0, hN: [bx - 10, 101] },
      keys: [                                   // lockout: thanh gần thẳng trên vai · chạm ngực: thanh trên ngực dưới
        { t: 0,    hN: [bx - 10, 101] },
        { t: 0.25, hN: [bx + 1, 132] },
        { t: 0.5,  hN: [bx + 1, 132] },
        { t: 0.75, hN: [bx - 6, 113] }
      ],
      hold: () => plate(15),
      props: (w) => {
        const y = w.hip[1] + 15, x0 = w.hip[0] - 118, x1 = w.hip[0] + 24;
        return { back: `
          <rect x="${x0 + 8}" y="${y + 12}" width="9" height="${GROUND - y - 12}" rx="3" fill="#475569"/>
          <rect x="${x1 - 17}" y="${y + 12}" width="9" height="${GROUND - y - 12}" rx="3" fill="#475569"/>
          <rect x="${x0}" y="${y}" width="${x1 - x0}" height="13" rx="6" fill="#334155"/>
          <rect x="${x0 + 3}" y="${y}" width="${x1 - x0 - 6}" height="4" rx="2" fill="#64748b"/>`, front: '' };
      }
    };
  })();

  /* ---------- 2. Squat – Gánh tạ (thanh đòn trên trapezius) ----------
     0–25% Hạ hông về sau · 25–50% Xuống sâu (đùi song song) · 50–75% Đẩy gót bật lên · 75–100% Duỗi hông, siết mông */
  SPECS['bx-squat'] = {
    label: 'squat', cycleMs: 4800, elbowSide: -1,
    base: Object.assign({}, STAND, { hN: T(-6, -46) }),
    keys: [
      { t: 0,    hip: [130, 134], tr: 0,  hd: 0 },
      { t: 0.25, hip: [118, 156], tr: 24, hd: -8 },
      { t: 0.5,  hip: [106, 176], tr: 40, hd: -14 },
      { t: 0.75, hip: [118, 154], tr: 26, hd: -9 }
    ],
    torsoFront: () => `<circle cx="124" cy="88" r="15" fill="#334155"/><circle cx="124" cy="88" r="10" fill="#64748b"/><circle cx="124" cy="88" r="3" fill="#e2e8f0"/>`
  };

  /* ---------- 3. Deadlift – nâng tạ từ sàn ----------
     0–25% Hạ hông, thanh tạ trượt xuống · 25–50% Chạm đáy, lưng thẳng · 50–75% Đạp sàn, kéo qua gối · 75–100% Duỗi hông, siết mông */
  SPECS['bx-deadlift'] = {
    label: 'deadlift', cycleMs: 5600,
    base: Object.assign({}, STAND, { hN: [138, 136] }),
    keys: [
      { t: 0,    hip: [130, 134], tr: 0,  hd: 0,   hN: [139, 138] },
      { t: 0.25, hip: [114, 150], tr: 34, hd: -8,  hN: [145, 164] },
      { t: 0.5,  hip: [100, 168], tr: 62, hd: -18, hN: [149, 198] },
      { t: 0.75, hip: [108, 158], tr: 46, hd: -12, hN: [145, 166] }
    ],
    hold: () => plate(14), aura: [130, 66]
  };

  /* ---------- 4. Overhead Press – Đẩy vai ----------
     0–25% Đẩy qua mặt · 25–50% Khóa tay trên đầu · 50–75% Hạ có kiểm soát · 75–100% Về vị trí ngang vai */
  SPECS['bx-ohpress'] = {
    label: 'đẩy vai', cycleMs: 4400,
    base: Object.assign({}, STAND, { hN: [142, 86] }),
    keys: [
      { t: 0,    hN: [142, 86], hd: 0,  tr: 0 },
      { t: 0.25, hN: [139, 56], hd: -8, tr: -1 },
      { t: 0.5,  hN: [128, 30], hd: 4,  tr: -3 },
      { t: 0.75, hN: [137, 58], hd: -6, tr: -1 }
    ],
    hold: () => plate(12)
  };

  /* ---------- 6. Bicep Curl – Cuốn tay trước ----------
     0–25% Cuốn tạ lên · 25–50% Siết đỉnh biceps · 50–75% Hạ chậm · 75–100% Duỗi tay về điểm đầu */
  SPECS['bx-bicepcurl'] = {
    label: 'cuốn tay trước', cycleMs: 4800, holdBoth: true,
    base: Object.assign({}, STAND, { uaN: 3, elN: 4 }),
    keys: [
      { t: 0,    elN: 4,   uaN: 3 },
      { t: 0.25, elN: 118, uaN: 6 },
      { t: 0.5,  elN: 148, uaN: 10, hd: 3 },
      { t: 0.75, elN: 70,  uaN: 5 }
    ],
    hold: () => plate(9)
  };

  /* ---------- 7. Tricep Dip – Chống đẩy song song ----------
     0–25% Hạ người (khuỷu ~90°) · 25–50% Giữ đáy · 50–75% Đẩy thẳng lên · 75–100% Khóa tay, vai xa tai */
  (() => {
    const hand = [132, 138];
    const body = (shoulder, tr) => [shoulder[0] - L.torso * Math.sin(tr * D2R), shoulder[1] + L.torso * Math.cos(tr * D2R)];
    const hipUp = body([129, 87], 10), hipDn = body([127, 113], 19), hipMid = body([128, 100], 15);
    const leg = (h) => [h[0] - 34, h[1] + 36];
    SPECS['bx-tricepdip'] = {
      label: 'chống đẩy song song', cycleMs: 4400, aura: [118, 70],
      base: { hip: hipUp, tr: 10, hd: -8, hN: hand, aN: leg(hipUp), fN: 40 },
      keys: [
        { t: 0,    hip: hipUp, tr: 10, aN: leg(hipUp), hd: -8 },
        { t: 0.25, hip: hipDn, tr: 19, aN: leg(hipDn), hd: -4 },
        { t: 0.5,  hip: hipDn, tr: 19, aN: leg(hipDn), hd: -4 },
        { t: 0.75, hip: hipMid, tr: 15, aN: leg(hipMid), hd: -6 }
      ],
      props: () => ({
        back: `
          <rect x="97" y="150" width="8" height="${GROUND - 150}" rx="3" fill="#94a3b8"/>
          <rect x="165" y="150" width="8" height="${GROUND - 150}" rx="3" fill="#94a3b8"/>
          <rect x="88" y="143" width="92" height="8" rx="4" fill="#cbd5e1"/>`,
        front: `<rect x="86" y="145" width="96" height="8" rx="4" fill="#64748b"/>` })
    };
  })();

  /* ---------- 8. Plank – Chống đẩy giữ (cẳng tay) ----------
     0–25% Nâng người thành 1 đường thẳng · 25–50% Siết bụng-mông, thở đều · 50–75% Giữ tĩnh · 75–100% Hạ xuống có kiểm soát */
  (() => {
    const A = [58, 192.5], line = (S0) => {                // thân thẳng từ mắt cá → vai (chỉ cần y của vai)
      const dx = Math.sqrt((L.thigh + L.shin + L.torso) ** 2 - (A[1] - S0[1]) ** 2);
      const S = [A[0] + dx, S0[1]];
      const u = [dx, S[1] - A[1]], n = Math.hypot(u[0], u[1]);
      const hip = [A[0] + (L.thigh + L.shin) * u[0] / n, A[1] + (L.thigh + L.shin) * u[1] / n];
      const tr = Math.atan2(S[0] - hip[0], -(S[1] - hip[1])) * R2D;
      return { S, hip, tr };
    };
    const up = line([0, 179]), dn = line([0, 181]), br = line([0, 178.4]);
    SPECS['bx-plank'] = {
      label: 'plank', cycleMs: 6000, aura: [120, 98],
      base: { hip: up.hip, tr: up.tr, hd: -6, aN: A, fN: 75, hN: [up.S[0] + 26, 207] },
      keys: [
        { t: 0,    hip: [dn.hip[0] + 2, dn.hip[1] + 13], tr: dn.tr - 9, aN: [A[0], A[1] + 5], hN: [dn.S[0] + 26, 207], hd: 0 },
        { t: 0.25, hip: up.hip, tr: up.tr, aN: A, hN: [up.S[0] + 26, 207], hd: -6 },
        { t: 0.5,  hip: [br.hip[0], br.hip[1] - 0.8], tr: br.tr, aN: A, hN: [br.S[0] + 26, 207], hd: -6 },
        { t: 0.75, hip: up.hip, tr: up.tr, aN: A, hN: [up.S[0] + 26, 207], hd: -6 }
      ]
    };
  })();

  /* ---------- 9. Lunge – Chùng chân (chân gần bước tới, chân xa là chân sau) ----------
     0–25% Bước chân ra trước · 25–50% Hạ hông, 2 gối 90° · 50–75% Đẩy gót chân trước · 75–100% Bước về đứng thẳng */
  SPECS['bx-lunge'] = {
    label: 'chùng chân', cycleMs: 5600, aura: [136, 76],
    base: { hip: [100, 134], tr: 0, hd: 0, aN: [100, AY], aF: [100, AY], fN: 0, fF: 0, uaN: 2, elN: 6 },
    keys: [
      { t: 0,     hip: [100, 134], tr: 0, aN: [100, AY],  fN: 0,   aF: [100, AY],            fF: 0 },
      { t: 0.125, hip: [106, 140], tr: 2, aN: [140, 188], fN: -12, aF: toeAnkle(116, 12),   fF: 12 },
      { t: 0.25,  hip: [128, 158], tr: 3, aN: [176, AY],  fN: -6,  aF: toeAnkle(116, 40),   fF: 40 },
      { t: 0.5,   hip: [146, 168], tr: 4, aN: [176, AY],  fN: 0,   aF: toeAnkle(116, 75),   fF: 75 },
      { t: 0.75,  hip: [138, 150], tr: 3, aN: [176, AY],  fN: 0,   aF: toeAnkle(116, 55),   fF: 55 },
      { t: 0.9,   hip: [114, 140], tr: 1, aN: [150, 188], fN: -8,  aF: toeAnkle(116, 14),   fF: 14 }
    ]
  };

  /* ---------- 10. Burpee – Nhảy sao ----------
     6 nhịp: Hạ squat chạm sàn · Nhảy chân ra sau (plank) · Chống đẩy xuống-lên · Nhảy chân về sát tay · Bật nhảy cao · Tiếp đất */
  (() => {
    const HX = 152, hand = [HX, HF];
    const plankA = [34, 192.5];
    const lineP = (Sy) => {
      const dx = Math.sqrt((L.thigh + L.shin + L.torso) ** 2 - (plankA[1] - Sy) ** 2);
      const u = [dx, Sy - plankA[1]], n = Math.hypot(u[0], u[1]);
      const hip = [plankA[0] + 74 * u[0] / n, plankA[1] + 74 * u[1] / n];
      const tr = Math.atan2(plankA[0] + dx - hip[0], -(Sy - hip[1])) * R2D;
      return { hip, tr, S: [plankA[0] + dx, Sy] };
    };
    const pk = lineP(HF - 54), pd = lineP(188);
    const sq = { hip: [98, 176], tr: 62 }, sqS = sh(sq.hip, sq.tr);
    const stand = { hip: [112, 134], tr: 0 }, standS = sh(stand.hip, 0);
    const hang = (S) => [S[0] + 3, S[1] + 50];
    const air = { hip: [112, 114], tr: 0 }, airS = sh(air.hip, 0);
    SPECS['bx-burpee'] = {
      label: 'burpee', cycleMs: 6400, aura: [110, 90],
      base: { hip: stand.hip, tr: 0, hd: 0, aN: [112, AY], fN: 0, hN: hang(standS) },
      keys: [
        { t: 0,      hip: stand.hip, tr: 0,       hd: 0,   aN: [112, AY],   fN: 0,  hN: hang(standS) },
        { t: 1 / 6,  hip: sq.hip,    tr: sq.tr,   hd: 10,  aN: [116, AY],   fN: 0,  hN: hand },
        { t: 0.25,   hip: [98, 170], tr: 66,       hd: 10,  aN: [76, 182],   fN: 25, hN: hand },
        { t: 2 / 6,  hip: pk.hip,    tr: pk.tr,   hd: -4,  aN: plankA,      fN: 75, hN: hand },
        { t: 2.5 / 6, hip: pd.hip,   tr: pd.tr,   hd: -4,  aN: plankA,      fN: 75, hN: hand },
        { t: 3 / 6,  hip: pk.hip,    tr: pk.tr,   hd: -4,  aN: plankA,      fN: 75, hN: hand },
        { t: 3.5 / 6, hip: [98, 168], tr: 66,      hd: 8,   aN: [86, 180],   fN: 25, hN: hand },
        { t: 4 / 6,  hip: sq.hip,    tr: sq.tr,   hd: 10,  aN: [116, AY],   fN: 0,  hN: hand },
        { t: 5 / 6,  hip: air.hip,   tr: -4,       hd: -14, aN: [112, 186],  fN: 35, hN: [airS[0] + 6, airS[1] - 52] }
      ]
    };
  })();

  /* ---------- 11. Calf Raise – Nâng bắp chân (đứng mép bậc) ----------
     0–25% Nâng gót lên cao · 25–50% Giữ đỉnh · 50–75% Hạ gót chậm · 75–100% Hạ sâu dưới mép bậc */
  (() => {
    const bx = 150, by = 186;                                // lòng bàn chân ở mép bậc cao 22
    const A = (w) => ballAnkle(bx, by, w);
    SPECS['bx-calfraise'] = {
      label: 'nâng bắp chân', cycleMs: 4400, aura: [150, 74],
      base: { hip: [142, null], tr: 0, hd: 0, aN: A(-16), fN: -16, uaN: 2, elN: 4 },
      keys: [
        { t: 0,    aN: A(-16), fN: -16 },
        { t: 0.25, aN: A(54),  fN: 54 },
        { t: 0.5,  aN: A(54),  fN: 54 },
        { t: 0.75, aN: A(22),  fN: 22 }
      ],
      props: () => ({ back: `<rect x="${bx - 9}" y="${by + 4}" width="76" height="${GROUND - by - 4}" rx="4" fill="#64748b"/><rect x="${bx - 9}" y="${by + 4}" width="76" height="5" rx="2" fill="#94a3b8"/>`, front: '' })
    };
  })();

  /* ---------- 12. Hamstring Curl – Co chân sau (nằm sấp trên máy) ----------
     0–25% Co gót về mông · 25–50% Giữ đỉnh 1 nhịp · 50–75% Hạ chậm · 75–100% Duỗi chân, hông dán đệm */
  (() => {
    const hip = [150, 166];
    SPECS['bx-hamstringcurl'] = {
      label: 'co chân sau', cycleMs: 4400, aura: [150, 86],
      base: { hip, tr: 90, pel: 90, hd: -8, thN: 90, knN: 0, rfN: 0, hN: [hip[0] + 62, hip[1] + 34], elbowSide: 1 },
      keys: [
        { t: 0,    knN: 4 },
        { t: 0.25, knN: 128 },
        { t: 0.5,  knN: 134 },
        { t: 0.75, knN: 62 }
      ],
      shinN: () => `<rect x="115" y="185" width="14" height="14" rx="7" fill="#475569"/><rect x="113" y="188" width="3" height="8" rx="1.5" fill="#94a3b8"/>`,
      props: (w) => {
        const y = w.hip[1] + 16;
        return { back: `
          <rect x="116" y="${y + 12}" width="9" height="${GROUND - y - 12}" rx="3" fill="#475569"/>
          <rect x="222" y="${y + 12}" width="9" height="${GROUND - y - 12}" rx="3" fill="#475569"/>
          <rect x="104" y="${y}" width="140" height="13" rx="6" fill="#334155"/>
          <rect x="108" y="${y}" width="132" height="4" rx="2" fill="#64748b"/>`, front: '' };
      }
    };
  })();

  /* ---------- 13. Yoga – Sun Salutation (Chào mặt trời), 8 nhịp ----------
     1 Giơ tay lên trời · 2 Gập người (Forward Fold) · 3 Low Lunge · 4 Plank · 5 Cobra · 6 Downward Dog · 7 Gập người · 8 Đứng chắp tay */
  (() => {
    const X = 134, HX = 154;
    const fold = { hip: [112, 142], tr: 128 }, foldS = sh(fold.hip, fold.tr);
    const mt = { hip: [X, 134], tr: 0 };
    const up = { hip: [X + 2, 134], tr: -10 }, upS = sh(up.hip, up.tr);
    const lg = { hip: [114, 178], tr: 72 }, lgS = sh(lg.hip, lg.tr);
    const plankA = [38, 192.5];
    const dx = Math.sqrt((124) ** 2 - (plankA[1] - (HF - 54)) ** 2);
    const pk = (() => { const S = [plankA[0] + dx, HF - 54]; const u = [dx, S[1] - plankA[1]], n = Math.hypot(u[0], u[1]);
      const hip = [plankA[0] + 74 * u[0] / n, plankA[1] + 74 * u[1] / n];
      return { hip, tr: Math.atan2(S[0] - hip[0], -(S[1] - hip[1])) * R2D, S }; })();
    const cobra = { hip: [132, 196], tr: 50 }, cobraS = sh(cobra.hip, 50);
    const dogS = [HX - 54 * Math.cos(38 * D2R), HF - 54 * Math.sin(38 * D2R)];
    const dogH = [dogS[0] - 50 * Math.cos(50 * D2R), dogS[1] - 50 * Math.sin(50 * D2R)];
    const dogA = [dogH[0] - Math.sqrt(74 * 74 - (200 - dogH[1]) ** 2), 200];
    SPECS['bx-sunsalutation'] = {
      label: 'chào mặt trời', cycleMs: 14000, samples: 96, aura: [110, 96],
      base: { hip: mt.hip, tr: 0, hd: 0, aN: [X, AY], fN: 0, hN: [X + 14, 98] },
      keys: [
        { t: 0,     hip: mt.hip,   tr: 0,        hd: 0,   aN: [X, AY],           fN: 0,  hN: [X + 14, 98] },
        { t: 1 / 8, hip: up.hip,   tr: up.tr,    hd: -26, aN: [X, AY],           fN: 0,  hN: [upS[0] + 8, upS[1] - 52] },
        { t: 2 / 8, hip: fold.hip, tr: fold.tr,  hd: 34,  aN: [X, AY],           fN: 0,  hN: [HX, HF] },
        { t: 3 / 8, hip: lg.hip,   tr: lg.tr,    hd: -8,  aN: toeAnkle(62, 70),  fN: 70, hN: [HX + 4, HF], aF: [X + 6, AY], fF: 0 },
        { t: 4 / 8, hip: pk.hip,   tr: pk.tr,    hd: -6,  aN: plankA,            fN: 75, hN: [HX, HF], aF: plankA, fF: 75 },
        { t: 5 / 8, hip: cobra.hip, tr: cobra.tr, hd: -32, aN: [60, 206],         fN: 168, hN: [cobraS[0] + 12, HF], aF: [60, 206], fF: 168 },
        { t: 6 / 8, hip: dogH,     tr: 140,       hd: 30,  aN: dogA,              fN: 30, hN: [HX, HF], aF: dogA, fF: 30 },
        { t: 7 / 8, hip: fold.hip, tr: fold.tr,  hd: 34,  aN: [X, AY],           fN: 0,  hN: [HX, HF], aF: [X, AY], fF: 0 }
      ]
    };
  })();

  /* ---------- 14. Lat Pulldown – Kéo cáp xổ xuống (ngồi ở máy) ----------
     0–25% Kéo thanh xuống ngực trên · 25–50% Siết xô 1 nhịp · 50–75% Nhả cáp có kiểm soát · 75–100% Duỗi tay hết, căng xô */
  (() => {
    const hip = [116, 170], pul = [128, 26];
    SPECS['bx-latpulldown'] = {
      label: 'kéo cáp xổ xuống', cycleMs: 4800, aura: [120, 80],
      base: { hip, tr: -8, hd: 0, aN: [hip[0] + 38, AY], fN: 0, hN: [128, 70] },
      keys: [
        { t: 0,    hN: [128, 70],  tr: -8,  hd: 0 },
        { t: 0.25, hN: [128, 126], tr: -16, hd: -4 },
        { t: 0.5,  hN: [126, 130], tr: -18, hd: -6 },
        { t: 0.75, hN: [128, 100], tr: -12, hd: -2 }
      ],
      hold: () => `<circle cx="130" cy="138" r="4.5" fill="#334155"/>`,
      extras: [{ cls: 'bx-cable', tf: (w) => {
        const dx = w.wristN[0] - pul[0], dy = w.wristN[1] - pul[1];
        return `translate(${pul[0]}px,${pul[1]}px) rotate(${n1(downAngle(dx, dy))}deg) scale(1,${n1(Math.hypot(dx, dy))})`; } }],
      extraSvg: () => `<line class="baki-part bx-cable" x1="0" y1="0" x2="0" y2="1" stroke="#94a3b8" stroke-width="2" vector-effect="non-scaling-stroke"/>`,
      props: (w) => {
        const sy = w.hip[1] + 16;
        return { back: `
          <rect x="52" y="22" width="9" height="${GROUND - 22}" rx="3" fill="#94a3b8"/>
          <rect x="52" y="22" width="86" height="8" rx="4" fill="#94a3b8"/>
          <circle cx="${pul[0]}" cy="${pul[1]}" r="7" fill="#475569"/><circle cx="${pul[0]}" cy="${pul[1]}" r="2.5" fill="#e2e8f0"/>
          <rect x="${w.hip[0] - 22}" y="${sy}" width="52" height="12" rx="6" fill="#334155"/>
          <rect x="${w.hip[0] - 4}" y="${sy + 10}" width="9" height="${GROUND - sy - 10}" rx="3" fill="#64748b"/>`,
          front: `<rect x="${w.hip[0] + 24}" y="${w.hip[1] - 17}" width="32" height="13" rx="6" fill="#1f2937"/>` };
      }
    };
  })();

  /* ---------- 15. Chạy bộ trên máy (Treadmill) – chu kỳ 2 bước ----------
     0–25% Chân phải tiếp đất · 25–50% Chân phải đẩy, chân trái vung · 50–75% Chân trái tiếp đất · 75–100% Chân trái đẩy, chân phải vung */
  (() => {
    const smooth = (s) => (1 - Math.cos(Math.PI * s)) / 2;
    const stance = 0.4, reach = 21;
    const legAt = (u) => {                                   // trả về [dx so với hip, y mắt cá, góc bàn chân]
      u = ((u % 1) + 1) % 1;
      if (u < stance) {
        const s = u / stance, w = -8 + 58 * Math.pow(s, 2.2);   // gót chạm → nhón mũi
        return [reach - 2 * reach * s, AY - L.foot * Math.sin(Math.max(0, w) * D2R) * 0.85, w];
      }
      const s = (u - stance) / (1 - stance), e = smooth(s);
      const y0 = (AY - L.foot * Math.sin(50 * D2R) * 0.85) * (1 - e) + AY * e;
      const w = 50 - 58 * e;
      return [-reach + 2 * reach * e, y0 - 46 * Math.pow(Math.sin(Math.PI * s), 1.15), w];
    };
    const hx = 112;
    SPECS['bx-treadmill'] = {
      label: 'chạy bộ trên máy', cycleMs: 1600, samples: 64, aura: [130, 84],
      base: { hip: [hx, 140], tr: 10, hd: -4, aN: [hx, AY], aF: [hx, AY], fN: 0, fF: 0, elN: 92, elF: 92 },
      fn: (t) => {
        const a = legAt(t), b = legAt(t + 0.5);
        const arm = (u) => 38 * Math.cos(2 * Math.PI * (u - 0.4));
        return {
          hip: [hx, 141 + 3 * Math.cos(4 * Math.PI * (t - 0.2))], tr: 10, hd: -4,
          aN: [hx + a[0], a[1]], fN: a[2], aF: [hx + b[0], b[1]], fF: b[2],
          uaN: arm(t), uaF: arm(t + 0.5), elN: 90, elF: 90
        };
      },
      props: () => ({ back: `
          <rect x="30" y="212" width="190" height="14" rx="7" fill="#1e293b"/>
          <rect x="214" y="104" width="9" height="108" rx="4" fill="#64748b"/>
          <path d="M216 108 L196 98" stroke="#64748b" stroke-width="7" stroke-linecap="round"/>
          <rect x="186" y="86" width="30" height="16" rx="4" fill="#334155" transform="rotate(-14 201 94)"/>`, front: '' }),
      extraSvg: () => `<line class="baki-part bx-belt" x1="38" y1="219" x2="212" y2="219" stroke="#64748b" stroke-width="3" stroke-dasharray="10 10" stroke-linecap="round"/>`,
      css: `@keyframes bxk-belt{from{stroke-dashoffset:0}to{stroke-dashoffset:100}}__M__ .bx-belt{animation-name:bxk-belt}`
    };
  })();

  /* =====================================================================
     API CÔNG KHAI
     ===================================================================== */
  const api = {
    has: (mode) => Object.prototype.hasOwnProperty.call(SPECS, mode),
    modes: () => Object.keys(SPECS),
    defaultCycle: (mode) => (SPECS[mode] ? SPECS[mode].cycleMs : null),
    render: (mode, cycleMs) => buildSvg(mode, cycleMs),
    _debug: (mode) => prepare(mode)          // dùng khi kiểm thử: mẫu, toạ độ thế giới, sai số IK
  };
  return api;
})();

if (typeof module !== 'undefined' && module.exports) module.exports = BakiRigs;
