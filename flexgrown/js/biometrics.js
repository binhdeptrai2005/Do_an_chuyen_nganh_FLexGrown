/* =============================================
   FlexGrown – Biometrics Module (FR02, FR03)
   Tính toán BMI, BMR, TDEE, Nhu cầu nước
   ============================================= */

const FlexBio = (() => {
  'use strict';

  /* ---------- Save / Load ---------- */
  function _bioKey(userId) { return 'fg_bio_' + userId; }

  function getBio(userId) {
    return FlexData.get(_bioKey(userId), null);
  }

  function saveBio(userId, data) {
    const bio = {
      ...data,
      updatedAt: new Date().toISOString()
    };
    // Tính toán chỉ số
    const result = calculate(bio);
    bio.bmi      = result.bmi;
    bio.bmiLabel = result.bmiLabel;
    bio.bmiCategory = result.bmiCategory;
    bio.bmr      = result.bmr;
    bio.tdee     = result.tdee;
    bio.water    = result.water;

    FlexData.set(_bioKey(userId), bio);

    // Ghi nhận lịch sử cân nặng
    _addWeightHistory(userId, bio.weight);

    return bio;
  }

  /* ---------- Lịch sử cân nặng ---------- */
  function _addWeightHistory(userId, weight) {
    const key = 'fg_weight_history_' + userId;
    const history = FlexData.get(key, []);
    history.push({
      date: new Date().toISOString().slice(0, 10),
      weight: parseFloat(weight)
    });
    // Giữ tối đa 365 entries
    if (history.length > 365) history.shift();
    FlexData.set(key, history);
  }

  /* ---------- TÍNH TOÁN CHỈ SỐ (FR03) ---------- */
  function calculate(bio) {
    const weight = parseFloat(bio.weight);  // kg
    const height = parseFloat(bio.height);  // cm
    const age    = parseInt(bio.age);
    const gender = bio.gender;              // 'male' | 'female'
    const pal    = bio.activityLevel;       // key trong PAL_MAP

    // --- BMI ---
    const heightM = height / 100;
    const bmi = weight / (heightM * heightM);
    const bmiCat = FlexData.BMI_CATEGORIES.find(c => bmi < c.max) || FlexData.BMI_CATEGORIES[FlexData.BMI_CATEGORIES.length - 1];

    // --- BMR (Mifflin-St Jeor) ---
    let bmr;
    if (gender === 'male') {
      bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
    } else {
      bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
    }

    // --- TDEE ---
    const palFactor = FlexData.PAL_MAP[pal] ? FlexData.PAL_MAP[pal].factor : 1.2;
    const tdee = bmr * palFactor;

    // --- Nhu cầu nước (ml) ---
    // Cơ bản: 30-35 ml/kg, điều chỉnh theo mức vận động
    let waterBase = weight * 33; // ml
    if (['active', 'very_active'].includes(pal)) {
      waterBase = weight * 40;
    } else if (pal === 'moderate') {
      waterBase = weight * 35;
    }
    // Mặc định 2000ml nếu chưa có cân nặng (BR01)
    const water = weight > 0 ? Math.round(waterBase) : 2000;

    return {
      bmi: Math.round(bmi * 10) / 10,
      bmiLabel: bmiCat.label,
      bmiCategory: bmiCat,
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      water
    };
  }

  /* ---------- Tính thử nhanh (What-if) – FR03 mở rộng ---------- */
  function whatIf({ gender, age, height, weight, activityLevel }) {
    return calculate({ gender, age, height, weight, activityLevel });
  }

  /* ---------- Validate (FR02) ---------- */
  function validate(data) {
    const errors = [];
    if (!['male', 'female'].includes(data.gender)) errors.push('Vui lòng chọn giới tính.');
    const age = parseInt(data.age);
    if (isNaN(age) || age < 10 || age > 120) errors.push('Tuổi phải từ 10 đến 120.');
    const h = parseFloat(data.height);
    if (isNaN(h) || h <= 0 || h > 250) errors.push('Chiều cao phải từ 1–250 cm.');
    const w = parseFloat(data.weight);
    if (isNaN(w) || w <= 0 || w > 350) errors.push('Cân nặng phải từ 0.1–350 kg.');
    if (!FlexData.PAL_MAP[data.activityLevel]) errors.push('Vui lòng chọn mức độ vận động.');
    return errors;
  }

  /* ---------- PUBLIC API ---------- */
  return {
    getBio,
    saveBio,
    calculate,
    whatIf,
    validate
  };
})();
