/* =============================================
   FlexGrown – Mock Data (Dữ liệu giả lập)
   Lưu vào localStorage khi chưa có
   ============================================= */

const FlexData = (() => {
  'use strict';

  /* ---------- Hệ số vận động (PAL) ---------- */
  const PAL_MAP = {
    sedentary: { label: 'Ít vận động (văn phòng)', factor: 1.2 },
    light: { label: 'Vận động nhẹ (1-3 ngày/tuần)', factor: 1.375 },
    moderate: { label: 'Vận động vừa (3-5 ngày/tuần)', factor: 1.55 },
    active: { label: 'Vận động nhiều (6-7 ngày/tuần)', factor: 1.725 },
    very_active: { label: 'Rất nhiều (2 lần/ngày, thể lực)', factor: 1.9 }
  };

  /* ---------- Bảng phân loại BMI (WHO Châu Á) ---------- */
  const BMI_CATEGORIES = [
    { max: 18.5, label: 'Thiếu cân', color: 'text-blue-500', bg: 'bg-blue-100' },
    { max: 23, label: 'Bình thường', color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { max: 25, label: 'Thừa cân', color: 'text-amber-500', bg: 'bg-amber-100' },
    { max: 30, label: 'Béo phì độ I', color: 'text-orange-500', bg: 'bg-orange-100' },
    { max: 35, label: 'Béo phì độ II', color: 'text-red-500', bg: 'bg-red-100' },
    { max: Infinity, label: 'Béo phì độ III', color: 'text-red-700', bg: 'bg-red-200' }
  ];

  /* ---------- Nhóm cơ ---------- */
  const MUSCLE_GROUPS = [
    'Ngực', 'Lưng', 'Vai', 'Tay trước (Biceps)', 'Tay sau (Triceps)',
    'Bụng (Core)', 'Chân trước (Quads)', 'Chân sau (Hamstrings)',
    'Mông (Glutes)', 'Bắp chân (Calves)', 'Toàn thân'
  ];

  /* ---------- Mục tiêu tập luyện ---------- */
  const WORKOUT_GOALS = ['Giảm mỡ', 'Tăng cơ', 'Duy trì sức khỏe', 'Tăng sức bền', 'Linh hoạt & Dẻo dai'];

  /* ---------- Nhóm độ tuổi ---------- */
  const AGE_GROUPS = [
    { key: '16-25', label: '16–25 tuổi', min: 16, max: 25 },
    { key: '26-35', label: '26–35 tuổi', min: 26, max: 35 },
    { key: '36-50', label: '36–50 tuổi', min: 36, max: 50 }
  ];

  /* ---------- Cấu hình chuyển động mặc định theo nhóm cơ (Model Baki Hanma) ---------- */
  const MOTION_PRESETS = {
    'Ngực': {
      mode: 'press',
      stance: 'Nằm/đẩy ngực siết vai & bả vai',
      phases: ['Vào thế & hít vào', 'Hạ tạ kiểm soát', 'Đẩy bùng nổ & thở ra', 'Giữ đỉnh siết cơ']
    },
    'Chân trước (Quads)': {
      mode: 'squat',
      stance: 'Tấn hạ trọng tâm giữ cột sống trung lập',
      phases: ['Khóa core & mở gối', 'Hạ hông sâu kiểm soát', 'Đẩy gót đứng thẳng', 'Siết mông – đùi kết thúc']
    },
    'Lưng': {
      mode: 'pull',
      stance: 'Siết xô, kéo khuỷu tay về sau/xuống',
      phases: ['Vào form & căng cơ', 'Kéo dứt khoát bằng xô', 'Giữ đỉnh 1 nhịp', 'Trả về có kiểm soát']
    },
    'Vai': {
      mode: 'press',
      stance: 'Siết bụng, đẩy thẳng trục qua đầu',
      phases: ['Giữ tạ ngang vai', 'Đẩy thẳng lên trên', 'Khóa nhẹ khớp trên', 'Hạ tạ về vị trí chuẩn']
    },
    'Tay trước (Biceps)': {
      mode: 'curl',
      stance: 'Khóa khuỷu tay sát sườn, không đu người',
      phases: ['Duỗi tay khởi đầu', 'Cuốn tạ lên trên', 'Siết đỉnh biceps', 'Hạ chậm 2–3 giây']
    },
    'Tay sau (Triceps)': {
      mode: 'press',
      stance: 'Khuỷu tay gọn, duỗi thẳng kiểm soát',
      phases: ['Gập khuỷu ~90°', 'Duỗi thẳng ép tay sau', 'Giữ nhịp co cơ', 'Hạ về điểm bắt đầu']
    },
    'Bụng (Core)': {
      mode: 'core',
      stance: 'Giữ thân thẳng, siết core liên tục',
      phases: ['Vào tư thế khóa core', 'Giữ căng bụng & mông', 'Điều hòa nhịp thở đều', 'Thả lỏng có kiểm soát']
    },
    'Mông (Glutes)': {
      mode: 'squat',
      stance: 'Trọng tâm vững, bước/hạ gối đúng trục',
      phases: ['Bước/vào vị trí', 'Hạ trọng tâm vuông góc', 'Đẩy gót nâng người', 'Siết glutes ở đỉnh']
    },
    'Bắp chân (Calves)': {
      mode: 'calf',
      stance: 'Giữ thăng bằng trên mũi/mép bậc',
      phases: ['Hạ gót kéo giãn nhẹ', 'Kiễng cao tối đa', 'Giữ đỉnh 1–2 giây', 'Hạ chậm về vị trí']
    },
    'Chân sau (Hamstrings)': {
      mode: 'pull',
      stance: 'Giữ hông áp sát, tập trung gân kheo',
      phases: ['Duỗi chân chuẩn bị', 'Co gót về phía mông', 'Siết gân kheo 1 giây', 'Duỗi chậm kiểm soát']
    },
    'Toàn thân': {
      mode: 'dynamic',
      stance: 'Chuyển động nhịp nhàng, phối hợp toàn thân',
      phases: ['Khởi động & vào nhịp', 'Tăng tốc / chuyển tư thế', 'Bùng nổ / duy trì biên độ', 'Hạ nhịp & điều hòa thở']
    }
  };


  /* ---------- Chuyển động đặc thù theo TÊN bài tập (Baki Hanma – phased) ----------
     - mode    : trùng tên rig/class CSS (.baki-motion-<mode>)
     - cycleMs : thời lượng 1 chu kỳ ở tốc độ 1x; phases chia đều trong chu kỳ này
     - aliases : so khớp KHÔNG dấu, KHÔNG phân biệt hoa/thường với tên bài tập
     Ưu tiên tra cứu: w.motion  >  w.motionKey  >  aliases (tên)  >  MOTION_PRESETS (nhóm cơ) */
  const MOTION_BY_EXERCISE = {
    highknees: {
      mode: 'highknees', cycleMs: 2400,
      aliases: ['high knees', 'buoc cao', 'nang cao dau goi'],
      stance: 'Đứng thẳng, nhún nhẹ trên mũi chân, đánh tay đối bên',
      phases: ['Nâng gối phải lên cao', 'Hạ chân phải, chạm sàn nhẹ', 'Nâng gối trái lên cao', 'Hạ chân trái, giữ nhịp']
    },
    pullup: {
      mode: 'pullup', cycleMs: 5200,
      aliases: ['pull-up', 'pull up', 'pullup', 'keo xa'],
      stance: 'Treo xà, siết xô – kéo khuỷu tay về sau/xuống, thân không đung đưa',
      phases: ['Vào form & căng cơ', 'Kéo dứt khoát bằng xô', 'Giữ đỉnh 1 nhịp', 'Trả về có kiểm soát']
    },
    reversecrunch: {
      mode: 'reversecrunch', cycleMs: 4000,
      aliases: ['reverse crunch', 'gap nguoi nguoc', 'chan gio len'],
      stance: 'Nằm ngửa, tay ép sàn, lưng dưới áp sát đến khi hông được cuộn lên',
      phases: ['Nằm ngửa, gối gập 90°, siết core', 'Cuộn hông, kéo gối về ngực', 'Đạp chân lên cao, hông rời sàn', 'Hạ hông chậm về tư thế bàn']
    },
    flutter: {
      mode: 'flutter', cycleMs: 1600,
      aliases: ['flutter kick', 'da rung'],
      stance: 'Nằm ngửa, hai chân duỗi thẳng cách sàn ~30°, ép lưng dưới xuống sàn',
      phases: ['Chân phải nhích lên, chân trái xuống', 'Hai chân đi qua nhau', 'Chân trái nhích lên, chân phải xuống', 'Hai chân đi qua nhau']
    },

    /* ----- Chuyển động riêng cho các bài còn lại (rig trong js/baki-rigs.js) -----
       LƯU Ý: số phần tử của phases phải bằng phaseCount của rig tương ứng
       (mặc định 4; burpee = 6; chào mặt trời = 8). Thứ tự nhịp = thứ tự tư thế trong rig. */
    benchpress: {
      mode: 'bx-benchpress', cycleMs: 5200,
      aliases: ['bench press', 'day nguc ta don'],
      stance: 'Nằm ngửa trên ghế, bàn chân đạp sàn, bả vai ép xuống ghế, thanh đòn trên ngực',
      phases: ['Hạ thanh đòn có kiểm soát tới ngực', 'Chạm ngực nhẹ, siết bả vai', 'Đẩy bùng nổ lên, thở ra', 'Khóa tay ở đỉnh, giữ 1 nhịp']
    },
    squat: {
      mode: 'bx-squat', cycleMs: 4800,
      aliases: ['squat'],
      stance: 'Đứng rộng bằng vai, thanh đòn trên cơ thang, mũi chân hơi mở, siết core',
      phases: ['Hạ hông ra sau như ngồi xuống ghế', 'Xuống sâu: đùi song song sàn, gối thẳng hướng mũi chân', 'Đạp cả bàn chân, bật người đứng lên', 'Duỗi hông hết, siết mông ở đỉnh']
    },
    deadlift: {
      mode: 'bx-deadlift', cycleMs: 5600,
      aliases: ['deadlift'],
      stance: 'Chân rộng bằng hông, thanh đòn sát ống chân, lưng thẳng, vai ngay trên thanh',
      phases: ['Đẩy hông ra sau, thanh tạ trượt sát đùi', 'Chạm đáy: lưng phẳng, thanh sát ống chân', 'Đạp sàn, kéo thanh qua gối', 'Duỗi hông, đứng thẳng và siết mông']
    },
    ohpress: {
      mode: 'bx-ohpress', cycleMs: 4400,
      aliases: ['overhead press', 'day vai'],
      stance: 'Đứng thẳng, thanh đòn ngang xương đòn, khuỷu hơi ra trước, siết mông và bụng',
      phases: ['Đẩy thanh qua mặt, đầu hơi ngả sau', 'Khóa tay trên đầu, đầu đưa lọt qua tay', 'Hạ thanh có kiểm soát', 'Về vị trí ngang vai']
    },
    bicepcurl: {
      mode: 'bx-bicepcurl', cycleMs: 4800,
      aliases: ['bicep curl', 'cuon tay truoc'],
      stance: 'Đứng thẳng, khuỷu tay ép sát sườn, lòng bàn tay hướng ra trước',
      phases: ['Cuốn tạ lên, khuỷu không đưa ra trước', 'Siết đỉnh biceps 1 nhịp', 'Hạ tạ chậm, không buông', 'Duỗi tay về điểm đầu']
    },
    tricepdip: {
      mode: 'bx-tricepdip', cycleMs: 4400,
      aliases: ['tricep dip', 'chong day song song'],
      stance: 'Chống trên hai thanh song song, tay thẳng, thân hơi ngả trước, chân co ra sau',
      phases: ['Hạ người xuống, khuỷu gập khoảng 90°', 'Giữ đáy 1 nhịp, vai không nhún', 'Đẩy thẳng người lên bằng tay sau', 'Khóa tay ở đỉnh, vai xa tai']
    },
    plank: {
      mode: 'bx-plank', cycleMs: 6000,
      aliases: ['plank', 'chong day giu'],
      stance: 'Chống cẳng tay, khuỷu ngay dưới vai, thân một đường thẳng từ gót tới đầu',
      phases: ['Nâng hông, thân thành một đường thẳng', 'Siết bụng và mông, thở đều', 'Giữ tĩnh, không võng lưng', 'Hạ người xuống có kiểm soát']
    },
    lunge: {
      mode: 'bx-lunge', cycleMs: 5600,
      aliases: ['lunge', 'chung chan'],
      stance: 'Đứng thẳng, bước dài một chân ra trước, thân thẳng đứng, mắt nhìn phía trước',
      phases: ['Bước chân ra trước, hạ nhẹ hông', 'Hạ sâu: hai gối ~90°, gối sau gần chạm sàn', 'Đẩy gót chân trước, đứng lên', 'Bước chân về, đứng thẳng']
    },
    burpee: {
      mode: 'bx-burpee', cycleMs: 6400,
      aliases: ['burpee'],
      stance: 'Đứng thẳng, bàn chân rộng bằng vai, sẵn sàng hạ người xuống sàn',
      phases: ['Hạ squat, hai tay chạm sàn', 'Nhảy hai chân ra sau vào tư thế plank', 'Chống đẩy xuống rồi đẩy lên', 'Nhảy hai chân về sát hai tay', 'Bật nhảy cao, hai tay vươn lên', 'Tiếp đất mềm, vào nhịp mới']
    },
    calfraise: {
      mode: 'bx-calfraise', cycleMs: 4400,
      aliases: ['calf raise', 'nang bap chan'],
      stance: 'Đứng trên mép bậc, nửa trước bàn chân chạm bậc, gót chân lơ lửng',
      phases: ['Nâng gót lên cao nhất', 'Giữ đỉnh, siết bắp chân', 'Hạ gót chậm', 'Hạ sâu dưới mép bậc, căng bắp chân']
    },
    hamstringcurl: {
      mode: 'bx-hamstringcurl', cycleMs: 4400,
      aliases: ['hamstring curl', 'co chan sau'],
      stance: 'Nằm sấp trên máy, hông dán đệm, con lăn đặt phía trên gót chân',
      phases: ['Co gót chân về phía mông', 'Giữ đỉnh 1 nhịp, siết cơ đùi sau', 'Hạ chân chậm có kiểm soát', 'Duỗi chân, hông vẫn dán đệm']
    },
    sunsalutation: {
      mode: 'bx-sunsalutation', cycleMs: 14000,
      aliases: ['sun salutation', 'chao mat troi'],
      stance: 'Đứng thẳng, hai bàn chân sát nhau, chắp hai tay trước ngực, thở sâu',
      phases: ['Hít vào, đưa hai tay lên trời', 'Thở ra, gập người về trước (Forward Fold)', 'Hít vào, đưa chân ra sau (Low Lunge)', 'Thở ra, chống tay vào tư thế Plank', 'Hít vào, ưỡn ngực lên (Cobra)', 'Thở ra, đẩy mông cao (Downward Dog)', 'Bước chân về giữa hai tay, gập người', 'Hít vào, đứng dậy, chắp tay trước ngực']
    },
    latpulldown: {
      mode: 'bx-latpulldown', cycleMs: 4800,
      aliases: ['lat pulldown', 'pulldown', 'keo cap xo xuong'],
      stance: 'Ngồi thẳng ở máy, đùi dưới đệm, ngả nhẹ ra sau, nắm thanh rộng hơn vai',
      phases: ['Kéo thanh xuống ngực trên, khuỷu hướng xuống', 'Siết xô 1 nhịp, ngực mở', 'Nhả cáp có kiểm soát', 'Duỗi tay hết, căng xô']
    },
    treadmill: {
      mode: 'bx-treadmill', cycleMs: 1600,
      aliases: ['treadmill', 'chay bo'],
      stance: 'Đứng giữa băng chạy, thân hơi chúi trước, tay gập 90° đánh đối bên, không bám tay vịn',
      phases: ['Chân phải tiếp đất dưới trọng tâm', 'Chân phải đẩy ra sau, chân trái vung lên', 'Chân trái tiếp đất dưới trọng tâm', 'Chân trái đẩy ra sau, chân phải vung lên']
    }
  };

  function _normName(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/gi, 'd').toLowerCase();
  }

  /* Trả về cấu hình chuyển động đặc thù cho 1 bài tập, hoặc null nếu dùng preset theo nhóm cơ */
  function resolveMotion(w) {
    if (!w) return null;
    if (w.motion && w.motion.mode) return w.motion;
    if (w.motionKey && MOTION_BY_EXERCISE[w.motionKey]) return MOTION_BY_EXERCISE[w.motionKey];
    const n = _normName(w.name);
    for (const key in MOTION_BY_EXERCISE) {
      if (MOTION_BY_EXERCISE[key].aliases.some(a => n.includes(a))) return MOTION_BY_EXERCISE[key];
    }
    return null;
  }

  /* ---------- Dữ liệu Bài tập mẫu ---------- */
  const WORKOUTS = [
    {
      id: 'bt001', name: 'Bench Press (Đẩy ngực tạ đòn)',
      muscleGroup: 'Ngực', goals: ['Tăng cơ', 'Tăng sức bền'],
      ageGroups: ['16-25', '26-35', '36-50'],
      mets: 6.0, difficulty: 'Trung bình',
      equipment: 'Ghế tạ, Thanh đòn, Đĩa tạ',
      thumbnail: '../assets/images/exercises/bench-press.jpg',
      description: 'Bài tập cơ bản phát triển cơ ngực, cơ vai trước và cơ tam đầu.',
      instructions: [
        'Nằm ngửa trên ghế tạ, chân đặt vững trên sàn.',
        'Nắm thanh đòn rộng hơn vai, hạ từ từ xuống ngực.',
        'Đẩy thanh đòn lên cho đến khi tay duỗi thẳng.',
        'Giữ hơi thở: hít vào khi hạ, thở ra khi đẩy.',
        'Thực hiện 3–4 set × 8–12 reps.'
      ],
      tips: 'Luôn có người hỗ trợ (spotter) khi tập nặng. Giữ lưng dưới áp sát ghế.',
      bakiReview: {
        modelName: 'Baki Hanma (Combat & Power Stance)',
        focusNote: 'Baki minh họa trục đẩy ổn định, khóa bả vai và kiểm soát nhịp hạ thanh đòn không nảy ngực.',
        tempo: 'Hạ 2s – Chạm nhẹ 0.5s – Đẩy 1s',
        commonMistake: 'Bật hông hoặc nảy thanh đòn trên xương ức khi đẩy nặng.'
      }
    },
    {
      id: 'bt002', name: 'Squat (Gánh tạ)',
      muscleGroup: 'Chân trước (Quads)', goals: ['Tăng cơ', 'Tăng sức bền', 'Giảm mỡ'],
      ageGroups: ['16-25', '26-35', '36-50'],
      mets: 6.5, difficulty: 'Khó',
      equipment: 'Rack Squat, Thanh đòn, Đĩa tạ',
      thumbnail: '../assets/images/exercises/squat.jpg',
      description: 'Bài tập compound chính cho chân, phát triển quads, glutes và core.',
      instructions: [
        'Đặt thanh đòn lên trapezius (cơ vai-gáy), nắm thanh đòn rộng hơn vai.',
        'Bước ra khỏi rack, hai chân rộng bằng vai, mũi chân hơi mở.',
        'Hít vào, hạ hông xuống sâu (ít nhất song song mặt đất).',
        'Thở ra, đẩy gót chân đứng lên, giữ lưng thẳng.',
        'Thực hiện 4 set × 6–10 reps.'
      ],
      tips: 'Đầu gối hướng ra ngoài theo mũi chân. Không nghiêng người về phía trước quá nhiều.',
      bakiReview: {
        modelName: 'Baki Hanma (Low-Center Stance)',
        focusNote: 'Baki mô phỏng trọng tâm hạ thấp vững vàng, mũi chân mở tự nhiên và giữ lưng thẳng suốt biên độ.',
        tempo: 'Hít vào hạ 2s – Đứng lên dứt khoát 1s',
        commonMistake: 'Gối chụm vào trong (valgus) hoặc nhấc gót chân khi xuống sâu.'
      }
    },
    {
      id: 'bt003', name: 'Deadlift (Kéo xô)',
      muscleGroup: 'Lưng', goals: ['Tăng cơ', 'Tăng sức bền'],
      ageGroups: ['16-25', '26-35'],
      mets: 6.0, difficulty: 'Khó',
      equipment: 'Thanh đòn, Đĩa tạ',
      thumbnail: '../assets/images/exercises/deadlift.jpg',
      description: 'Bài tập toàn thân phát triển lưng dưới, mông, gân kheo và grip.',
      instructions: [
        'Đứng trước thanh đòn, chân rộng bằng hông, mu bàn chân sát thanh.',
        'Hạ hông, nắm thanh đòn rộng hơn đầu gối.',
        'Giữ lưng thẳng, ngực ưỡn, kéo thanh đòn lên bằng cách đẩy hông về phía trước.',
        'Đứng thẳng hoàn toàn, siết glutes ở đỉnh.',
        'Hạ thanh đòn từ từ. Thực hiện 3–5 set × 5–8 reps.'
      ],
      tips: 'KHÔNG bao giờ gù lưng. Coi thanh đòn là phần mở rộng của cơ thể.',
      bakiReview: {
        modelName: 'Baki Hanma (Hinge & Lockout Form)',
        focusNote: 'Baki làm nổi bật tư thế siết core, giữ thanh tạ sát thân và khóa hông gọn gàng ở đỉnh.',
        tempo: 'Gồng core – Kéo thẳng trục – Hạ có kiểm soát',
        commonMistake: 'Cong lưng dưới hoặc giật mạnh khi thanh tạ chưa tạo lực căng.'
      }
    },
    {
      id: 'bt004', name: 'Overhead Press (Đẩy vai)',
      muscleGroup: 'Vai', goals: ['Tăng cơ', 'Duy trì sức khỏe'],
      ageGroups: ['16-25', '26-35', '36-50'],
      mets: 5.0, difficulty: 'Trung bình',
      equipment: 'Thanh đòn hoặc Tạ đôi',
      thumbnail: '../assets/images/exercises/overhead-press.jpg',
      description: 'Phát triển cơ vai (deltoid) và tay sau. Tăng sức mạnh ép trên đầu.',
      instructions: [
        'Đứng thẳng, nắm thanh đòn ngang vai.',
        'Đẩy thanh đòn thẳng lên trên đầu.',
        'Duỗi tay hoàn toàn, giữ core siết chặt.',
        'Hạ thanh đòn từ từ về vị trí ban đầu.',
        'Thực hiện 3–4 set × 8–12 reps.'
      ],
      tips: 'Không nghiêng lưng quá mức. Nếu mới tập, bắt đầu với tạ đôi nhẹ.',
      bakiReview: {
        modelName: 'Baki Hanma (Vertical Press Stance)',
        focusNote: 'Baki thể hiện đường đẩy thẳng đứng, siết mông-bụng để khóa thân trên không ngả sau.',
        tempo: 'Đẩy lên 1s – Giữ đỉnh 0.5s – Hạ 2s',
        commonMistake: 'Ưỡn lưng quá mức để đẩy tạ thay vì dùng lực vai.'
      }
    },
    {
      id: 'bt005', name: 'Pull-Up (Kéo xà)',
      muscleGroup: 'Lưng', goals: ['Tăng cơ', 'Tăng sức bền'],
      ageGroups: ['16-25', '26-35'],
      mets: 8.0, difficulty: 'Khó',
      equipment: 'Xà đơn',
      thumbnail: '../assets/images/exercises/pull-up.jpg',
      description: 'Bài tập bodyweight tuyệt vời phát triển cơ lưng rộng (lats) và biceps.',
      instructions: [
        'Nắm xà rộng hơn vai, lòng bàn tay úp ra ngoài.',
        'Treo người, siết core, kéo cơ thể lên cho đến khi cằm vượt qua xà.',
        'Giữ 1 giây ở đỉnh, hạ từ từ xuống.',
        'Không đu đưa hay dùng lực quán tính.',
        'Thực hiện 3–4 set × max reps.'
      ],
      tips: 'Nếu chưa kéo được, dùng dây cao su (resistance band) hỗ trợ.',
      bakiReview: {
        modelName: 'Baki Hanma (Upper-Back Pull Review)',
        focusNote: 'Baki mô phỏng động tác kéo bằng nhóm cơ lưng rộng, hạn chế đung đưa thân dưới.',
        tempo: 'Kéo lên 1.5s – Giữ đỉnh 1s – Hạ 2s',
        commonMistake: 'Vung chân lấy đà hoặc rướn cằm quá mức.'
      }
    },
    {
      id: 'bt006', name: 'Bicep Curl (Cuốn tay trước)',
      muscleGroup: 'Tay trước (Biceps)', goals: ['Tăng cơ', 'Duy trì sức khỏe'],
      ageGroups: ['16-25', '26-35', '36-50'],
      mets: 3.5, difficulty: 'Dễ',
      equipment: 'Tạ đôi hoặc Thanh EZ',
      thumbnail: '../assets/images/exercises/bicep-curl.jpg',
      description: 'Bài tập cô lập cho cơ bắp tay trước, dễ thực hiện phù hợp mọi cấp độ.',
      instructions: [
        'Đứng thẳng, hai tay cầm tạ buông tự nhiên.',
        'Giữ khuỷu tay sát hông, cuốn tạ lên.',
        'Siết cơ biceps ở đỉnh, giữ 1 giây.',
        'Hạ tạ từ từ về vị trí ban đầu.',
        'Thực hiện 3 set × 10–15 reps.'
      ],
      tips: 'Không đu đưa thân người. Tập trung cảm nhận cơ biceps co thắt.',
      bakiReview: {
        modelName: 'Baki Hanma (Arm Isolation Stance)',
        focusNote: 'Baki giữ trục thân cố định, tập trung gập cẳng tay trọn biên độ và siết đỉnh rõ ràng.',
        tempo: 'Cuốn lên 1s – Siết đỉnh 1s – Hạ 2s',
        commonMistake: 'Đẩy khuỷu tay ra trước quá cao hoặc lắc người.'
      }
    },
    {
      id: 'bt007', name: 'Tricep Dip (Chống đẩy song song)',
      muscleGroup: 'Tay sau (Triceps)', goals: ['Tăng cơ', 'Tăng sức bền'],
      ageGroups: ['16-25', '26-35'],
      mets: 5.0, difficulty: 'Trung bình',
      equipment: 'Ghế / Xà kép',
      thumbnail: '../assets/images/exercises/tricep-dip.jpg',
      description: 'Phát triển cơ tay sau (triceps) và phần dưới ngực.',
      instructions: [
        'Nắm hai thanh xà kép, nâng người lên, tay duỗi thẳng.',
        'Hạ từ từ cho đến khi khuỷu tay tạo góc 90°.',
        'Đẩy người lên trở lại vị trí ban đầu.',
        'Nghiêng người về phía trước nhẹ nhàng để tăng kích thích ngực.',
        'Thực hiện 3 set × 8–12 reps.'
      ],
      tips: 'Nếu quá khó, thực hiện bench dip trên ghế.',
      bakiReview: {
        modelName: 'Baki Hanma (Parallel Dip Review)',
        focusNote: 'Baki minh họa điểm hạ khuỷu tay ~90° và đẩy lên dứt khoát không nhún vai.',
        tempo: 'Hạ 2s – Đẩy thẳng 1s',
        commonMistake: 'Hạ vai quá sâu gây căng khớp vai trước.'
      }
    },
    {
      id: 'bt008', name: 'Plank (Chống đẩy giữ)',
      muscleGroup: 'Bụng (Core)', goals: ['Duy trì sức khỏe', 'Giảm mỡ', 'Linh hoạt & Dẻo dai'],
      ageGroups: ['16-25', '26-35', '36-50'],
      mets: 3.8, difficulty: 'Dễ',
      equipment: 'Thảm tập',
      thumbnail: '../assets/images/exercises/plank.jpg',
      description: 'Bài tập isometric tăng sức mạnh core, cải thiện tư thế.',
      instructions: [
        'Nằm sấp, chống hai cẳng tay xuống sàn, khuỷu tay dưới vai.',
        'Nâng người lên, giữ cơ thể thẳng từ đầu đến gót chân.',
        'Siết bụng, glutes, giữ hơi thở đều.',
        'Giữ 30–60 giây, nghỉ 30 giây.',
        'Thực hiện 3–4 set.'
      ],
      tips: 'Không để hông rơi hoặc nâng quá cao. Nhìn xuống sàn.',
      bakiReview: {
        modelName: 'Baki Hanma (Core Lock Stance)',
        focusNote: 'Baki giữ đường thẳng từ đầu – vai – hông – gót chân, siết core ổn định trong suốt thời gian giữ.',
        tempo: 'Giữ tĩnh & thở nhịp nhàng liên tục',
        commonMistake: 'Võng lưng dưới hoặc đẩy mông lên cao làm giảm lực vào bụng.'
      }
    },
    {
      id: 'bt009', name: 'Lunge (Chùng chân)',
      muscleGroup: 'Mông (Glutes)', goals: ['Tăng cơ', 'Giảm mỡ', 'Duy trì sức khỏe'],
      ageGroups: ['16-25', '26-35', '36-50'],
      mets: 5.0, difficulty: 'Trung bình',
      equipment: 'Tạ đôi (không bắt buộc)',
      thumbnail: '../assets/images/exercises/lunge.jpg',
      description: 'Bài tập đơn chân phát triển mông, đùi trước và cải thiện thăng bằng.',
      instructions: [
        'Đứng thẳng, bước một chân về phía trước.',
        'Hạ hông xuống cho đến khi cả hai đầu gối tạo góc 90°.',
        'Đầu gối trước không vượt quá mũi chân.',
        'Đẩy gót chân trước đứng lên, trở về vị trí ban đầu.',
        'Đổi chân. Thực hiện 3 set × 10–12 reps/chân.'
      ],
      tips: 'Giữ thân trên thẳng. Có thể cầm tạ đôi để tăng cường độ.',
      bakiReview: {
        modelName: 'Baki Hanma (Split Stance Balance)',
        focusNote: 'Baki thể hiện bước chân giữ thăng bằng tốt, hạ trọng tâm thẳng đứng và dồn lực gót chân trước.',
        tempo: 'Bước & hạ 1.5s – Đẩy về 1s',
        commonMistake: 'Bước quá ngắn làm gối trước đổ vượt mũi chân nhiều.'
      }
    },
    {
      id: 'bt010', name: 'Burpee (Nhảy sao)',
      muscleGroup: 'Toàn thân', goals: ['Giảm mỡ', 'Tăng sức bền'],
      ageGroups: ['16-25', '26-35'],
      mets: 8.0, difficulty: 'Khó',
      equipment: 'Không cần',
      thumbnail: '../assets/images/exercises/burpee.jpg',
      description: 'Bài tập HIIT hiệu quả nhất để đốt cháy mỡ thừa và tăng thể lực.',
      instructions: [
        'Đứng thẳng, hạ người xuống tư thế squat, hai tay chạm sàn.',
        'Nhảy hai chân ra phía sau vào tư thế plank.',
        'Thực hiện 1 cái chống đẩy (push-up).',
        'Nhảy hai chân về phía tay, bật nhảy cao lên trời.',
        'Thực hiện 3 set × 10–15 reps hoặc 30 giây liên tục.'
      ],
      tips: 'Duy trì nhịp thở. Nếu mới bắt đầu, bỏ qua bước push-up.',
      bakiReview: {
        modelName: 'Baki Hanma (Explosive Conditioning)',
        focusNote: 'Baki chuyển tiếp mượt giữa hạ người – plank – bật nhảy, giữ nhịp thở đều để tránh hụt hơi nhanh.',
        tempo: 'Chuyển pha liên tục – Bật nhảy dứt khoát',
        commonMistake: 'Tiếp đất cứng gối hoặc nín thở suốt chuỗi động tác.'
      }
    },
    {
      id: 'bt011', name: 'Calf Raise (Nâng bắp chân)',
      muscleGroup: 'Bắp chân (Calves)', goals: ['Tăng cơ', 'Duy trì sức khỏe'],
      ageGroups: ['16-25', '26-35', '36-50'],
      mets: 3.5, difficulty: 'Dễ',
      equipment: 'Bậc thang hoặc Máy calf raise',
      thumbnail: '../assets/images/exercises/calf-raise.jpg',
      description: 'Bài tập cô lập cho cơ bắp chân (gastrocnemius & soleus).',
      instructions: [
        'Đứng trên mép bậc thang, gót chân thòng xuống.',
        'Nâng gót chân lên cao nhất có thể, siết cơ bắp chân.',
        'Giữ 1-2 giây ở đỉnh.',
        'Hạ gót chân từ từ xuống sâu hơn mép bậc.',
        'Thực hiện 3–4 set × 15–20 reps.'
      ],
      tips: 'Thực hiện chậm rãi, cảm nhận cơ co giãn hoàn toàn.',
      bakiReview: {
        modelName: 'Baki Hanma (Footwork & Calf Drive)',
        focusNote: 'Baki minh họa độ nảy cổ chân linh hoạt, kiễng cao hết biên độ và giữ đỉnh rõ nét.',
        tempo: 'Nâng 1s – Giữ đỉnh 1–2s – Hạ chậm 2s',
        commonMistake: 'Nhún gối thay vì dùng lực cổ chân và bắp chân.'
      }
    },
    {
      id: 'bt012', name: 'Hamstring Curl (Co chân sau)',
      muscleGroup: 'Chân sau (Hamstrings)', goals: ['Tăng cơ', 'Linh hoạt & Dẻo dai'],
      ageGroups: ['16-25', '26-35', '36-50'],
      mets: 4.0, difficulty: 'Dễ',
      equipment: 'Máy Leg Curl',
      thumbnail: '../assets/images/exercises/hamstring-curl.jpg',
      description: 'Phát triển cơ gân kheo, cải thiện sự cân bằng chân trước-sau.',
      instructions: [
        'Nằm sấp trên máy leg curl, mắt cá chân dưới đệm.',
        'Siết cơ gân kheo, kéo đệm về phía mông.',
        'Giữ 1 giây ở đỉnh, hạ từ từ.',
        'Không dùng lực quán tính, giữ hông dán sát máy.',
        'Thực hiện 3 set × 10–15 reps.'
      ],
      tips: 'Điều chỉnh đệm sao cho mắt cá chân nằm ngay dưới.',
      bakiReview: {
        modelName: 'Baki Hanma (Hamstring Control)',
        focusNote: 'Baki giữ hông ép sát đệm, co chân trọn biên độ và kiểm soát nhịp hạ không thả rơi tạ.',
        tempo: 'Co lên 1s – Giữ 1s – Hạ chậm 2s',
        commonMistake: 'Nhấc hông lên khỏi đệm khi kéo nặng.'
      }
    },
    {
      id: 'bt013', name: 'Yoga – Sun Salutation (Chào mặt trời)',
      muscleGroup: 'Toàn thân', goals: ['Linh hoạt & Dẻo dai', 'Duy trì sức khỏe'],
      ageGroups: ['16-25', '26-35', '36-50'],
      mets: 3.0, difficulty: 'Dễ',
      equipment: 'Thảm Yoga',
      thumbnail: '../assets/images/exercises/yoga-sun-salutation.jpg',
      description: 'Chuỗi 12 tư thế Yoga cơ bản giúp kéo giãn, tăng linh hoạt toàn thân.',
      instructions: [
        'Bắt đầu ở tư thế Mountain Pose (đứng thẳng, hai tay chắp trước ngực).',
        'Hít vào, đưa hai tay lên trời (Upward Salute).',
        'Thở ra, gập người về phía trước (Forward Fold).',
        'Hít vào, đưa chân phải ra sau (Low Lunge).',
        'Tiếp tục chuỗi theo hướng dẫn Yoga. Lặp lại 5–10 vòng.'
      ],
      tips: 'Tập trung vào hơi thở. Không ép cơ thể quá mức giới hạn.',
      bakiReview: {
        modelName: 'Baki Hanma (Flexibility & Flow)',
        focusNote: 'Baki chuyển tư thế mềm mại theo nhịp thở, mở rộng biên độ khớp an toàn mà không giật cục.',
        tempo: 'Chuyển động chậm rãi đồng bộ hơi thở',
        commonMistake: 'Gồng cứng cơ thể hoặc nín thở khi gập/duỗi.'
      }
    },
    {
      id: 'bt014', name: 'Lat Pulldown (Kéo cáp xổ xuống)',
      muscleGroup: 'Lưng', goals: ['Tăng cơ', 'Duy trì sức khỏe'],
      ageGroups: ['16-25', '26-35', '36-50'],
      mets: 5.0, difficulty: 'Trung bình',
      equipment: 'Máy kéo cáp',
      thumbnail: '../assets/images/exercises/lat-pulldown.jpg',
      description: 'Phát triển cơ lưng rộng. Phù hợp cho người chưa kéo xà được.',
      instructions: [
        'Ngồi trên máy, đùi kẹp dưới đệm, nắm thanh kéo rộng hơn vai.',
        'Kéo thanh xuống phía trên ngực, siết lưng.',
        'Giữ 1 giây, từ từ thả thanh lên.',
        'Giữ thân trên hơi ngả về sau 15–20°.',
        'Thực hiện 3–4 set × 10–12 reps.'
      ],
      tips: 'Không kéo thanh ra sau gáy – gây chấn thương vai.',
      bakiReview: {
        modelName: 'Baki Hanma (Lat Pulldown Precision)',
        focusNote: 'Baki giữ thân hơi ngả ổn định, kéo thanh về phía ngực trên và kiểm soát lúc nhả cáp.',
        tempo: 'Kéo xuống 1.5s – Siết 1s – Nhả cáp 2s',
        commonMistake: 'Ngả người quá sâu hoặc kéo thanh ra sau gáy.'
      }
    },
    {
      id: 'bt015', name: 'Chạy bộ trên máy (Treadmill)',
      muscleGroup: 'Toàn thân', goals: ['Giảm mỡ', 'Tăng sức bền', 'Duy trì sức khỏe'],
      ageGroups: ['16-25', '26-35', '36-50'],
      mets: 7.0, difficulty: 'Trung bình',
      equipment: 'Máy chạy bộ',
      thumbnail: '../assets/images/exercises/treadmill.jpg',
      description: 'Bài tập cardio phổ biến giúp đốt cháy mỡ và tăng sức bền tim mạch.',
      instructions: [
        'Khởi động với tốc độ chậm 3-5 km/h trong 3–5 phút.',
        'Tăng tốc lên 7-10 km/h tùy thể lực.',
        'Giữ tư thế thẳng, không bám tay vịn.',
        'Duy trì 20–40 phút.',
        'Hạ tốc dần và cool-down 3–5 phút.'
      ],
      tips: 'Mang giày chạy phù hợp. Có thể xen kẽ HIIT (tăng tốc 30s, nghỉ 30s).',
      bakiReview: {
        modelName: 'Baki Hanma (Cadence & Stride)',
        focusNote: 'Baki giữ dáng chạy thẳng, đánh tay vuông góc nhịp nhàng và bước chân gọn ngay dưới trọng tâm.',
        tempo: 'Nhịp bước đều – Giữ dáng không tì tay vịn',
        commonMistake: 'Sải bước quá dài ra trước mặt hoặc khom lưng bám tay vịn.'
      }
    }
    ,{
      id: 'bt016', name: 'Bước cao (High Knees)', motionKey: 'highknees',
      muscleGroup: 'Toàn thân', goals: ['Giảm mỡ', 'Tăng sức bền'],
      ageGroups: ['16-25', '26-35', '36-50'],
      mets: 8.0, difficulty: 'Trung bình',
      equipment: 'Không cần dụng cụ',
      thumbnail: '../assets/images/exercises/high-knees.jpg',
      description: 'Dậm chân tại chỗ, nâng cao gối lần lượt – bài cardio cường độ cao làm nóng cơ thể và đốt calo.',
      instructions: [
        'Đứng thẳng, hai chân rộng bằng hông, siết nhẹ core.',
        'Nâng gối phải lên ngang hông, đồng thời đánh tay trái lên phía trước.',
        'Hạ chân phải xuống mũi chân, ngay lập tức nâng gối trái.',
        'Giữ thân thẳng, nhún nhẹ trên mũi chân, thở đều.',
        'Thực hiện 3 set × 30–45 giây.'
      ],
      tips: 'Giữ lưng thẳng, không ngả người ra sau; tiếp đất nhẹ bằng nửa bàn chân trước.',
      bakiReview: {
        modelName: 'Baki Hanma (Sprint Rhythm)',
        focusNote: 'Baki dậm chân nhịp nhàng, gối lên ngang hông, tay đánh đối bên và thân nhún nhẹ theo mỗi bước.',
        tempo: '2 bước / 1,2 giây – nhịp đều, không dồn dập',
        commonMistake: 'Nâng gối thấp, ngả người ra sau hoặc dậm cả gót chân nặng nề.'
      }
    },
    {
      id: 'bt017', name: 'Gập người ngược với chân giơ lên (Reverse Crunch)', motionKey: 'reversecrunch',
      muscleGroup: 'Bụng (Core)', goals: ['Tăng cơ', 'Giảm mỡ', 'Duy trì sức khỏe'],
      ageGroups: ['16-25', '26-35', '36-50'],
      mets: 3.8, difficulty: 'Trung bình',
      equipment: 'Thảm tập',
      thumbnail: '../assets/images/exercises/reverse-crunch.jpg',
      description: 'Cuộn hông và đưa chân lên cao để tập trung vào cơ bụng dưới.',
      instructions: [
        'Nằm ngửa, hai tay ép sàn cạnh người, gối gập 90°, đùi vuông góc sàn.',
        'Thở ra, siết bụng dưới, cuộn hông kéo gối về phía ngực.',
        'Đạp chân lên trần, nâng hông khỏi sàn một nhịp ngắn.',
        'Hít vào, hạ hông thật chậm về tư thế ban đầu.',
        'Thực hiện 3 set × 12–15 reps.'
      ],
      tips: 'Dùng cơ bụng để cuộn hông, không vung chân lấy đà.',
      bakiReview: {
        modelName: 'Baki Hanma (Floor Control)',
        focusNote: 'Baki giữ lưng trên áp sàn, cuộn hông tuần tự và hạ chậm để bụng dưới luôn căng.',
        tempo: 'Cuộn 2s – Giữ đỉnh 1s – Hạ 1s',
        commonMistake: 'Vung chân lấy đà, kéo cổ bằng tay hoặc thả hông rơi xuống sàn.'
      }
    },
    {
      id: 'bt018', name: 'Đá rung (Flutter Kicks)', motionKey: 'flutter',
      muscleGroup: 'Bụng (Core)', goals: ['Tăng sức bền', 'Giảm mỡ', 'Duy trì sức khỏe'],
      ageGroups: ['16-25', '26-35', '36-50'],
      mets: 3.8, difficulty: 'Trung bình',
      equipment: 'Thảm tập',
      thumbnail: '../assets/images/exercises/flutter-kicks.jpg',
      description: 'Nằm ngửa, giữ chân trên không và đá luân phiên biên độ nhỏ để siết cơ bụng dưới.',
      instructions: [
        'Nằm ngửa, tay đặt dưới mông hoặc dọc thân, ép lưng dưới xuống sàn.',
        'Duỗi thẳng hai chân và nâng cách sàn khoảng 30°.',
        'Đá luân phiên hai chân lên xuống với biên độ nhỏ, nhịp đều.',
        'Giữ cổ thả lỏng, thở đều, không để lưng dưới cong khỏi sàn.',
        'Thực hiện 3 set × 20–30 giây.'
      ],
      tips: 'Nếu lưng dưới bị cong, nâng chân cao hơn hoặc thu hẹp biên độ.',
      bakiReview: {
        modelName: 'Baki Hanma (Core Lock)',
        focusNote: 'Baki giữ chân thẳng lơ lửng, biên độ đá nhỏ và lưng dưới khóa chặt xuống sàn.',
        tempo: '1 nhịp đá / 0,4 giây',
        commonMistake: 'Đá biên độ quá lớn, cong lưng dưới hoặc nín thở.'
      }
    }
  ];

  /* ---------- Helper: localStorage ---------- */
  function _get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }
  function _set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  /* ---------- INIT – Seed data nếu chưa có ---------- */
  function init() {
    if (!localStorage.getItem('fg_workouts')) {
      _set('fg_workouts', WORKOUTS);
    } else {
      // Loại bỏ dữ liệu cũ không tương thích schema và đồng bộ thumbnail mới
      const byId = new Map(WORKOUTS.map(w => [w.id, w]));
      const stored = _get('fg_workouts', [])
        .filter(w => w && w.name && Array.isArray(w.goals))
        .map(w => {
          const ref = byId.get(w.id);
          return ref ? { ...w, thumbnail: ref.thumbnail } : w;
        });
      const have = new Set(stored.map(w => w.id));
      const missing = WORKOUTS.filter(w => !have.has(w.id));
      _set('fg_workouts', stored.concat(missing));
    }
    if (!localStorage.getItem('fg_users')) {
      _set('fg_users', [
        {
          id: 'u001',
          name: 'Nguyễn Nhật Hoàng',
          email: 'hoang@demo.com',
          password: 'Demo@123',
          role: 'user',
          createdAt: '2026-01-15'
        },
        {
          id: 'u002',
          name: 'Bùi Thanh Bình',
          email: 'binh@demo.com',
          password: 'Demo@123',
          role: 'user',
          createdAt: '2026-02-10'
        },
        {
          id: 'admin01',
          name: 'Admin FlexGrown',
          email: 'admin@flexgrown.vn',
          password: 'Admin@123',
          role: 'admin',
          createdAt: '2026-01-01'
        }
      ]);
    }
    if (!localStorage.getItem('fg_workout_logs')) {
      _set('fg_workout_logs', []);
    }
  }

  /* ---------- PUBLIC API ---------- */
  return {
    PAL_MAP,
    BMI_CATEGORIES,
    MUSCLE_GROUPS,
    WORKOUT_GOALS,
    AGE_GROUPS,
    MOTION_PRESETS,
    MOTION_BY_EXERCISE,
    resolveMotion,
    WORKOUTS,
    get: _get,
    set: _set,
    init
  };
})();

// Khởi tạo dữ liệu khi load
FlexData.init();