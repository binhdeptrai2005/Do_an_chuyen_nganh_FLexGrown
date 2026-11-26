/* =============================================
   FlexGrown – Workout Module (FR12, FR13, FR14)
   Danh sách bài tập, lọc, ghi log, tính calo METs
   ============================================= */

const FlexWorkout = (() => {
  'use strict';

  const WORKOUTS_KEY = 'fg_workouts';
  const LOGS_KEY     = 'fg_workout_logs';

  /* ---------- Lấy danh sách bài tập ---------- */
  function getAll() {
    return FlexData.get(WORKOUTS_KEY, FlexData.WORKOUTS);
  }

  function getById(id) {
    return getAll().find(w => w.id === id) || null;
  }

  /* ---------- Lọc bài tập (FR12) ---------- */
  function filter({ keyword, muscleGroup, goal, ageGroup, difficulty }) {
    let list = getAll();

    if (keyword && keyword.trim()) {
      const kw = keyword.toLowerCase().trim();
      list = list.filter(w =>
        w.name.toLowerCase().includes(kw) ||
        w.description.toLowerCase().includes(kw) ||
        w.muscleGroup.toLowerCase().includes(kw)
      );
    }
    if (muscleGroup && muscleGroup !== 'all') {
      list = list.filter(w => w.muscleGroup === muscleGroup);
    }
    if (goal && goal !== 'all') {
      list = list.filter(w => w.goals.includes(goal));
    }
    if (ageGroup && ageGroup !== 'all') {
      list = list.filter(w => w.ageGroups.includes(ageGroup));
    }
    if (difficulty && difficulty !== 'all') {
      list = list.filter(w => w.difficulty === difficulty);
    }
    return list;
  }

  /* ---------- Tính Calo tiêu hao theo METs (FR14 / BR07) ---------- */
  // Calo = METs × Cân nặng (kg) × Thời gian (giờ)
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
      sets: parseInt(sets) || 0,
      reps: parseInt(reps) || 0,
      weightKg: parseFloat(weightKg) || 0,
      durationMin: parseFloat(durationMin) || 0,
      mets: parseFloat(mets) || 0,
      caloriesBurned: parseInt(caloriesBurned) || 0,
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
    if (!data.sets || parseInt(data.sets) <= 0) {
      errors.push('Số set phải > 0.');
    }
    if (!data.reps || parseInt(data.reps) <= 0) {
      errors.push('Số rep phải > 0.');
    }
    return errors;
  }

  /* ---------- PUBLIC API ---------- */
  return {
    getAll,
    getById,
    filter,
    calcCaloriesBurned,
    logWorkout,
    getLogs,
    todayCaloriesBurned,
    validateLog
  };
})();
