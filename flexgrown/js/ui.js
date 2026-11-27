/* =============================================
   FlexGrown – UI Utilities
   Toast, modal, navbar, helpers
   ============================================= */

const FlexUI = (() => {
  'use strict';

  /* ---------- Toast Notifications ---------- */
  function _ensureContainer() {
    let c = document.getElementById('toast-container');
    if (!c) {
      c = document.createElement('div');
      c.id = 'toast-container';
      c.className = 'toast-container';
      document.body.appendChild(c);
    }
    return c;
  }

  function toast(message, type = 'success', duration = 3500) {
    const container = _ensureContainer();
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-10px)';
      el.style.transition = 'opacity .3s, transform .3s';
      setTimeout(() => el.remove(), 350);
    }, duration);
  }

  /* ---------- Navbar Scroll Effect ---------- */
  function initNavbar() {
    const nav = document.getElementById('navbar');
    if (!nav) return;
    const syncNavbarState = () => {
      if (window.scrollY > 60) {
        nav.classList.remove('navbar-transparent');
        nav.classList.add('navbar-solid');
        nav.querySelectorAll('.nav-link').forEach(a => {
          a.classList.remove('text-white');
          a.classList.add('text-gray-700');
        });
        const logo = nav.querySelector('.nav-logo');
        if (logo) { logo.classList.remove('text-white'); logo.classList.add('text-emerald-600'); }
      } else {
        nav.classList.remove('navbar-solid');
        nav.classList.add('navbar-transparent');
        nav.querySelectorAll('.nav-link').forEach(a => {
          a.classList.remove('text-gray-700');
          a.classList.add('text-white');
        });
        const logo = nav.querySelector('.nav-logo');
        if (logo) { logo.classList.remove('text-emerald-600'); logo.classList.add('text-white'); }
      }
    };
    syncNavbarState();
    window.addEventListener('scroll', syncNavbarState, { passive: true });
  }

  /* ---------- Mobile Menu Toggle ---------- */
  function initMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    if (!btn || !menu) return;
    btn.addEventListener('click', () => {
      menu.classList.toggle('hidden');
    });
    // Đóng khi click link
    menu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => menu.classList.add('hidden'));
    });
  }

  /* ---------- Auth-aware Navbar Items ---------- */
  function updateNavAuth() {
    const authArea = document.getElementById('nav-auth');
    if (!authArea) return;
    const user = FlexAuth.currentUser();
    if (user) {
      authArea.innerHTML = `
        <div class="flex items-center gap-3">
          <span class="text-sm font-medium hidden sm:inline">${user.name}</span>
          <div class="relative group">
            <button class="w-9 h-9 rounded-full bg-emerald-500 text-white font-bold flex items-center justify-center text-sm">
              ${user.name.charAt(0).toUpperCase()}
            </button>
            <div class="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-xl border py-2 hidden group-hover:block z-50">
              <a href="profile.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600">
                <i class="fas fa-user mr-2"></i>Hồ sơ sinh trắc học
              </a>
              <a href="workouts.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600">
                <i class="fas fa-dumbbell mr-2"></i>Bài tập
              </a>
              <hr class="my-1 border-gray-100">
              <button onclick="FlexAuth.logout(); window.location.href='index.html';"
                class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                <i class="fas fa-sign-out-alt mr-2"></i>Đăng xuất
              </button>
            </div>
          </div>
        </div>`;
    } else {
      authArea.innerHTML = `
        <a href="login.html" class="btn-outline text-sm">Đăng nhập</a>
        <a href="register.html" class="btn-primary text-sm ml-2">Đăng ký</a>`;
    }
  }

  /* ---------- Format Number ---------- */
  function formatNumber(n) {
    return new Intl.NumberFormat('vi-VN').format(n);
  }

  /* ---------- Scroll Reveal ---------- */
  function initScrollReveal() {
    const els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-fade-in-up');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    els.forEach(el => {
      el.style.opacity = '0';
      observer.observe(el);
    });
  }

  /* ---------- Safe DOM & Image Helpers ---------- */
  function createEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function createSafeImage(src, alt, className, fallbackSrc) {
    const img = document.createElement('img');
    img.src = src || fallbackSrc;
    img.alt = alt || '';
    if (className) img.className = className;
    img.loading = 'lazy';
    img.addEventListener('error', () => {
      if (fallbackSrc && img.src !== fallbackSrc && !img.dataset.fallbackApplied) {
        img.dataset.fallbackApplied = '1';
        img.src = fallbackSrc;
      }
    });
    return img;
  }

  /* ---------- PUBLIC API ---------- */
  return {
    toast,
    initNavbar,
    initMobileMenu,
    updateNavAuth,
    formatNumber,
    initScrollReveal,
    createEl,
    createSafeImage
  };
})();
