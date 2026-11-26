/* =============================================
   FlexGrown – Authentication Module (FR01)
   localStorage-based, no backend needed
   ============================================= */

const FlexAuth = (() => {
  'use strict';

  const SESSION_KEY = 'fg_session';
  const USERS_KEY   = 'fg_users';

  /* ---------- Helpers ---------- */
  function _users()       { return FlexData.get(USERS_KEY, []); }
  function _saveUsers(u)  { FlexData.set(USERS_KEY, u); }
  function _genId()       { return 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---------- Validation ---------- */
  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
  function validatePassword(pw) {
    // Tối thiểu 6 ký tự, có chữ và số
    return pw.length >= 6 && /[a-zA-Z]/.test(pw) && /\d/.test(pw);
  }

  /* ---------- Register (FR01 – Đăng ký) ---------- */
  function register({ name, email, password, confirmPassword }) {
    const errors = [];
    if (!name || name.trim().length < 2) errors.push('Họ tên phải có ít nhất 2 ký tự.');
    if (!validateEmail(email))           errors.push('Email không hợp lệ.');
    if (!validatePassword(password))     errors.push('Mật khẩu tối thiểu 6 ký tự, gồm chữ và số.');
    if (password !== confirmPassword)    errors.push('Xác nhận mật khẩu không khớp.');

    if (errors.length) return { ok: false, errors };

    const users = _users();
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, errors: ['Email này đã được đăng ký.'] };
    }

    const newUser = {
      id: _genId(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,          // demo – thực tế phải hash
      role: 'user',
      createdAt: new Date().toISOString().slice(0, 10)
    };
    users.push(newUser);
    _saveUsers(users);

    // Auto-login
    _setSession(newUser);
    return { ok: true, user: _safeUser(newUser), isNewUser: true };
  }

  /* ---------- Login (FR01 – Đăng nhập) ---------- */
  function login({ email, password }) {
    if (!email || !password) {
      return { ok: false, errors: ['Vui lòng nhập email và mật khẩu.'] };
    }
    const users = _users();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return { ok: false, errors: ['Email không tồn tại trong hệ thống.'] };
    if (user.password !== password) return { ok: false, errors: ['Mật khẩu không chính xác.'] };

    _setSession(user);

    // Kiểm tra đã có sinh trắc học chưa
    const bio = FlexData.get('fg_bio_' + user.id, null);
    return { ok: true, user: _safeUser(user), isNewUser: !bio };
  }

  /* ---------- Session ---------- */
  function _setSession(user) {
    FlexData.set(SESSION_KEY, {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      loginAt: new Date().toISOString()
    });
  }

  function currentUser() {
    return FlexData.get(SESSION_KEY, null);
  }

  function isLoggedIn() {
    return !!currentUser();
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  function requireAuth(redirectUrl) {
    if (!isLoggedIn()) {
      window.location.href = redirectUrl || 'login.html';
      return false;
    }
    return true;
  }

  /* ---------- Safe user (hide password) ---------- */
  function _safeUser(u) {
    const { password, ...safe } = u;
    return safe;
  }

  /* ---------- PUBLIC API ---------- */
  return {
    register,
    login,
    logout,
    currentUser,
    isLoggedIn,
    requireAuth,
    validateEmail,
    validatePassword
  };
})();
