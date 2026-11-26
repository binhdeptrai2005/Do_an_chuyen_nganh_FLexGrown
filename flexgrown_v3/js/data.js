/* =============================================
   FlexGrown – Mock Data & 16-Exercise Catalog
   Lưu vào localStorage khi chưa có / đồng bộ phiên bản
   ============================================= */

const FlexData = (() => {
  'use strict';

  const DATA_VERSION = '2.2-16ex-bench';
  const FALLBACK_IMAGE = '../assets/images/workouts/fallback.svg';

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

  /* ---------- Danh sách chuẩn 16 Bài tập (9 Gym + 7 Yoga) ---------- */
  const WORKOUTS = [
    /* ================= I. GYM – CÓ DỤNG CỤ (6 bài) ================= */
    {
      id: 'barbell-squat',
      nameEn: 'Barbell Squat',
      nameVi: 'Squat với thanh đòn',
      category: 'gym',
      equipmentType: 'with-equipment',
      equipmentList: ['Thanh đòn', 'Giá đỡ tạ'],
      difficulty: 'Khó',
      mets: 6.5,
      targetMusclesOrBenefits: 'Đùi trước (Quads), đùi sau, mông, core',
      suitableFor: ['Tăng cơ', 'Tăng sức bền', 'Giảm mỡ', '16–35 tuổi'],
      description: 'Bài tập compound nền tảng giúp phát triển sức mạnh và khối lượng cơ toàn bộ thân dưới cùng khả năng ổn định core.',
      image: '../assets/images/exercises/barbell-squat.jpg',
      steps: [
        'Đặt thanh đòn lên phần cơ cầu vai trên (upper traps), hai tay nắm thanh đòn chắc chắn rộng hơn vai.',
        'Bước lùi khỏi giá đỡ, đặt hai chân rộng bằng vai và mũi chân xoay nhẹ ra ngoài 15–30°.',
        'Hít sâu, gồng chặt core, đẩy hông ra sau và hạ người xuống cho đến khi đùi ít nhất song song mặt sàn.',
        'Giữ ngực mở và đầu gối hướng theo mũi chân, không để gối chụm vào trong.',
        'Thở ra, đạp mạnh gót chân xuống sàn để đứng thẳng lên. Thực hiện 4 set × 6–10 reps.'
      ],
      hasAnimation: false,
      animationKey: null,
      motionReview: {
        summary: 'Trọng tâm rơi thẳng qua giữa bàn chân, lưng giữ trung tính xuyên suốt biên độ hạ và đứng lên.',
        tempoTip: 'Hạ 2–3 giây – Giữ đáy 0.5 giây – Đứng lên dứt khoát 1 giây',
        phases: [
          'Khóa core & mở ngực',
          'Đẩy hông hạ sâu kiểm soát',
          'Giữ đáy giữ thăng bằng',
          'Đạp gót đứng thẳng & siết mông'
        ],
        commonMistake: 'Gối chụm vào trong (knee valgus), nhấc gót chân hoặc gù lưng dưới khi xuống sâu.'
      }
    },
    {
      id: 'goblet-squat',
      nameEn: 'Goblet Squat',
      nameVi: 'Squat ôm tạ đơn trước ngực',
      category: 'gym',
      equipmentType: 'with-equipment',
      equipmentList: ['Tạ đơn (Dumbbell)'],
      difficulty: 'Dễ',
      mets: 5.0,
      targetMusclesOrBenefits: 'Đùi trước, mông, core',
      suitableFor: ['Tăng cơ', 'Giảm mỡ', 'Duy trì sức khỏe', 'Người mới'],
      description: 'Biến thể Squat thân thiện với cột sống nhờ giữ tạ đơn trước ngực giúp đối trọng tự nhiên và dễ giữ lưng thẳng.',
      image: '../assets/images/exercises/goblet-squat.jpg',
      steps: [
        'Đứng thẳng, hai chân rộng hơn vai một chút, hai tay ôm phần đầu trên của tạ đơn đặt sát trước ngực.',
        'Khép khuỷu tay hướng xuống dưới, giữ vai thả lỏng và siết nhẹ cơ bụng.',
        'Hít vào, đẩy hông ra sau và hạ người xuống sâu sao cho khuỷu tay chạm nhẹ mặt trong đầu gối.',
        'Giữ lưng thẳng tự nhiên ở điểm thấp nhất trong 1 nhịp ngắn.',
        'Thở ra, đạp gót chân đứng lên vị trí ban đầu. Thực hiện 3–4 set × 10–12 reps.'
      ],
      hasAnimation: false,
      animationKey: null,
      motionReview: {
        summary: 'Tạ đặt sát ngực đóng vai trò đối trọng giúp giữ thân trên dựng thẳng và mở hông sâu hơn.',
        tempoTip: 'Hạ 2 giây – Giữ đáy 1 giây – Đẩy lên 1 giây',
        phases: [
          'Ôm tạ sát ngực & khóa core',
          'Hạ hông sâu mở gối tự nhiên',
          'Khuỷu tay chạm nhẹ mặt trong gối',
          'Đẩy gót đứng thẳng hoàn toàn'
        ],
        commonMistake: 'Để tạ rời xa ngực khiến vai mỏi và thân người đổ gập về trước.'
      }
    },
    {
      id: 'barbell-bench-press',
      nameEn: 'Barbell Bench Press',
      nameVi: 'Đẩy ngực ngang với thanh đòn',
      category: 'gym',
      equipmentType: 'with-equipment',
      equipmentList: ['Thanh đòn', 'Ghế phẳng'],
      difficulty: 'Trung bình',
      mets: 6.0,
      targetMusclesOrBenefits: 'Ngực, vai trước, tay sau',
      suitableFor: ['Tăng cơ', 'Tăng sức bền', 'Sức mạnh thân trên'],
      description: 'Bài tập đẩy ngang kinh điển giúp xây dựng độ dày và sức mạnh tối đa cho cơ ngực, vai trước và tay sau.',
      image: '../assets/images/exercises/barbell-bench-press.jpg',
      steps: [
        'Nằm ngửa trên ghế phẳng, mắt nằm ngay dưới thanh đòn, hai bàn chân đặt vững trên sàn.',
        'Ép hai bả vai vào ghế, ưỡn nhẹ ngực và nắm thanh đòn rộng hơn vai khoảng 1.5 lần.',
        'Nhấc thanh đòn ra khỏi giá, hít vào và hạ có kiểm soát xuống vị trí giữa/dưới ngực.',
        'Khuỷu tay tạo góc khoảng 45–60° so với thân người để bảo vệ khớp vai.',
        'Thở ra, đẩy mạnh thanh đòn lên quỹ đạo hơi chếch về phía vai. Thực hiện 3–4 set × 8–12 reps.'
      ],
      hasAnimation: true,
      animationKey: 'barbell-bench-press',
      motionReview: {
        summary: 'Khóa bả vai sát ghế và giữ cổ tay thẳng trục với cẳng tay để tối ưu lực đẩy vào cơ ngực.',
        tempoTip: 'Hạ 2 giây – Chạm nhẹ ngực – Đẩy lên 1 giây',
        phases: [
          'Ép bả vai & giữ thanh ổn định',
          'Hạ thanh kiểm soát xuống ngực',
          'Giữ căng ngực tại điểm đáy',
          'Đẩy bùng nổ & khóa nhẹ khuỷu tay'
        ],
        commonMistake: 'Mở khuỷu tay ngang 90°, bật hông khỏi ghế hoặc nảy thanh đòn trên xương ức.'
      }
    },
    {
      id: 'dumbbell-bench-press',
      nameEn: 'Dumbbell Bench Press',
      nameVi: 'Đẩy ngực với tạ đơn',
      category: 'gym',
      equipmentType: 'with-equipment',
      equipmentList: ['Tạ đơn', 'Ghế phẳng'],
      difficulty: 'Trung bình',
      mets: 5.5,
      targetMusclesOrBenefits: 'Ngực, vai trước, tay sau',
      suitableFor: ['Tăng cơ', 'Cân bằng hai bên', 'Duy trì sức khỏe'],
      description: 'Sử dụng tạ đơn cho biên độ chuyển động rộng hơn thanh đòn, giúp cân bằng sức mạnh giữa hai bên tay và siết cơ ngực sâu hơn.',
      image: '../assets/images/exercises/dumbbell-bench-press.jpg',
      steps: [
        'Ngồi trên ghế phẳng với hai tạ đơn đặt trên đùi, sau đó ngả người nằm xuống và đưa tạ lên ngang ngực.',
        'Xoay cổ tay nhẹ sao cho khuỷu tay tạo góc ~45° so với thân, bả vai ép chặt vào mặt ghế.',
        'Hít vào, hạ hai tạ đơn xuống sâu ngang mức ngực để kéo giãn sợi cơ ngực.',
        'Thở ra, đẩy hai tạ lên theo hình vòng cung nhẹ hướng vào nhau nhưng không chạm va mạnh.',
        'Kiểm soát nhịp hạ và lặp lại 3–4 set × 10–12 reps.'
      ],
      hasAnimation: false,
      animationKey: null,
      motionReview: {
        summary: 'Biên độ hạ sâu và quỹ đạo hội tụ nhẹ ở đỉnh giúp kích hoạt tối đa cả cơ ngực trong và ngoài.',
        tempoTip: 'Hạ 2 giây – Kéo giãn 0.5 giây – Đẩy 1 giây',
        phases: [
          'Ổn định hai tạ thẳng vai',
          'Hạ tạ sâu mở rộng lồng ngực',
          'Giữ căng đáy không thả lỏng vai',
          'Đẩy tạ hội tụ lên trên ngực'
        ],
        commonMistake: 'Hạ tạ lệch hai bên hoặc để cẳng tay nghiêng làm mất lực đòn bẩy.'
      }
    },
    {
      id: 'lat-pulldown',
      nameEn: 'Lat Pulldown',
      nameVi: 'Kéo xô với máy cáp',
      category: 'gym',
      equipmentType: 'with-equipment',
      equipmentList: ['Máy kéo cáp'],
      difficulty: 'Trung bình',
      mets: 5.0,
      targetMusclesOrBenefits: 'Xô (Lats), lưng giữa, tay trước',
      suitableFor: ['Tăng cơ', 'Duy trì sức khỏe', 'Thân trên chữ V'],
      description: 'Bài tập kéo dọc trên máy cáp giúp mở rộng độ rộng cơ lưng xô và là bước đệm lý tưởng trước khi chinh phục Pull-up.',
      image: '../assets/images/exercises/lat-pulldown.jpg',
      steps: [
        'Điều chỉnh đệm kẹp đùi vừa khít, nắm thanh kéo rộng hơn vai với lòng bàn tay hướng ra trước.',
        'Ngồi thẳng, ưỡn ngực nhẹ và ngả thân trên ra sau khoảng 15°.',
        'Hít vào trước khi kéo, sau đó thở ra và kéo thanh cáp xuống ngang xương đòn/ngực trên bằng lực ép khuỷu tay xuống.',
        'Giữ 1 giây ở điểm cuối để siết chặt cơ xô và lưng giữa.',
        'Từ từ thả thanh cáp lên có kiểm soát cho đến khi tay duỗi gần thẳng. Thực hiện 3–4 set × 10–12 reps.'
      ],
      hasAnimation: false,
      animationKey: null,
      motionReview: {
        summary: 'Chủ động hạ vai (depress scapula) trước khi gập khuỷu để lực tập trung vào cơ xô thay vì bắp tay.',
        tempoTip: 'Kéo xuống 1.5 giây – Siết 1 giây – Nhả cáp 2 giây',
        phases: [
          'Duỗi tay kiểm soát & hạ cầu vai',
          'Kéo thanh về phía ngực trên',
          'Ép khuỷu sát sườn giữ 1 nhịp',
          'Nhả cáp chậm giữ căng cơ xô'
        ],
        commonMistake: 'Ngả lưng quá sâu để giật tạ hoặc kéo thanh ra sau gáy gây áp lực khớp vai.'
      }
    },
    {
      id: 'pull-up',
      nameEn: 'Pull-up',
      nameVi: 'Hít xà đơn',
      category: 'gym',
      equipmentType: 'with-equipment',
      equipmentList: ['Xà đơn'],
      difficulty: 'Khó',
      mets: 8.0,
      targetMusclesOrBenefits: 'Xô, lưng trên, tay trước',
      suitableFor: ['Tăng cơ', 'Tăng sức bền', 'Calisthenics'],
      description: 'Vua của các bài tập thân trên với trọng lượng cơ thể, phát triển toàn diện cơ lưng rộng (Lats), lưng trên và sức mạnh cẳng tay.',
      image: '../assets/images/exercises/pull-up.jpg',
      steps: [
        'Nắm thanh xà đơn rộng hơn vai một chút, lòng bàn tay hướng ra trước (pronated grip).',
        'Treo người thẳng tay, siết nhẹ core và mông để giữ thân dưới không đung đưa.',
        'Kéo bả vai xuống, sau đó kéo thân người lên bằng cách hướng ngực về phía xà cho đến khi cằm vượt qua xà.',
        'Giữ 1 nhịp ở đỉnh để cảm nhận cơ lưng trên và xô siết chặt.',
        'Hạ người xuống chậm rãi có kiểm soát về tư thế treo thẳng tay. Thực hiện 3–4 set × max reps.'
      ],
      hasAnimation: true,
      animationKey: 'pull-up',
      motionReview: {
        summary: 'Baki mô phỏng động tác kéo thẳng trục bằng cơ xô, giữ thân dưới khóa gọn không vung chân lấy đà.',
        tempoTip: 'Kéo lên 1.5 giây – Giữ đỉnh 1 giây – Hạ xuống 2 giây',
        phases: [
          'Vào form & căng cơ',
          'Kéo dứt khoát bằng xô',
          'Giữ đỉnh 1 nhịp',
          'Trả về có kiểm soát'
        ],
        commonMistake: 'Vung chân lấy đà (kipping), rướn cổ quá mức hoặc chưa hạ hết biên độ tay.'
      }
    },

    /* ================= I. GYM – KHÔNG DỤNG CỤ (3 bài) ================= */
    {
      id: 'push-up',
      nameEn: 'Push-up',
      nameVi: 'Hít đất',
      category: 'gym',
      equipmentType: 'no-equipment',
      equipmentList: ['Không dụng cụ'],
      difficulty: 'Dễ',
      mets: 4.5,
      targetMusclesOrBenefits: 'Ngực, vai, tay sau, core',
      suitableFor: ['Tăng cơ', 'Tăng sức bền', 'Tập tại nhà', 'Mọi cấp độ'],
      description: 'Bài tập bodyweight nền tảng tác động đồng thời vào ngực, vai trước, tay sau và khả năng giữ trục cơ lõi.',
      image: '../assets/images/exercises/push-up.jpg',
      steps: [
        'Chống hai tay xuống sàn rộng hơn vai một chút, các ngón tay xòe bám vững sàn, mũi chân chống nâng thân.',
        'Siết chặt cơ bụng và cơ mông sao cho từ đầu đến gót chân tạo thành một đường thẳng.',
        'Hít vào, gập khuỷu tay tạo góc ~45° so với thân người và hạ ngực xuống gần chạm sàn.',
        'Giữ ở điểm đáy 1 nhịp ngắn mà không để hông võng xuống.',
        'Thở ra, đẩy mạnh lòng bàn tay xuống sàn đưa thân người về tư thế plank cao. Thực hiện 3–4 set × 10–20 reps.'
      ],
      hasAnimation: true,
      animationKey: 'push-up',
      motionReview: {
        summary: 'Baki giữ toàn thân thành một khối thẳng từ đầu đến gót chân, khuỷu tay khép ~45° bảo vệ khớp vai.',
        tempoTip: 'Hạ xuống 2 giây – Giữ đáy 0.5 giây – Đẩy lên 1 giây',
        phases: [
          'Vào form plank cao, siết bụng & mông',
          'Gập khuỷu tay ~45°, hạ ngực kiểm soát',
          'Giữ đáy 1 nhịp, lưng thẳng không võng',
          'Thở ra, đẩy mạnh về vị trí ban đầu'
        ],
        commonMistake: 'Võng thắt lưng, chổng mông quá cao hoặc mở khuỷu tay ngang 90°.'
      }
    },
    {
      id: 'forward-lunge',
      nameEn: 'Forward Lunge',
      nameVi: 'Chùng chân bước tới',
      category: 'gym',
      equipmentType: 'no-equipment',
      equipmentList: ['Không dụng cụ'],
      difficulty: 'Trung bình',
      mets: 5.0,
      targetMusclesOrBenefits: 'Mông, đùi trước, thăng bằng',
      suitableFor: ['Tăng cơ', 'Giảm mỡ', 'Cải thiện thăng bằng'],
      description: 'Bài tập đơn chân hiệu quả cao giúp phát triển cơ mông, đùi trước và cải thiện khả năng kiểm soát thăng bằng từng bên chân.',
      image: '../assets/images/exercises/forward-lunge.jpg',
      steps: [
        'Đứng thẳng, hai chân rộng bằng hông, hai tay chống hông hoặc chắp trước ngực để giữ thăng bằng.',
        'Bước một chân dài về phía trước, tiếp đất bằng gót chân trước rồi hạ bàn chân vững.',
        'Hít vào, hạ trọng tâm thẳng xuống cho đến khi cả hai đầu gối gập gần góc 90°, gối sau gần chạm sàn.',
        'Giữ thân trên thẳng, đầu gối trước hướng thẳng theo mũi chân và không đổ quá sâu ra trước.',
        'Thở ra, đạp mạnh gót chân trước để đẩy người lùi về tư thế đứng ban đầu rồi đổi chân. Thực hiện 3 set × 10–12 reps/chân.'
      ],
      hasAnimation: false,
      animationKey: null,
      motionReview: {
        summary: 'Bước đủ dài để tạo góc 90° ở cả hai gối và dồn lực đẩy về từ gót chân trước.',
        tempoTip: 'Bước & hạ 1.5 giây – Đạp gót trở về 1 giây',
        phases: [
          'Đứng thẳng giữ trục core',
          'Bước tới tiếp đất vững gót chân',
          'Hạ trọng tâm vuông góc 90°/90°',
          'Đạp gót trước trở về tư thế đầu'
        ],
        commonMistake: 'Bước quá ngắn làm gối trước chịu áp lực lớn hoặc nghiêng người sang một bên.'
      }
    },
    {
      id: 'plank',
      nameEn: 'Plank',
      nameVi: 'Đo ván',
      category: 'gym',
      equipmentType: 'no-equipment',
      equipmentList: ['Không dụng cụ'],
      difficulty: 'Dễ',
      mets: 3.8,
      targetMusclesOrBenefits: 'Cơ lõi/bụng (Core), lưng dưới, sức bền vai',
      suitableFor: ['Duy trì sức khỏe', 'Giảm mỡ', 'Cải thiện tư thế'],
      description: 'Bài tập giữ tĩnh (isometric) tăng sức bền toàn bộ vùng cơ lõi, ổn định cột sống và cải thiện tư thế sinh hoạt hằng ngày.',
      image: '../assets/images/exercises/plank.jpg',
      steps: [
        'Chống hai cẳng tay xuống sàn hoặc thảm, khuỷu tay đặt thẳng ngay dưới khớp vai.',
        'Duỗi thẳng hai chân ra sau, chống bằng mũi chân và nâng thân người khỏi sàn.',
        'Siết chặt cơ bụng, cơ mông và cơ đùi để giữ đầu, vai, hông và gót chân trên một đường thẳng.',
        'Mắt nhìn xuống khoảng giữa hai bàn tay để giữ cổ trung tính, duy trì nhịp thở đều.',
        'Giữ tư thế từ 30–60 giây mỗi hiệp, nghỉ 30 giây. Thực hiện 3–4 set.'
      ],
      hasAnimation: false,
      animationKey: null,
      motionReview: {
        summary: 'Khóa xương chậu trung tính và đẩy nhẹ bả vai lên để tránh sụp vai hoặc võng thắt lưng.',
        tempoTip: 'Giữ tĩnh 30–60 giây – Hít thở chậm và đều',
        phases: [
          'Đặt khuỷu tay thẳng dưới vai',
          'Nâng thân tạo đường thẳng đầu–gót',
          'Siết bụng – mông – đùi liên tục',
          'Điều hòa hơi thở đến hết thời gian'
        ],
        commonMistake: 'Võng lưng dưới gây đau thắt lưng hoặc đẩy mông lên quá cao làm mất lực vào bụng.'
      }
    },

    /* ================= II. YOGA – CÓ DỤNG CỤ (3 bài) ================= */
    {
      id: 'supported-bridge-pose',
      nameEn: 'Supported Bridge Pose',
      nameVi: 'Tư thế Cây cầu có gạch hỗ trợ',
      category: 'yoga',
      equipmentType: 'with-equipment',
      equipmentList: ['Gạch tập Yoga (Yoga Block)'],
      difficulty: 'Dễ',
      mets: 2.5,
      targetMusclesOrBenefits: 'Mở rộng ngực, thư giãn lưng dưới, giải tỏa căng thẳng hông',
      suitableFor: ['Linh hoạt & Dẻo dai', 'Phục hồi', 'Dân văn phòng'],
      description: 'Tư thế phục hồi nhẹ nhàng dùng gạch Yoga nâng đỡ vùng xương cùng, giúp giải phóng áp lực lưng dưới và mở nhẹ lồng ngực.',
      image: '../assets/images/exercises/supported-bridge-pose.jpg',
      steps: [
        'Nằm ngửa trên thảm, co hai đầu gối và đặt hai bàn chân phẳng trên sàn rộng bằng hông, gần về phía mông.',
        'Hít vào, nhấn gót chân nâng nhẹ hông lên khỏi thảm.',
        'Đặt viên gạch Yoga nằm ngang (mức thấp hoặc trung bình) ngay dưới phần xương cùng (trên mông, dưới thắt lưng).',
        'Hạ nhẹ trọng lượng hông lên gạch, hai tay thả lỏng xuôi theo thân với lòng bàn tay ngửa.',
        'Nhắm mắt, hít thở sâu chậm rãi từ 1–3 phút rồi nâng hông lấy gạch ra và hạ lưng chậm xuống thảm.'
      ],
      hasAnimation: false,
      animationKey: null,
      motionReview: {
        summary: 'Đặt gạch đúng xương cùng (không đặt vào thắt lưng) giúp cột sống thư giãn hoàn toàn.',
        tempoTip: 'Giữ tĩnh 60–180 giây – Hít thở bụng sâu 4–6 nhịp/phút',
        phases: [
          'Co gối đặt chân rộng bằng hông',
          'Nâng hông đặt gạch dưới xương cùng',
          'Thả lỏng vai ngực & hít thở sâu',
          'Nhấc nhẹ hông lấy gạch & hạ chậm'
        ],
        commonMistake: 'Đặt gạch quá cao vào vùng thắt lưng gây cấn đau hoặc để hai đầu gối mở tách quá rộng.'
      }
    },
    {
      id: 'seated-forward-bend-strap',
      nameEn: 'Seated Forward Bend with Strap',
      nameVi: 'Ngồi gập người với dây hỗ trợ',
      category: 'yoga',
      equipmentType: 'with-equipment',
      equipmentList: ['Dây hỗ trợ Yoga (Yoga Strap)'],
      difficulty: 'Dễ',
      mets: 2.5,
      targetMusclesOrBenefits: 'Kéo giãn gân kheo, cột sống và giảm căng cứng lưng',
      suitableFor: ['Linh hoạt & Dẻo dai', 'Người cơ cứng', 'Thư giãn sau tập'],
      description: 'Sử dụng dây hỗ trợ giúp người tập gập người từ khớp hông mà vẫn giữ được cột sống vươn dài, kéo giãn gân kheo an toàn.',
      image: '../assets/images/exercises/seated-forward-bend-strap.jpg',
      steps: [
        'Ngồi thẳng lưng trên thảm với hai chân duỗi thẳng về phía trước, bàn chân dựng thẳng hướng mũi chân lên.',
        'Vòng dây Yoga qua phần ức bàn chân của cả hai chân, hai tay nắm lấy hai đầu dây.',
        'Hít vào, vươn dài cột sống lên cao, mở ngực và hạ nhẹ hai vai xuống.',
        'Thở ra, gập người về phía trước từ khớp hông (không gù lưng trên), kéo nhẹ dây để giữ lưng thẳng.',
        'Giữ tư thế trong 5–8 nhịp thở sâu rồi hít vào nâng thân người trở lại.'
      ],
      hasAnimation: false,
      animationKey: null,
      motionReview: {
        summary: 'Ưu tiên giữ lưng thẳng vươn dài thay vì cố kéo trán chạm gối bằng cách gù lưng.',
        tempoTip: 'Giữ 30–45 giây (5–8 nhịp thở sâu) – Tiến sâu hơn mỗi nhịp thở ra',
        phases: [
          'Ngồi thẳng vòng dây qua ức bàn chân',
          'Hít vào vươn dài trục cột sống',
          'Thở ra gập từ khớp hông về trước',
          'Thư giãn vai cổ & thở đều'
        ],
        commonMistake: 'Kéo giật dây làm gù lưng tròn và căng cứng vùng cổ vai.'
      }
    },
    {
      id: 'supported-childs-pose',
      nameEn: "Supported Child's Pose",
      nameVi: 'Tư thế Em bé ôm gối/gạch',
      category: 'yoga',
      equipmentType: 'with-equipment',
      equipmentList: ['Gối ôm hoặc gạch Yoga'],
      difficulty: 'Dễ',
      mets: 2.2,
      targetMusclesOrBenefits: 'Thư giãn hệ thần kinh, phục hồi lưng dưới và vai gáy',
      suitableFor: ['Phục hồi', 'Giảm stress', 'Duy trì sức khỏe'],
      description: 'Tư thế nghỉ ngơi kinh điển trong Yoga trị liệu, nâng đỡ thân trên bằng gối ôm giúp thả lỏng toàn bộ cơ thể và làm dịu tâm trí.',
      image: '../assets/images/exercises/supported-childs-pose.jpg',
      steps: [
        'Quỳ trên thảm, hai ngón chân cái chạm nhẹ nhau, mở rộng hai đầu gối sang hai bên và đặt gối ôm dọc ở giữa.',
        'Ngồi lùi hông về phía gót chân một cách thoải mái.',
        'Thở ra, ngả thân người về phía trước đặt ngực và bụng lên gối ôm, nghiêng đầu sang một bên.',
        'Hai tay ôm nhẹ lấy gối hoặc thả lỏng dọc theo gối trên thảm.',
        'Giữ tư thế 1–3 phút, đổi bên nghiêng đầu ở nửa thời gian để cân bằng vùng cổ.'
      ],
      hasAnimation: false,
      animationKey: null,
      motionReview: {
        summary: 'Toàn bộ trọng lượng thân trên được nâng đỡ để lưng dưới, hông và vai buông lỏng hoàn toàn.',
        tempoTip: 'Giữ tĩnh 1–3 phút – Thở chậm sâu bằng mũi',
        phases: [
          'Mở gối đặt gối ôm giữa thảm',
          'Lùi hông về gót chân thoải mái',
          'Ngả ngực & bụng tựa lên gối ôm',
          'Thả lỏng hoàn toàn & thở sâu'
        ],
        commonMistake: 'Gồng vai hoặc ép hông chạm gót khi khớp gối chưa thoải mái (có thể kê thêm khăn dưới cổ chân).'
      }
    },

    /* ================= II. YOGA – KHÔNG DỤNG CỤ (4 bài) ================= */
    {
      id: 'cat-cow-pose',
      nameEn: 'Cat-Cow Pose',
      nameVi: 'Tư thế Con mèo – Con bò',
      category: 'yoga',
      equipmentType: 'no-equipment',
      equipmentList: ['Không dụng cụ (Thảm tập)'],
      difficulty: 'Dễ',
      mets: 2.8,
      targetMusclesOrBenefits: 'Làm linh hoạt cột sống, giảm đau mỏi lưng cổ, điều hòa hơi thở',
      suitableFor: ['Linh hoạt & Dẻo dai', 'Khởi động cột sống', 'Dân văn phòng'],
      description: 'Chuỗi chuyển động uyển chuyển kết hợp nhịp thở giúp bôi trơn từng đốt sống, giải tỏa căng cứng lưng và cổ vai gáy.',
      image: '../assets/images/exercises/cat-cow-pose.jpg',
      steps: [
        'Vào tư thế Cái bàn (Tabletop): chống hai tay thẳng dưới vai và hai đầu gối đặt thẳng dưới hông, lưng trung tính.',
        'Tư thế Con bò (Cow): Hít vào, hạ nhẹ bụng xuống hướng thảm, võng lưng tự nhiên, mở ngực và ngẩng đầu nhìn lên.',
        'Chuyển nhịp: Thở ra, bắt đầu đẩy lòng bàn tay xuống thảm và siết nhẹ cơ bụng.',
        'Tư thế Con mèo (Cat): Tiếp tục thở hết, cuộn tròn cột sống hướng lên trần nhà, hóp bụng và cúi đầu thả lỏng cổ.',
        'Lặp lại nhịp nhàng đồng bộ với hơi thở từ 8–12 chu kỳ.'
      ],
      hasAnimation: true,
      animationKey: 'cat-cow-pose',
      motionReview: {
        summary: 'Baki minh họa chuyển động từng đốt sống mượt mà từ tư thế Cái bàn sang Con bò (hít vào) và Con mèo (thở ra).',
        tempoTip: 'Hít vào 2 giây (Con bò) – Thở ra 2 giây (Con mèo)',
        phases: [
          'Tư thế Cái bàn chuẩn bị (lưng trung tính)',
          'Con bò (Cow) — Hít vào, hạ bụng mở ngực',
          'Chuyển nhịp & siết bụng — Thở ra đẩy tay',
          'Con mèo (Cat) — Cuộn tròn cột sống & cúi đầu'
        ],
        commonMistake: 'Chùng khuỷu tay khi chuyển nhịp hoặc ngửa cổ quá gắt thay vì mở rộng lồng ngực.'
      }
    },
    {
      id: 'cobra-pose',
      nameEn: 'Cobra Pose',
      nameVi: 'Tư thế Rắn hổ mang',
      category: 'yoga',
      equipmentType: 'no-equipment',
      equipmentList: ['Không dụng cụ (Thảm tập)'],
      difficulty: 'Dễ',
      mets: 3.0,
      targetMusclesOrBenefits: 'Mở rộng lồng ngực, tăng độ dẻo dai cột sống, kích thích cơ lưng',
      suitableFor: ['Linh hoạt & Dẻo dai', 'Cải thiện tư thế gù', 'Duy trì sức khỏe'],
      description: 'Tư thế ngả sau nhẹ nhàng giúp kéo giãn phần thân trước, tăng cường sức mạnh nhóm cơ dựng sống và mở rộng dung tích phổi.',
      image: '../assets/images/exercises/cobra-pose.jpg',
      steps: [
        'Nằm sấp trên thảm, hai chân duỗi thẳng, mu bàn chân áp sát sàn và hai tay đặt ngay dưới vai.',
        'Khép hai khuỷu tay sát về phía sườn, ấn nhẹ mu bàn chân và xương mu xuống thảm.',
        'Hít vào, dùng lực cơ lưng trên kết hợp đẩy nhẹ lòng bàn tay để nâng đầu và ngực lên khỏi sàn.',
        'Giữ vai hạ thấp xa tai, mở rộng lồng ngực và giữ khuỷu tay hơi chùng tự nhiên.',
        'Giữ tư thế trong 3–5 nhịp thở sâu rồi thở ra từ từ hạ ngực xuống thảm. Lặp lại 3–5 lần.'
      ],
      hasAnimation: false,
      animationKey: null,
      motionReview: {
        summary: 'Dùng sức mạnh cơ lưng nâng ngực thay vì dùng lực tay đẩy gắt gây chèn ép thắt lưng.',
        tempoTip: 'Nâng lên khi hít vào – Giữ 15–20 giây – Hạ chậm khi thở ra',
        phases: [
          'Nằm sấp, tay dưới vai, khép khuỷu',
          'Ấn mu bàn chân, siết nhẹ đùi & mông',
          'Hít vào nâng ngực mở rộng vai',
          'Giữ thở đều rồi hạ chậm xuống thảm'
        ],
        commonMistake: 'Rụt vai sát tai hoặc duỗi thẳng cứng khuỷu tay đẩy thắt lưng bị gập góc.'
      }
    },
    {
      id: 'downward-facing-dog',
      nameEn: 'Downward-Facing Dog',
      nameVi: 'Tư thế Chó úp mặt',
      category: 'yoga',
      equipmentType: 'no-equipment',
      equipmentList: ['Không dụng cụ (Thảm tập)'],
      difficulty: 'Trung bình',
      mets: 3.5,
      targetMusclesOrBenefits: 'Kéo giãn toàn bộ chuỗi cơ sau (bắp chân, gân kheo, lưng), tăng tuần hoàn máu',
      suitableFor: ['Linh hoạt & Dẻo dai', 'Toàn thân', 'Tăng tuần hoàn'],
      description: 'Tư thế đảo ngược chữ V ngược kinh điển giúp kéo giãn toàn bộ mặt sau cơ thể đồng thời tăng sức bền cho vai và cánh tay.',
      image: '../assets/images/exercises/downward-facing-dog.jpg',
      steps: [
        'Bắt đầu từ tư thế Cái bàn, xòe rộng 10 ngón tay bám chắc thảm, ký mũi chân xuống sàn.',
        'Thở ra, đẩy mạnh lòng bàn tay và nâng hông lên cao về phía sau tạo hình chữ V ngược.',
        'Kéo dài cột sống, giữ tai thẳng hàng giữa hai cánh tay và thả lỏng cổ nhìn về phía đầu gối.',
        'Nếu gân kheo còn căng, hơi chùng nhẹ đầu gối để ưu tiên giữ lưng thẳng trước khi hạ gót chân hướng sàn.',
        'Giữ tư thế 5–8 nhịp thở sâu rồi hạ gối trở về tư thế nghỉ.'
      ],
      hasAnimation: false,
      animationKey: null,
      motionReview: {
        summary: 'Ưu tiên cột sống thẳng dài từ cổ tay đến đỉnh hông; gót chân không bắt buộc phải chạm sàn.',
        tempoTip: 'Giữ 30–45 giây – Hít thở đều mở rộng lồng ngực',
        phases: [
          'Xòe tay bám thảm & ký mũi chân',
          'Đẩy hông lên cao tạo chữ V ngược',
          'Vươn dài lưng, thả lỏng cổ vai',
          'Nhấn nhẹ gót chân giãn chuỗi cơ sau'
        ],
        commonMistake: 'Gù lưng vì cố ép gót chân xuống sàn khi gân kheo chưa đủ độ dẻo.'
      }
    },
    {
      id: 'tree-pose',
      nameEn: 'Tree Pose',
      nameVi: 'Tư thế Cái cây',
      category: 'yoga',
      equipmentType: 'no-equipment',
      equipmentList: ['Không dụng cụ'],
      difficulty: 'Dễ',
      mets: 2.8,
      targetMusclesOrBenefits: 'Cải thiện thăng bằng, tăng sự tập trung, làm khỏe cổ chân và cơ đùi',
      suitableFor: ['Thăng bằng & Tập trung', 'Mọi lứa tuổi', 'Duy trì sức khỏe'],
      description: 'Tư thế đứng thăng bằng trên một chân giúp rèn luyện sự tập trung tinh thần, ổn định khớp cổ chân và tăng sức mạnh cơ trụ.',
      image: '../assets/images/exercises/tree-pose.jpg',
      steps: [
        'Đứng thẳng ở tư thế Trái núi, dồn đều trọng lượng lên bàn chân trái và giữ chân trụ vững chắc.',
        'Co chân phải, đặt lòng bàn chân phải áp vào mặt trong đùi trái hoặc bắp chân (tránh đặt trực tiếp lên khớp gối).',
        'Hướng đầu gối phải mở sang ngang, giữ hông cân bằng hướng thẳng về trước.',
        'Chắp hai tay trước ngực (tư thế cầu nguyện) hoặc vươn hai tay lên cao qua đầu, mắt nhìn cố định một điểm.',
        'Giữ 20–30 giây với nhịp thở đều, sau đó hạ chân và đổi bên.'
      ],
      hasAnimation: false,
      animationKey: null,
      motionReview: {
        summary: 'Kích hoạt cơ đùi chân trụ và giữ ánh nhìn vào một điểm cố định (Drishti) để ổn định thăng bằng.',
        tempoTip: 'Giữ mỗi bên 20–30 giây – Thở đều không nín thở',
        phases: [
          'Bám vững bàn chân trụ xuống sàn',
          'Đặt bàn chân còn lại vào đùi/bắp chân',
          'Chắp tay trước ngực hoặc vươn cao',
          'Giữ điểm nhìn cố định & đổi bên'
        ],
        commonMistake: 'Đặt bàn chân ép ngang lên khớp gối chân trụ hoặc lệch hông sang một bên.'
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

  /* ---------- INIT – Seed & Sync 16-exercise catalog ---------- */
  function init() {
    const currentVer = localStorage.getItem('fg_workouts_version');
    if (currentVer !== DATA_VERSION || !localStorage.getItem('fg_workouts')) {
      _set('fg_workouts', WORKOUTS);
      localStorage.setItem('fg_workouts_version', DATA_VERSION);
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
    DATA_VERSION,
    FALLBACK_IMAGE,
    PAL_MAP,
    BMI_CATEGORIES,
    MUSCLE_GROUPS,
    WORKOUT_GOALS,
    AGE_GROUPS,
    WORKOUTS,
    get: _get,
    set: _set,
    init
  };
})();

// Khởi tạo dữ liệu khi load
FlexData.init();
