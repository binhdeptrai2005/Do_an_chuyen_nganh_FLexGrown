/* =============================================
   FlexGrown – Workout Module & Baki 2D Animation Registry
   Danh sách 16 bài tập, bộ lọc, Animation Registry, ghi log & tính calo METs
   ============================================= */

const FlexWorkout = (() => {
  'use strict';

  const WORKOUTS_KEY = 'fg_workouts';
  const LOGS_KEY     = 'fg_workout_logs';

  /* ---------- Rigid Limb Kinematics Engine (Fixed Bone Lengths + 2-Bone IK + FK) ---------- */
  const KIN = {
    easeInOut(t) {
      const c = Math.max(0, Math.min(1, t));
      return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
    },
    lerp(a, b, t) {
      return a + (b - a) * t;
    },
    /* 2-bone IK via exact circle-circle intersection: preserves L1 & L2 100% */
    solve2BoneIK(root, target, L1, L2, bendSign) {
      const dx = target.x - root.x;
      const dy = target.y - root.y;
      const rawD = Math.hypot(dx, dy) || 0.001;
      const minD = Math.abs(L1 - L2) + 0.05;
      const maxD = L1 + L2 - 0.05;
      const d = Math.max(minD, Math.min(maxD, rawD));
      const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
      const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
      const ux = dx / rawD;
      const uy = dy / rawD;
      const midX = root.x + a * ux;
      const midY = root.y + a * uy;
      return {
        x: midX - bendSign * h * uy,
        y: midY + bendSign * h * ux
      };
    },
    bezierArcLength(p0, p1, p2, samples = 20) {
      let len = 0;
      let prevX = p0.x;
      let prevY = p0.y;
      for (let i = 1; i <= samples; i++) {
        const t = i / samples;
        const mt = 1 - t;
        const x = mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x;
        const y = mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y;
        len += Math.hypot(x - prevX, y - prevY);
        prevX = x;
        prevY = y;
      }
      return len;
    },
    /* Conserves spine arc length L_spine while anchoring knees & hands on mat */
    solveCatCowSpine(L_spine, archY, knee, hand, L_thigh, L_arm) {
      const centerX = (knee.x + hand.x) / 2;
      let lo = 24;
      let hi = L_spine / 2;
      for (let i = 0; i < 14; i++) {
        const half = (lo + hi) / 2;
        const hipX = centerX - half;
        const shX = centerX + half;
        const hipY = knee.y - Math.sqrt(Math.max(1, L_thigh * L_thigh - Math.pow(hipX - knee.x, 2)));
        const shY = hand.y - Math.sqrt(Math.max(1, L_arm * L_arm - Math.pow(shX - hand.x, 2)));
        const mid = { x: centerX, y: (hipY + shY) / 2 + archY };
        const arc = this.bezierArcLength({ x: hipX, y: hipY }, mid, { x: shX, y: shY }, 16);
        if (arc > L_spine) hi = half;
        else lo = half;
      }
      const half = (lo + hi) / 2;
      const hip = {
        x: centerX - half,
        y: knee.y - Math.sqrt(Math.max(1, L_thigh * L_thigh - Math.pow(centerX - half - knee.x, 2)))
      };
      const shoulder = {
        x: centerX + half,
        y: hand.y - Math.sqrt(Math.max(1, L_arm * L_arm - Math.pow(centerX + half - hand.x, 2)))
      };
      const midBack = { x: centerX, y: (hip.y + shoulder.y) / 2 + archY };
      return { hip, shoulder, midBack };
    }
  };

  /* ---------- SVG Defs dùng chung cho Model Baki Hanma ---------- */
  const BAKI_SVG_DEFS = `
    <defs>
      <linearGradient id="bakiSkin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f59e0b"/>
        <stop offset="100%" stop-color="#b45309"/>
      </linearGradient>
      <linearGradient id="bakiSkinStroke" gradientUnits="userSpaceOnUse" x1="0" y1="40" x2="0" y2="190">
        <stop offset="0%" stop-color="#f59e0b"/>
        <stop offset="100%" stop-color="#b45309"/>
      </linearGradient>
      <linearGradient id="bakiPants" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#10b981"/>
        <stop offset="100%" stop-color="#047857"/>
      </linearGradient>
      <linearGradient id="bakiLimb" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="200">
        <stop offset="0%" stop-color="#f59e0b"/>
        <stop offset="100%" stop-color="#b45309"/>
      </linearGradient>
    </defs>`;

  /* ---------- Rig 1: Pull-up (Hít xà đơn) ---------- */
  function renderPullupRig(cycleMs) {
    const limb = 'stroke="url(#bakiLimb)" stroke-linecap="round" stroke-linejoin="round" fill="none"';
    return `
      <line x1="25" y1="190" x2="195" y2="190" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="4 4"/>
      <ellipse id="baki-aura" cx="110" cy="189" rx="46" ry="7" fill="rgba(16,185,129,0.22)" class="baki-aura"/>
      <line x1="44" y1="16" x2="44" y2="190" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
      <line x1="176" y1="16" x2="176" y2="190" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
      <line x1="38" y1="16" x2="182" y2="16" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>
      <g id="baki-rig" class="baki-rig baki-phased baki-motion-pullup" style="--baki-cycle:${cycleMs}ms">
        <g class="baki-clock"></g>
        <g class="baki-part pu-body">
          <path d="M100 124 L98 148 L98 170" ${limb} stroke-width="11"/>
          <path d="M120 124 L122 148 L122 170" ${limb} stroke-width="11"/>
          <path d="M98 171 L91 174" ${limb} stroke-width="7"/>
          <path d="M122 171 L129 174" ${limb} stroke-width="7"/>
          <path d="M86 66 L134 66 L124 110 L96 110 Z" fill="url(#bakiSkin)"/>
          <path d="M90 74 Q110 86 130 74" stroke="#78350f" stroke-width="2" fill="none" opacity=".5"/>
          <path d="M95 104 L125 104 L128 130 L112 126 L110 116 L108 126 L92 130 Z" fill="url(#bakiPants)"/>
          <rect x="105" y="58" width="10" height="11" rx="4" fill="url(#bakiLimb)"/>
          <circle cx="110" cy="48" r="12" fill="url(#bakiSkin)"/>
          <path d="M98 42 L93 30 L102 35 L107 24 L112 34 L119 25 L121 36 L127 31 L122 43 Q110 37 98 42 Z" fill="#111827"/>
          <line x1="103.2" y1="48.0" x2="107.8" y2="49.5" stroke="#111827" stroke-width="1.8" stroke-linecap="round"/>
          <line x1="116.8" y1="48.0" x2="112.2" y2="49.5" stroke="#111827" stroke-width="1.8" stroke-linecap="round"/>
          <g class="baki-part pv-sh-pl pu-upper-l">
            <path d="M90 70 L86 43" ${limb} stroke-width="10"/>
            <g class="baki-part pv-el-pl pu-fore-l">
              <path d="M86 43 L82 16" ${limb} stroke-width="9"/>
              <circle cx="82" cy="16" r="5.5" fill="#b45309"/>
            </g>
          </g>
          <g class="baki-part pv-sh-pr pu-upper-r">
            <path d="M130 70 L134 43" ${limb} stroke-width="10"/>
            <g class="baki-part pv-el-pr pu-fore-r">
              <path d="M134 43 L138 16" ${limb} stroke-width="9"/>
              <circle cx="138" cy="16" r="5.5" fill="#b45309"/>
            </g>
          </g>
        </g>
      </g>`;
  }

  /* ---------- Rig 2: Push-up (Hít đất – góc nhìn ngang) ---------- */
  function renderPushupRig(cycleMs) {
    const limb = 'stroke="url(#bakiLimb)" stroke-linecap="round" stroke-linejoin="round" fill="none"';
    return `
      <ellipse id="baki-aura" cx="110" cy="186" rx="76" ry="8" fill="rgba(16,185,129,0.24)" class="baki-aura"/>
      <line x1="16" y1="186" x2="204" y2="186" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="4 4"/>
      <g id="baki-rig" class="baki-rig baki-phased baki-motion-pushup" style="--baki-cycle:${cycleMs}ms">
        <g class="baki-clock"></g>
        <g class="baki-part pv-psh-toe psh-body">
          <!-- Chân xa camera tạo chiều sâu -->
          <path d="M36 182 L94 155" stroke="#b45309" stroke-width="11" stroke-linecap="round" opacity=".65"/>
          <!-- Chân gần camera -->
          <path d="M32 184 L36 182 L96 154" ${limb} stroke-width="12"/>
          <!-- Quần tập -->
          <g transform="rotate(-24 98 152)">
            <rect x="82" y="142" width="32" height="21" rx="8" fill="url(#bakiPants)"/>
            <rect x="110" y="139" width="54" height="23" rx="10" fill="url(#bakiSkin)"/>
            <path d="M122 146 Q142 141 158 147" stroke="#78350f" stroke-width="2" fill="none" opacity=".45"/>
          </g>
          <!-- Đầu & tóc gai Baki -->
          <circle cx="176" cy="116" r="13" fill="url(#bakiSkin)"/>
          <path d="M164 110 L158 98 L169 103 L175 92 L180 103 L189 96 L186 108 Q175 103 164 110 Z" fill="#111827"/>
          <line x1="180" y1="117" x2="187" y2="119" stroke="#111827" stroke-width="2" stroke-linecap="round"/>
          <!-- Tay chống sàn (khớp vai -> khuỷu -> bàn tay bám sàn) -->
          <g class="baki-part pv-psh-shoulder psh-upper">
            <path d="M158 127 L154 155" ${limb} stroke-width="10"/>
            <g class="baki-part pv-psh-elbow psh-fore">
              <path d="M154 155 L160 182" ${limb} stroke-width="9"/>
              <path d="M158 182 L170 182" stroke="#b45309" stroke-width="7" stroke-linecap="round"/>
            </g>
          </g>
        </g>
      </g>`;
  }

  /* ---------- Rig 3: Cat-Cow Pose (Con mèo – Con bò – góc nhìn ngang, Bezier bảo toàn chiều dài cột sống) ---------- */
  function renderCatCowRig(cycleMs) {
    const limb = 'stroke="url(#bakiLimb)" stroke-linecap="round" stroke-linejoin="round" fill="none"';
    return `
      <rect x="18" y="182" width="184" height="6" rx="3" fill="#10b981" opacity="0.75"/>
      <ellipse id="baki-aura" cx="110" cy="184" rx="70" ry="7" fill="rgba(16,185,129,0.20)" class="baki-aura"/>
      <g id="baki-rig" class="baki-rig baki-kinematic" style="--baki-cycle:${cycleMs}ms">
        <!-- Chân xa & Tay xa -->
        <path id="cc-s-leg-far" d="M32 180 L58 180 L62 124" stroke="#b45309" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".6"/>
        <path id="cc-s-arm-far" d="M154 124 L154 180 L164 180" stroke="#b45309" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".6"/>
        <!-- Chân gần neo gối tại (62, 178) -->
        <path d="M36 178 L62 178" ${limb} stroke-width="12"/>
        <line id="cc-s-thigh" x1="62" y1="178" x2="62" y2="124" ${limb} stroke-width="12"/>
        <!-- Tay gần neo cổ tay tại (158, 178) -->
        <path d="M158 178 L170 178" ${limb} stroke-width="8"/>
        <line id="cc-s-arm" x1="158" y1="178" x2="158" y2="124" ${limb} stroke-width="10"/>
        <circle cx="158" cy="178" r="4.5" fill="#b45309"/>
        <!-- Đường cong cột sống Bezier bảo toàn độ dài L_spine -->
        <path id="cc-s-spine" d="M62 124 Q110 124 158 124" stroke="url(#bakiSkinStroke)" stroke-width="23" stroke-linecap="round" fill="none"/>
        <!-- Quần tập tại hông -->
        <g id="cc-s-pelvis" transform="translate(62,124)">
          <rect x="-12" y="-12" width="28" height="24" rx="9" fill="url(#bakiPants)"/>
        </g>
        <!-- Cổ & Đầu FK từ vai -->
        <g id="cc-s-head" transform="translate(158,124)">
          <rect x="-2" y="-7" width="14" height="11" rx="4" fill="url(#bakiLimb)"/>
          <circle cx="18" cy="-4" r="12.5" fill="url(#bakiSkin)"/>
          <path d="M7 -11 L2 -22 L12 -17 L17 -27 L22 -17 L30 -23 L27 -12 Q17 -17 7 -11 Z" fill="#111827"/>
          <line x1="21" y1="-3" x2="28" y2="-1" stroke="#111827" stroke-width="2" stroke-linecap="round"/>
        </g>
      </g>`;
  }

  /* ---------- Rig 4A: Barbell Bench Press – FRONT VIEW (2-Bone IK cứng) ---------- */
  function renderBenchFrontRig(cycleMs) {
    const limb = 'stroke="url(#bakiLimb)" stroke-linecap="round" stroke-linejoin="round" fill="none"';
    return `
      <line x1="16" y1="186" x2="204" y2="186" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="4 4"/>
      <ellipse id="baki-aura" cx="110" cy="186" rx="68" ry="8" fill="rgba(16,185,129,0.22)" class="baki-aura"/>
      <line x1="56" y1="36" x2="56" y2="186" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
      <line x1="164" y1="36" x2="164" y2="186" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
      <rect x="78" y="180" width="64" height="6" rx="3" fill="#475569"/>
      <rect x="104" y="128" width="12" height="54" rx="2" fill="#475569"/>
      <rect x="84" y="106" width="52" height="24" rx="6" fill="#334155"/>
      <g id="baki-rig" class="baki-rig baki-kinematic" style="--baki-cycle:${cycleMs}ms">
        <!-- Đầu & thân cố định trên ghế -->
        <circle cx="110" cy="86" r="11" fill="url(#bakiSkin)"/>
        <path d="M99 82 L95 72 L103 76 L108 67 L112 76 L118 68 L120 77 L125 73 L121 82 Q110 77 99 82 Z" fill="#111827"/>
        <rect x="86" y="95" width="48" height="22" rx="9" fill="url(#bakiSkin)"/>
        <path d="M94 103 Q110 110 126 103" stroke="#78350f" stroke-width="2" fill="none" opacity=".45"/>
        <path d="M92 124 L64 134 L60 182" ${limb} stroke-width="13"/>
        <path d="M128 124 L156 134 L160 182" ${limb} stroke-width="13"/>
        <path d="M60 182 L52 184" ${limb} stroke-width="8"/>
        <path d="M160 182 L168 184" ${limb} stroke-width="8"/>
        <rect x="88" y="114" width="44" height="20" rx="7" fill="url(#bakiPants)"/>
        <!-- Cánh tay TRÁI (2-bone IK) -->
        <line id="bp-f-up-l" x1="86" y1="105" x2="77" y2="75" ${limb} stroke-width="10"/>
        <line id="bp-f-fo-l" x1="77" y1="75" x2="68" y2="44" ${limb} stroke-width="9"/>
        <circle id="bp-f-hd-l" cx="68" cy="44" r="5" fill="#b45309"/>
        <!-- Cánh tay PHẢI (2-bone IK) -->
        <line id="bp-f-up-r" x1="134" y1="105" x2="143" y2="75" ${limb} stroke-width="10"/>
        <line id="bp-f-fo-r" x1="143" y1="75" x2="152" y2="44" ${limb} stroke-width="9"/>
        <circle id="bp-f-hd-r" cx="152" cy="44" r="5" fill="#b45309"/>
        <!-- Thanh đòn tịnh tiến dọc trục Y -->
        <g id="bp-f-bar" transform="translate(0, 44)">
          <line x1="20" y1="0" x2="200" y2="0" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
          <rect x="28" y="-19" width="9" height="38" rx="3" fill="#1e293b" stroke="#10b981" stroke-width="1.5"/>
          <rect x="39" y="-15" width="7" height="30" rx="2" fill="#334155"/>
          <rect x="183" y="-19" width="9" height="38" rx="3" fill="#1e293b" stroke="#10b981" stroke-width="1.5"/>
          <rect x="174" y="-15" width="7" height="30" rx="2" fill="#334155"/>
        </g>
      </g>`;
  }

  /* ---------- Rig 4B: Barbell Bench Press – SIDE VIEW ---------- */
  function renderBenchSideRig(cycleMs) {
    const limb = 'stroke="url(#bakiLimb)" stroke-linecap="round" stroke-linejoin="round" fill="none"';
    return `
      <line x1="16" y1="186" x2="204" y2="186" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="4 4"/>
      <ellipse id="baki-aura" cx="110" cy="186" rx="74" ry="8" fill="rgba(16,185,129,0.22)" class="baki-aura"/>
      <!-- Ghế phẳng góc nhìn ngang -->
      <line x1="48" y1="150" x2="48" y2="185" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
      <line x1="146" y1="150" x2="146" y2="185" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
      <rect x="34" y="138" width="128" height="12" rx="4" fill="#334155"/>
      <!-- Trụ giá đỡ tạ -->
      <line x1="68" y1="54" x2="68" y2="185" stroke="#94a3b8" stroke-width="4" stroke-linecap="round" opacity=".55"/>
      <g id="baki-rig" class="baki-rig baki-phased baki-motion-bench-side" style="--baki-cycle:${cycleMs}ms">
        <g class="baki-clock"></g>
        <!-- Chân xa & chân gần đặt vững sàn -->
        <path d="M138 126 L172 130 L176 182" stroke="#b45309" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".65"/>
        <path d="M136 126 L174 130 L178 183" ${limb} stroke-width="12"/>
        <path d="M178 183 L188 183" ${limb} stroke-width="7"/>
        <!-- Quần & thân trên nằm trên ghế -->
        <rect x="112" y="116" width="32" height="22" rx="8" fill="url(#bakiPants)"/>
        <rect x="60" y="114" width="56" height="24" rx="10" fill="url(#bakiSkin)"/>
        <path d="M72 121 Q90 116 108 122" stroke="#78350f" stroke-width="2" fill="none" opacity=".45"/>
        <!-- Đầu & tóc gai Baki -->
        <circle cx="46" cy="124" r="12" fill="url(#bakiSkin)"/>
        <path d="M36 116 L28 106 L39 110 L43 99 L49 109 L57 102 L55 113 Q45 109 36 116 Z" fill="#111827"/>
        <line x1="48" y1="118" x2="54" y2="119" stroke="#111827" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Tay đẩy tạ -->
        <g class="baki-part pv-bp-s-sh bp-s-upper">
          <path d="M74 122 L76 94" ${limb} stroke-width="10"/>
          <g class="baki-part pv-bp-s-el bp-s-fore">
            <path d="M76 94 L78 58" ${limb} stroke-width="9"/>
            <circle cx="78" cy="58" r="5" fill="#b45309"/>
          </g>
        </g>
        <!-- Bánh tạ nhìn từ cạnh -->
        <g class="baki-part bp-s-bar">
          <circle cx="78" cy="58" r="20" fill="#1e293b" stroke="#10b981" stroke-width="2.5" opacity=".92"/>
          <circle cx="78" cy="58" r="6" fill="#94a3b8"/>
        </g>
      </g>`;
  }

  /* ---------- Rig 1B: Pull-up – SIDE VIEW (Rigid Limb FK + 2-Bone IK, neo bàn tay cố định) ---------- */
  function renderPullupSideRig(cycleMs) {
    const limb = 'stroke="url(#bakiLimb)" stroke-linecap="round" stroke-linejoin="round" fill="none"';
    return `
      <line x1="25" y1="190" x2="195" y2="190" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="4 4"/>
      <ellipse id="baki-aura" cx="110" cy="189" rx="46" ry="7" fill="rgba(16,185,129,0.22)" class="baki-aura"/>
      <line x1="118" y1="16" x2="118" y2="190" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round" opacity=".5"/>
      <circle cx="118" cy="16" r="6" fill="#64748b"/>
      <g id="baki-rig" class="baki-rig baki-kinematic" style="--baki-cycle:${cycleMs}ms">
        <!-- Thân người FK từ vai xuống chân -->
        <line id="pu-s-shin"  x1="112" y1="151" x2="112" y2="177" ${limb} stroke-width="10"/>
        <line id="pu-s-thigh" x1="112" y1="125" x2="112" y2="151" ${limb} stroke-width="12"/>
        <line id="pu-s-foot"  x1="112" y1="177" x2="120" y2="179" ${limb} stroke-width="7"/>
        <path id="pu-s-torso" d="M112 81 L112 125" stroke="url(#bakiSkinStroke)" stroke-width="24" stroke-linecap="round"/>
        <g id="pu-s-pants" transform="translate(112,125)">
          <rect x="-12" y="-8" width="24" height="22" rx="7" fill="url(#bakiPants)"/>
        </g>
        <!-- Cổ & Đầu FK từ vai -->
        <g id="pu-s-head" transform="translate(112,81)">
          <rect x="-5" y="-11" width="10" height="11" rx="4" fill="url(#bakiLimb)"/>
          <circle cx="2" cy="-21" r="11.5" fill="url(#bakiSkin)"/>
          <path d="M-9 -27 L-15 -37 L-5 -33 L-1 -43 L5 -34 L12 -41 L11 -30 Q1 -34 -9 -27 Z" fill="#111827"/>
          <line x1="5" y1="-20" x2="11" y2="-19" stroke="#111827" stroke-width="1.8" stroke-linecap="round"/>
        </g>
        <!-- Cánh tay 2-bone IK: bàn tay neo cứng tại (118, 16) -->
        <line id="pu-s-up" x1="112" y1="81" x2="115" y2="49" ${limb} stroke-width="10"/>
        <line id="pu-s-fo" x1="115" y1="49" x2="118" y2="16" ${limb} stroke-width="9"/>
        <circle cx="118" cy="16" r="5.5" fill="#b45309"/>
      </g>`;
  }

  /* ---------- Rig 2B: Push-up – FRONT VIEW (Rigid 2-Bone IK, tỷ lệ tay chân cân đối) ---------- */
  function renderPushupFrontRig(cycleMs) {
    const limb = 'stroke="url(#bakiLimb)" stroke-linecap="round" stroke-linejoin="round" fill="none"';
    return `
      <ellipse id="baki-aura" cx="110" cy="186" rx="74" ry="8" fill="rgba(16,185,129,0.24)" class="baki-aura"/>
      <line x1="16" y1="186" x2="204" y2="186" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="4 4"/>
      <g id="baki-rig" class="baki-rig baki-kinematic" style="--baki-cycle:${cycleMs}ms">
        <!-- Chân duỗi về phía sau chạm mũi chân xuống sàn theo phối cảnh -->
        <g id="psh-f-legs">
          <path d="M98 142 L94 168 L90 182" stroke="#b45309" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".75"/>
          <path d="M122 142 L126 168 L130 182" stroke="#b45309" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".75"/>
          <circle cx="90" cy="182" r="4" fill="#92400e"/>
          <circle cx="130" cy="182" r="4" fill="#92400e"/>
        </g>
        <!-- Thân người tịnh tiến lên/xuống giữa hai tay -->
        <g id="psh-f-torso" transform="translate(0, 0)">
          <rect x="92" y="138" width="36" height="16" rx="6" fill="url(#bakiPants)"/>
          <rect x="86" y="124" width="48" height="20" rx="8" fill="url(#bakiSkin)"/>
          <path d="M93 132 Q110 138 127 132" stroke="#78350f" stroke-width="2" fill="none" opacity=".45"/>
          <circle cx="110" cy="112" r="12" fill="url(#bakiSkin)"/>
          <path d="M97 107 L93 96 L102 100 L108 90 L113 100 L119 92 L121 102 L127 98 L123 108 Q110 102 97 107 Z" fill="#111827"/>
          <line x1="103" y1="113" x2="107.5" y2="114.5" stroke="#111827" stroke-width="1.8" stroke-linecap="round"/>
          <line x1="117" y1="113" x2="112.5" y2="114.5" stroke="#111827" stroke-width="1.8" stroke-linecap="round"/>
        </g>
        <!-- Cánh tay 2-Bone IK cứng (L_UPPER = 26, L_FORE = 26), bàn tay neo sàn (70,182) & (150,182) -->
        <line id="psh-f-up-l" x1="86" y1="132" x2="78" y2="157" ${limb} stroke-width="9"/>
        <line id="psh-f-fo-l" x1="78" y1="157" x2="70" y2="182" ${limb} stroke-width="8.5"/>
        <circle cx="70" cy="182" r="4.5" fill="#b45309"/>
        <line id="psh-f-up-r" x1="134" y1="132" x2="142" y2="157" ${limb} stroke-width="9"/>
        <line id="psh-f-fo-r" x1="142" y1="157" x2="150" y2="182" ${limb} stroke-width="8.5"/>
        <circle cx="150" cy="182" r="4.5" fill="#b45309"/>
      </g>`;
  }

  /* ---------- Rig 3B: Cat-Cow Pose – FRONT VIEW (Thân liền khối + FK từ cổ tay) ---------- */
  function renderCatCowFrontRig(cycleMs) {
    const limb = 'stroke="url(#bakiLimb)" stroke-linecap="round" stroke-linejoin="round" fill="none"';
    return `
      <rect x="18" y="182" width="184" height="6" rx="3" fill="#10b981" opacity="0.75"/>
      <ellipse id="baki-aura" cx="110" cy="184" rx="68" ry="7" fill="rgba(16,185,129,0.20)" class="baki-aura"/>
      <g id="baki-rig" class="baki-rig baki-kinematic" style="--baki-cycle:${cycleMs}ms">
        <!-- Đầu gối phía sau cố định trên thảm -->
        <path d="M74 146 L72 178" stroke="#b45309" stroke-width="11" stroke-linecap="round" opacity=".65"/>
        <path d="M146 146 L148 178" stroke="#b45309" stroke-width="11" stroke-linecap="round" opacity=".65"/>
        <!-- Quần tập phía sau -->
        <rect id="cc-f-pants" x="88" y="122" width="44" height="22" rx="8" fill="url(#bakiPants)" opacity=".85"/>
        <!-- Thân liền khối (không bị tách đôi khi uốn cong) -->
        <path id="cc-f-body" d="M82 110 Q110 106 138 110 L138 130 Q110 134 82 130 Z" fill="url(#bakiSkinStroke)"/>
        <!-- Hai cánh tay thẳng chống thảm giữ nguyên chiều dài L_arm = 62 -->
        <line id="cc-f-arm-l" x1="82" y1="178" x2="82" y2="116" ${limb} stroke-width="10"/>
        <line id="cc-f-arm-r" x1="138" y1="178" x2="138" y2="116" ${limb} stroke-width="10"/>
        <circle cx="82" cy="178" r="5" fill="#b45309"/>
        <circle cx="138" cy="178" r="5" fill="#b45309"/>
        <!-- Đầu & cổ -->
        <g id="cc-f-head" transform="translate(110,98)">
          <rect x="-5" y="6" width="10" height="12" rx="4" fill="url(#bakiSkinStroke)"/>
          <circle cx="0" cy="0" r="12.5" fill="url(#bakiSkin)"/>
          <path d="M-13 -6 L-17 -18 L-7 -13 L-2 -24 L3 -13 L10 -22 L12 -11 L18 -16 L13 -5 Q0 -11 -13 -6 Z" fill="#111827"/>
          <line x1="-6.5" y1="0" x2="-2.2" y2="1.5" stroke="#111827" stroke-width="1.8" stroke-linecap="round"/>
          <line x1="6.5" y1="0" x2="2.2" y2="1.5" stroke="#111827" stroke-width="1.8" stroke-linecap="round"/>
        </g>
      </g>`;
  }

  /* ---------- Kinematic Frame Updaters (gọi mỗi frame rAF) ---------- */
  function setLine(el, p1, p2) {
    if (!el) return;
    el.setAttribute('x1', p1.x.toFixed(2));
    el.setAttribute('y1', p1.y.toFixed(2));
    el.setAttribute('x2', p2.x.toFixed(2));
    el.setAttribute('y2', p2.y.toFixed(2));
  }

  function updateBenchFrontFrame(svg, p) {
    // 0..0.22 top, 0.22..0.48 lower, 0.48..0.74 hold bottom, 0.74..1.0 press up
    let down = 0;
    if (p >= 0.22 && p < 0.48) down = KIN.easeInOut((p - 0.22) / 0.26);
    else if (p >= 0.48 && p < 0.74) down = 1;
    else if (p >= 0.74) down = 1 - KIN.easeInOut((p - 0.74) / 0.26);

    const SH_L = { x: 86, y: 105 };
    const SH_R = { x: 134, y: 105 };
    const L_UPPER = 33;
    const L_FORE = 32;
    const barY = KIN.lerp(44, 90, down);
    const handL = { x: 68, y: barY };
    const handR = { x: 152, y: barY };

    const elbowL = KIN.solve2BoneIK(SH_L, handL, L_UPPER, L_FORE, -1);
    const elbowR = KIN.solve2BoneIK(SH_R, handR, L_UPPER, L_FORE, 1);

    setLine(svg.querySelector('#bp-f-up-l'), SH_L, elbowL);
    setLine(svg.querySelector('#bp-f-fo-l'), elbowL, handL);
    setLine(svg.querySelector('#bp-f-up-r'), SH_R, elbowR);
    setLine(svg.querySelector('#bp-f-fo-r'), elbowR, handR);

    const hdL = svg.querySelector('#bp-f-hd-l');
    const hdR = svg.querySelector('#bp-f-hd-r');
    if (hdL) { hdL.setAttribute('cx', handL.x); hdL.setAttribute('cy', handL.y.toFixed(2)); }
    if (hdR) { hdR.setAttribute('cx', handR.x); hdR.setAttribute('cy', handR.y.toFixed(2)); }

    const bar = svg.querySelector('#bp-f-bar');
    if (bar) bar.setAttribute('transform', `translate(0, ${barY.toFixed(2)})`);
  }

  function updatePullupSideFrame(svg, p) {
    // 0..0.22 scapular engage, 0.22..0.50 pull up, 0.50..0.75 hold top, 0.75..1.0 lower
    let pull = 0;
    if (p < 0.22) pull = 0.08 * KIN.easeInOut(p / 0.22);
    else if (p < 0.50) pull = KIN.lerp(0.08, 1, KIN.easeInOut((p - 0.22) / 0.28));
    else if (p < 0.75) pull = 1;
    else pull = 1 - KIN.easeInOut((p - 0.75) / 0.25);

    const HAND = { x: 118, y: 16 };
    const L_UPPER = 33;
    const L_FORE = 33;
    const L_TORSO = 44;
    const L_THIGH = 26;
    const L_SHIN = 26;

    // Vai đi lên thẳng đứng và hơi ngả ngực ra sau (~13°) ở đỉnh để cằm vượt xà
    const leanRad = (13 * pull) * Math.PI / 180;
    const shoulder = {
      x: 112 - 14 * pull,
      y: 81 - 42 * pull
    };

    // 2-bone IK: khuỷu gập ra trước/dưới thân, cẳng tay gần thẳng đứng dưới bàn tay
    const elbow = KIN.solve2BoneIK(shoulder, HAND, L_UPPER, L_FORE, 1);

    // Forward Kinematics cho thân, hông, đùi, cẳng chân với chiều dài xương cố định
    const torsoAngle = Math.PI / 2 + leanRad;
    const hip = {
      x: shoulder.x + L_TORSO * Math.cos(torsoAngle),
      y: shoulder.y + L_TORSO * Math.sin(torsoAngle)
    };
    const thighAngle = Math.PI / 2 + leanRad * 0.35;
    const knee = {
      x: hip.x + L_THIGH * Math.cos(thighAngle),
      y: hip.y + L_THIGH * Math.sin(thighAngle)
    };
    const ankle = {
      x: knee.x + L_SHIN * Math.cos(Math.PI / 2),
      y: knee.y + L_SHIN * Math.sin(Math.PI / 2)
    };

    setLine(svg.querySelector('#pu-s-up'), shoulder, elbow);
    setLine(svg.querySelector('#pu-s-fo'), elbow, HAND);
    setLine(svg.querySelector('#pu-s-thigh'), hip, knee);
    setLine(svg.querySelector('#pu-s-shin'), knee, ankle);
    setLine(svg.querySelector('#pu-s-foot'), ankle, { x: ankle.x + 8, y: ankle.y + 2 });

    const torso = svg.querySelector('#pu-s-torso');
    if (torso) torso.setAttribute('d', `M${shoulder.x.toFixed(2)} ${shoulder.y.toFixed(2)} L${hip.x.toFixed(2)} ${hip.y.toFixed(2)}`);

    const pants = svg.querySelector('#pu-s-pants');
    if (pants) pants.setAttribute('transform', `translate(${hip.x.toFixed(2)}, ${hip.y.toFixed(2)}) rotate(${(leanRad * 180 / Math.PI).toFixed(2)})`);

    const head = svg.querySelector('#pu-s-head');
    if (head) head.setAttribute('transform', `translate(${shoulder.x.toFixed(2)}, ${shoulder.y.toFixed(2)}) rotate(${(-leanRad * 0.4 * 180 / Math.PI).toFixed(2)})`);
  }

  function evalCatCowPhase(p) {
    // 0..0.18 neutral, 0.18..0.48 Cow (+), 0.48..0.62 neutral, 0.62..0.92 Cat (-), 0.92..1.0 neutral
    if (p < 0.18) return 0;
    if (p < 0.38) return KIN.easeInOut((p - 0.18) / 0.20);
    if (p < 0.48) return 1;
    if (p < 0.62) return 1 - KIN.easeInOut((p - 0.48) / 0.14);
    if (p < 0.82) return -KIN.easeInOut((p - 0.62) / 0.20);
    if (p < 0.92) return -1;
    return -(1 - KIN.easeInOut((p - 0.92) / 0.08));
  }

  function updateCatCowSideFrame(svg, p) {
    const k = evalCatCowPhase(p); // +1 = Cow, -1 = Cat
    const KNEE = { x: 62, y: 178 };
    const HAND = { x: 158, y: 178 };
    const L_THIGH = 54;
    const L_ARM = 54;
    const L_SPINE = 96;

    const archY = k > 0 ? 22 * k : 28 * k; // Cow drops +22, Cat arches -28
    const { hip, shoulder, midBack } = KIN.solveCatCowSpine(L_SPINE, archY, KNEE, HAND, L_THIGH, L_ARM);

    setLine(svg.querySelector('#cc-s-thigh'), KNEE, hip);
    setLine(svg.querySelector('#cc-s-arm'), HAND, shoulder);

    const spine = svg.querySelector('#cc-s-spine');
    if (spine) {
      spine.setAttribute('d', `M${hip.x.toFixed(2)} ${hip.y.toFixed(2)} Q${midBack.x.toFixed(2)} ${midBack.y.toFixed(2)} ${shoulder.x.toFixed(2)} ${shoulder.y.toFixed(2)}`);
    }

    const pelvis = svg.querySelector('#cc-s-pelvis');
    if (pelvis) {
      const pelvDeg = k > 0 ? -14 * k : -16 * k; // Cow tilts anterior, Cat tucks
      pelvis.setAttribute('transform', `translate(${hip.x.toFixed(2)}, ${hip.y.toFixed(2)}) rotate(${pelvDeg.toFixed(2)})`);
    }

    const head = svg.querySelector('#cc-s-head');
    if (head) {
      const headDeg = k > 0 ? -24 * k : -28 * k; // Cow looks up (-deg), Cat drops down (+deg)
      head.setAttribute('transform', `translate(${shoulder.x.toFixed(2)}, ${shoulder.y.toFixed(2)}) rotate(${headDeg.toFixed(2)})`);
    }
  }

  function updatePushupFrontFrame(svg, p) {
    // 0..0.22 plank cao, 0.22..0.48 hạ ngực, 0.48..0.74 giữ đáy, 0.74..1.0 đẩy lên
    let down = 0;
    if (p >= 0.22 && p < 0.48) down = KIN.easeInOut((p - 0.22) / 0.26);
    else if (p >= 0.48 && p < 0.74) down = 1;
    else if (p >= 0.74) down = 1 - KIN.easeInOut((p - 0.74) / 0.26);

    const HAND_L = { x: 70, y: 182 };
    const HAND_R = { x: 150, y: 182 };
    const L_UPPER = 26;
    const L_FORE = 26;
    const dropY = 26 * down; // vai hạ từ y=132 xuống y=158

    const shL = { x: 86, y: 132 + dropY };
    const shR = { x: 134, y: 132 + dropY };

    // Khuỷu mở sang hai bên (-1 trái, +1 phải) bằng 2-bone IK giữ nguyên độ dài xương
    const elbowL = KIN.solve2BoneIK(shL, HAND_L, L_UPPER, L_FORE, 1);
    const elbowR = KIN.solve2BoneIK(shR, HAND_R, L_UPPER, L_FORE, -1);

    setLine(svg.querySelector('#psh-f-up-l'), shL, elbowL);
    setLine(svg.querySelector('#psh-f-fo-l'), elbowL, HAND_L);
    setLine(svg.querySelector('#psh-f-up-r'), shR, elbowR);
    setLine(svg.querySelector('#psh-f-fo-r'), elbowR, HAND_R);

    const torso = svg.querySelector('#psh-f-torso');
    if (torso) torso.setAttribute('transform', `translate(0, ${dropY.toFixed(2)})`);

    const legs = svg.querySelector('#psh-f-legs');
    if (legs) {
      const hipY = 142 + dropY * 0.72;
      legs.innerHTML = `
        <path d="M98 ${hipY.toFixed(1)} L94 168 L90 182" stroke="#b45309" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".75"/>
        <path d="M122 ${hipY.toFixed(1)} L126 168 L130 182" stroke="#b45309" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".75"/>
        <circle cx="90" cy="182" r="4" fill="#92400e"/>
        <circle cx="130" cy="182" r="4" fill="#92400e"/>`;
    }
  }

  function updateCatCowFrontFrame(svg, p) {
    const k = evalCatCowPhase(p); // +1 = Cow, -1 = Cat
    const HAND_L = { x: 82, y: 178 };
    const HAND_R = { x: 138, y: 178 };
    const L_ARM = 62;

    // Góc nghiêng nhẹ quanh cổ tay (bảo toàn L_ARM = 62)
    const tiltRad = (k > 0 ? -4 * k : 5 * (-k)) * Math.PI / 180;
    const shL = {
      x: HAND_L.x + L_ARM * Math.sin(tiltRad),
      y: HAND_L.y - L_ARM * Math.cos(tiltRad)
    };
    const shR = {
      x: HAND_R.x - L_ARM * Math.sin(tiltRad),
      y: HAND_R.y - L_ARM * Math.cos(tiltRad)
    };

    setLine(svg.querySelector('#cc-f-arm-l'), HAND_L, shL);
    setLine(svg.querySelector('#cc-f-arm-r'), HAND_R, shR);

    const midShY = (shL.y + shR.y) / 2;
    // Thân liền khối đóng kín: cạnh trên (lưng) vồng lên khi Cat (-), cạnh dưới (ngực/bụng) hạ xuống khi Cow (+)
    const topY = k < 0 ? midShY - 30 * (-k) - 8 : midShY + 6 * k - 6;
    const botY = k > 0 ? midShY + 24 * k + 14 : midShY + 12;

    const body = svg.querySelector('#cc-f-body');
    if (body) {
      const lx = shL.x - 4;
      const rx = shR.x + 4;
      body.setAttribute('d', `M${lx.toFixed(2)} ${(shL.y - 6).toFixed(2)} Q110 ${topY.toFixed(2)} ${rx.toFixed(2)} ${(shR.y - 6).toFixed(2)} L${rx.toFixed(2)} ${(shR.y + 14).toFixed(2)} Q110 ${botY.toFixed(2)} ${lx.toFixed(2)} ${(shL.y + 14).toFixed(2)} Z`);
    }

    const head = svg.querySelector('#cc-f-head');
    if (head) {
      const headY = k > 0 ? midShY - 22 * k - 10 : midShY + 16 * (-k) - 4;
      head.setAttribute('transform', `translate(110, ${headY.toFixed(2)})`);
    }
  }

  /* ---------- Animation Registry (Mở rộng cho các bài tiếp theo chỉ cần thêm entry tại đây) ---------- */
  const ANIMATION_REGISTRY = {
    'barbell-bench-press': {
      key: 'barbell-bench-press',
      label: 'Barbell Bench Press (Đẩy ngực ngang)',
      cycleMs: 4400,
      viewBox: '0 0 220 210',
      views: [
        {
          key: 'front',
          label: 'FRONT VIEW',
          stance: 'Góc nhìn trước: khuỷu tay mở ~45°, cẳng tay thẳng đứng dưới thanh đòn'
        },
        {
          key: 'side',
          label: 'SIDE VIEW',
          stance: 'Góc nhìn ngang: hạ thanh đòn chạm giữa ngực, đẩy hơi chếch về vai'
        }
      ],
      stance: 'Góc nhìn trước: khuỷu tay mở ~45°, cẳng tay thẳng đứng dưới thanh đòn',
      renderSvg(cycleMs, viewKey = 'front') {
        const rig = viewKey === 'side'
          ? renderBenchSideRig(cycleMs || this.cycleMs)
          : renderBenchFrontRig(cycleMs || this.cycleMs);
        return `<svg viewBox="${this.viewBox}" class="w-44 h-44 mx-auto select-none" role="img" aria-label="Model Baki Hanma minh họa Barbell Bench Press (${viewKey})">${BAKI_SVG_DEFS}${rig}</svg>`;
      },
      updateFrame(svgRoot, p, viewKey = 'front') {
        if (viewKey === 'front') {
          updateBenchFrontFrame(svgRoot, p);
          return true;
        }
        return false;
      }
    },
    'pull-up': {
      key: 'pull-up',
      label: 'Pull-up (Hít xà đơn)',
      cycleMs: 5200,
      viewBox: '0 -32 220 236',
      views: [
        {
          key: 'front',
          label: 'FRONT VIEW',
          stance: 'Góc nhìn trước: treo xà, kéo khuỷu tay xuống bằng cơ xô, thân không đung đưa'
        },
        {
          key: 'side',
          label: 'SIDE VIEW',
          stance: 'Góc nhìn ngang: tay neo cố định trên xà, cẳng tay thẳng đứng, cằm vượt xà'
        }
      ],
      stance: 'Góc nhìn trước: treo xà, kéo khuỷu tay xuống bằng cơ xô, thân không đung đưa',
      renderSvg(cycleMs, viewKey = 'front') {
        const rig = viewKey === 'side'
          ? renderPullupSideRig(cycleMs || this.cycleMs)
          : renderPullupRig(cycleMs || this.cycleMs);
        return `<svg viewBox="${this.viewBox}" class="w-44 h-44 mx-auto select-none" role="img" aria-label="Model Baki Hanma minh họa Pull-up (${viewKey})">${BAKI_SVG_DEFS}${rig}</svg>`;
      },
      updateFrame(svgRoot, p, viewKey = 'front') {
        if (viewKey === 'side') {
          updatePullupSideFrame(svgRoot, p);
          return true;
        }
        return false;
      }
    },
    'push-up': {
      key: 'push-up',
      label: 'Push-up (Hít đất)',
      cycleMs: 4000,
      viewBox: '0 0 220 210',
      views: [
        {
          key: 'front',
          label: 'FRONT VIEW',
          stance: 'Góc nhìn trước: khuỷu tay mở ~45° so với thân, ngực hạ đều xuống sàn'
        },
        {
          key: 'side',
          label: 'SIDE VIEW',
          stance: 'Góc nhìn ngang: thân người thẳng từ đầu đến gót chân, không võng hông'
        }
      ],
      stance: 'Góc nhìn trước: khuỷu tay mở ~45° so với thân, ngực hạ đều xuống sàn',
      renderSvg(cycleMs, viewKey = 'front') {
        const rig = viewKey === 'side'
          ? renderPushupRig(cycleMs || this.cycleMs)
          : renderPushupFrontRig(cycleMs || this.cycleMs);
        return `<svg viewBox="${this.viewBox}" class="w-44 h-44 mx-auto select-none" role="img" aria-label="Model Baki Hanma minh họa Push-up (${viewKey})">${BAKI_SVG_DEFS}${rig}</svg>`;
      },
      updateFrame(svgRoot, p, viewKey = 'front') {
        if (viewKey === 'front') {
          updatePushupFrontFrame(svgRoot, p);
          return true;
        }
        return false;
      }
    },
    'cat-cow-pose': {
      key: 'cat-cow-pose',
      label: 'Cat-Cow Pose (Con mèo – Con bò)',
      cycleMs: 4800,
      viewBox: '0 0 220 210',
      views: [
        {
          key: 'front',
          label: 'FRONT VIEW',
          stance: 'Góc nhìn trước: hai tay chống thẳng dưới vai, đầu ngẩng/cúi theo nhịp thở'
        },
        {
          key: 'side',
          label: 'SIDE VIEW',
          stance: 'Góc nhìn ngang: tứ chi neo cố định trên thảm, cột sống uốn Bezier mượt mà'
        }
      ],
      stance: 'Góc nhìn trước: hai tay chống thẳng dưới vai, đầu ngẩng/cúi theo nhịp thở',
      renderSvg(cycleMs, viewKey = 'front') {
        const rig = viewKey === 'side'
          ? renderCatCowRig(cycleMs || this.cycleMs)
          : renderCatCowFrontRig(cycleMs || this.cycleMs);
        return `<svg viewBox="${this.viewBox}" class="w-44 h-44 mx-auto select-none" role="img" aria-label="Model Baki Hanma minh họa Cat-Cow Pose (${viewKey})">${BAKI_SVG_DEFS}${rig}</svg>`;
      },
      updateFrame(svgRoot, p, viewKey = 'front') {
        if (viewKey === 'side') updateCatCowSideFrame(svgRoot, p);
        else updateCatCowFrontFrame(svgRoot, p);
        return true;
      }
    }
  };

  function getAnimationSpec(workout) {
    if (!workout || !workout.hasAnimation || !workout.animationKey) return null;
    return ANIMATION_REGISTRY[workout.animationKey] || null;
  }

  function getDemoWorkouts() {
    return getAll().filter(w => Boolean(getAnimationSpec(w)));
  }

  /* ---------- Lấy danh sách bài tập ---------- */
  function getAll() {
    return FlexData.get(WORKOUTS_KEY, FlexData.WORKOUTS);
  }

  function getById(id) {
    return getAll().find(w => w.id === id) || null;
  }

  /* ---------- Thống kê số lượng cho bộ lọc ---------- */
  function getCounts() {
    const all = getAll();
    return {
      total: all.length,
      gym: all.filter(w => w.category === 'gym').length,
      yoga: all.filter(w => w.category === 'yoga').length,
      animated: all.filter(w => Boolean(w.hasAnimation && ANIMATION_REGISTRY[w.animationKey])).length
    };
  }

  /* ---------- Lọc bài tập ---------- */
  function filter({
    keyword = '',
    muscleGroup = 'all',
    goal = 'all',
    ageGroup = 'all',
    difficulty = 'all',
    category = 'all',
    equipmentType = 'all',
    onlyAnimated = false
  } = {}) {
    let list = getAll();

    if (muscleGroup && muscleGroup !== 'all') {
      list = list.filter(w => w.muscleGroup === muscleGroup);
    }
    if (goal && goal !== 'all') {
      list = list.filter(w => Array.isArray(w.goals) && w.goals.includes(goal));
    }
    if (ageGroup && ageGroup !== 'all') {
      list = list.filter(w => Array.isArray(w.ageGroups) && w.ageGroups.includes(ageGroup));
    }
    if (difficulty && difficulty !== 'all') {
      list = list.filter(w => w.difficulty === difficulty);
    }
    if (category && category !== 'all') {
      list = list.filter(w => w.category === category);
    }
    if (equipmentType && equipmentType !== 'all') {
      list = list.filter(w => w.equipmentType === equipmentType);
    }
    if (onlyAnimated) {
      list = list.filter(w => Boolean(w.hasAnimation && ANIMATION_REGISTRY[w.animationKey]));
    }
    if (keyword && keyword.trim()) {
      const kw = keyword.toLowerCase().trim();
      list = list.filter(w =>
        (w.name || '').toLowerCase().includes(kw) ||
        (w.nameEn || '').toLowerCase().includes(kw) ||
        (w.nameVi || '').toLowerCase().includes(kw) ||
        (w.muscleGroup || '').toLowerCase().includes(kw) ||
        (w.targetMusclesOrBenefits || '').toLowerCase().includes(kw) ||
        (w.description || '').toLowerCase().includes(kw)
      );
    }
    return list;
  }

  /* ---------- Tính Calo tiêu hao theo METs (FR14 / BR07) ---------- */
  function calcCaloriesBurned(mets, weightKg, durationMinutes) {
    const hours = durationMinutes / 60;
    return Math.round(mets * weightKg * hours);
  }

  /* ---------- Ghi nhật ký buổi tập (FR13, FR14) ---------- */
  function logWorkout(userId, { workoutId, workoutName, sets, reps, weightKg, durationMin, mets, caloriesBurned, notes }) {
    const logs = FlexData.get(LOGS_KEY, []);
    const entry = {
      id: 'wl' + Date.now().toString(36),
      userId,
      workoutId,
      workoutName,
      sets: parseInt(sets, 10) || 0,
      reps: parseInt(reps, 10) || 0,
      weightKg: parseFloat(weightKg) || 0,
      durationMin: parseFloat(durationMin) || 0,
      mets: parseFloat(mets) || 0,
      caloriesBurned: parseInt(caloriesBurned, 10) || 0,
      notes: notes || '',
      date: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString()
    };
    logs.push(entry);
    FlexData.set(LOGS_KEY, logs);
    return entry;
  }

  /* ---------- Lấy log theo user & ngày ---------- */
  function getLogs(userId, date) {
    const logs = FlexData.get(LOGS_KEY, []);
    return logs.filter(l => l.userId === userId && (!date || l.date === date));
  }

  /* ---------- Tổng calo tiêu hao hôm nay ---------- */
  function todayCaloriesBurned(userId) {
    const today = new Date().toISOString().slice(0, 10);
    const logs = getLogs(userId, today);
    return logs.reduce((sum, l) => sum + (l.caloriesBurned || 0), 0);
  }

  /* ---------- Validate log ---------- */
  function validateLog(data) {
    const errors = [];
    if (!data.durationMin || parseFloat(data.durationMin) <= 0) {
      errors.push('Thời lượng tập phải > 0 phút.');
    }
    if (!data.sets || parseInt(data.sets, 10) <= 0) {
      errors.push('Số set phải > 0.');
    }
    if (!data.reps || parseInt(data.reps, 10) <= 0) {
      errors.push('Số rep phải > 0.');
    }
    return errors;
  }

  /* ---------- PUBLIC API ---------- */
  return {
    ANIMATION_REGISTRY,
    getAnimationSpec,
    getDemoWorkouts,
    getAll,
    getById,
    getCounts,
    filter,
    calcCaloriesBurned,
    logWorkout,
    getLogs,
    todayCaloriesBurned,
    validateLog
  };
})();
