<!DOCTYPE html>
<html lang="vi" class="h-full bg-slate-50">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'CCQ Admin Console')</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
                    },
                },
            },
        };
    </script>
    <style>
        [x-cloak] { display: none !important; }
        body { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; }
        .tabular-nums { font-variant-numeric: tabular-nums; }
        @keyframes toastIn {
            from { opacity: 0; transform: translateY(-8px) scale(0.97); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes drawerIn {
            from { transform: translateX(100%); }
            to { transform: translateX(0); }
        }
        @keyframes modalIn {
            from { opacity: 0; transform: scale(0.96); }
            to { opacity: 1; transform: scale(1); }
        }
        .animate-toast { animation: toastIn .2s ease-out forwards; }
        .animate-drawer { animation: drawerIn .22s cubic-bezier(.16,1,.3,1) forwards; }
        .animate-modal { animation: modalIn .18s ease-out forwards; }
        /* Custom subtle scrollbar */
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 9999px; }
        ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
    </style>
    @stack('styles')
</head>
<body class="h-full text-slate-800 antialiased selection:bg-indigo-100 selection:text-indigo-900">
@php
    $currentPath = request()->path();
    $currentTab = request()->query('tab', 'products');
    $isDashboard = $currentPath === 'admin';
    $isShop = $currentPath === 'admin/shop';
    $isOrders = str_starts_with($currentPath, 'admin/orders');
    $authUser = auth()->user();
    $initials = collect(explode(' ', trim($authUser?->name ?? 'AD')))->filter()->map(fn ($w) => mb_strtoupper(mb_substr($w, 0, 1)))->take(2)->implode('');
@endphp

<div class="min-h-full flex">
    {{-- Mobile Sidebar Backdrop --}}
    <div id="sidebar-backdrop" class="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs hidden lg:hidden" onclick="closeSidebar()"></div>

    {{-- Left Sidebar --}}
    <aside id="admin-sidebar" class="fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 transform -translate-x-full lg:translate-x-0 transition-transform duration-200 ease-out">
        {{-- Brand --}}
        <div class="h-16 px-5 flex items-center justify-between border-b border-slate-800/80 shrink-0">
            <a href="/admin" class="flex items-center gap-3 group">
                <div class="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-indigo-500/25">
                    CCQ
                </div>
                <div>
                    <div class="text-sm font-bold text-white tracking-tight leading-none">CCQ Admin</div>
                    <div class="text-[11px] text-slate-400 mt-1">Electronics Console</div>
                </div>
            </a>
            <button type="button" onclick="closeSidebar()" class="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
        </div>

        {{-- Navigation --}}
        <nav class="flex-1 overflow-y-auto px-3 py-5 space-y-6 text-sm">
            <div>
                <div class="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Tổng quan</div>
                <a href="/admin" class="nav-item flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors {{ $isDashboard ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30' : 'hover:bg-slate-800/70 hover:text-white' }}">
                    <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
                    <span>Dashboard</span>
                </a>
            </div>

            <div>
                <div class="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Catalog & Kho</div>
                <div class="space-y-1">
                    <a href="/admin/shop?tab=products" data-nav-tab="products" class="nav-item flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors {{ $isShop && $currentTab === 'products' ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30' : 'hover:bg-slate-800/70 hover:text-white' }}">
                        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
                        <span>Sản phẩm & Biến thể</span>
                    </a>
                    <a href="/admin/shop?tab=brands" data-nav-tab="brands" class="nav-item flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors {{ $isShop && $currentTab === 'brands' ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30' : 'hover:bg-slate-800/70 hover:text-white' }}">
                        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/></svg>
                        <span>Thương hiệu</span>
                    </a>
                    <a href="/admin/shop?tab=categories" data-nav-tab="categories" class="nav-item flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors {{ $isShop && $currentTab === 'categories' ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30' : 'hover:bg-slate-800/70 hover:text-white' }}">
                        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>
                        <span>Danh mục</span>
                    </a>
                    <a href="/admin/shop?tab=trash" data-nav-tab="trash" class="nav-item flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition-colors {{ $isShop && $currentTab === 'trash' ? 'bg-rose-600 text-white shadow-sm shadow-rose-600/30' : 'hover:bg-slate-800/70 hover:text-white' }}">
                        <span class="flex items-center gap-3">
                            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                            <span>Thùng rác</span>
                        </span>
                        <span id="sidebar-trash-badge" class="hidden px-2 py-0.5 text-[11px] font-semibold rounded-full bg-rose-500/20 text-rose-300 tabular-nums">0</span>
                    </a>
                </div>
            </div>

            <div>
                <div class="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Bán hàng & Hệ thống</div>
                <div class="space-y-1">
                    <a href="/admin/orders" class="nav-item flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition-colors {{ $isOrders ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30' : 'hover:bg-slate-800/70 hover:text-white' }}">
                        <span class="flex items-center gap-3">
                            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/></svg>
                            <span>Đơn hàng</span>
                        </span>
                        <span id="sidebar-pending-badge" class="hidden px-2 py-0.5 text-[11px] font-semibold rounded-full bg-amber-500/20 text-amber-300 tabular-nums">0</span>
                    </a>
                    <a href="/admin/shop?tab=coupons" data-nav-tab="coupons" class="nav-item flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors {{ $isShop && $currentTab === 'coupons' ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30' : 'hover:bg-slate-800/70 hover:text-white' }}">
                        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"/></svg>
                        <span>Mã giảm giá</span>
                    </a>
                    <a href="/admin/shop?tab=users" data-nav-tab="users" class="nav-item flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors {{ $isShop && $currentTab === 'users' ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30' : 'hover:bg-slate-800/70 hover:text-white' }}">
                        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
                        <span>Tài khoản</span>
                    </a>
                </div>
            </div>
        </nav>

        {{-- Admin Footer --}}
        <div class="p-3 border-t border-slate-800/80 shrink-0">
            <div class="flex items-center gap-3 px-2.5 py-2 rounded-xl bg-slate-800/50">
                <div class="h-9 w-9 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 flex items-center justify-center text-xs font-bold shrink-0">
                    {{ $initials ?: 'AD' }}
                </div>
                <div class="min-w-0 flex-1">
                    <div class="text-xs font-semibold text-white truncate">{{ $authUser?->name ?? 'Admin' }}</div>
                    <div class="text-[11px] text-slate-400 truncate">{{ $authUser?->email ?? '' }}</div>
                </div>
                <button id="nav-logout" type="button" title="Đăng xuất" class="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                </button>
            </div>
        </div>
    </aside>

    {{-- Main Wrapper --}}
    <div class="flex-1 lg:pl-64 flex flex-col min-w-0">
        {{-- Sticky Topbar --}}
        <header class="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <div class="flex items-center gap-3 min-w-0">
                <button type="button" onclick="openSidebar()" class="lg:hidden p-2 -ml-2 rounded-xl text-slate-600 hover:bg-slate-100">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/></svg>
                </button>
                <div class="min-w-0">
                    @yield('header-left')
                </div>
            </div>
            <div class="flex items-center gap-2 sm:gap-3 shrink-0">
                @yield('header-actions')
            </div>
        </header>

        {{-- Page Body --}}
        <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
            @yield('content')
        </main>
    </div>
</div>

{{-- Toast Stack --}}
<div id="toast-container" class="fixed top-4 right-4 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"></div>

{{-- Reusable Modal Root --}}
<div id="modal-root" class="fixed inset-0 z-[80] hidden" aria-modal="true" role="dialog">
    <div class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity" data-modal-backdrop></div>
    <div class="fixed inset-0 overflow-y-auto p-4 flex items-center justify-center">
        <div id="modal-box" class="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-modal"></div>
    </div>
</div>

{{-- Reusable Slide-Over Drawer Root --}}
<div id="drawer-root" class="fixed inset-0 z-[75] hidden" aria-modal="true" role="dialog">
    <div class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity" data-drawer-backdrop></div>
    <div class="fixed inset-y-0 right-0 flex max-w-full pl-8">
        <div id="drawer-box" class="w-screen max-w-2xl bg-white shadow-2xl border-l border-slate-200 flex flex-col h-full animate-drawer"></div>
    </div>
</div>

<script>
const API = '/api/v1';
window.AUTH_USER_ID = @json(auth()->id());
const csrf = document.querySelector('meta[name="csrf-token"]').content;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

function openSidebar() {
  $('#admin-sidebar').classList.remove('-translate-x-full');
  $('#sidebar-backdrop').classList.remove('hidden');
}
function closeSidebar() {
  $('#admin-sidebar').classList.add('-translate-x-full');
  $('#sidebar-backdrop').classList.add('hidden');
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
}
function fmt(v) {
  return new Intl.NumberFormat('vi-VN').format(Math.round(Number(v || 0))) + ' ₫';
}
function fmtNum(v) {
  return new Intl.NumberFormat('vi-VN').format(Number(v || 0));
}
function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('vi-VN', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' });
}
function fmtShortDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('vi-VN', { day:'2-digit', month:'2-digit', year:'numeric' });
}
function errMsg(err) {
  if (err?.data?.errors) return Object.values(err.data.errors).flat().join(' ');
  return err?.data?.message || err?.message || 'Có lỗi xảy ra';
}

const ORDER_STATUS_META = {
  pending:   { label: 'Chờ xác nhận', cls: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20', dot: 'bg-amber-500' },
  confirmed: { label: 'Đã xác nhận',  cls: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20', dot: 'bg-blue-500' },
  shipping:  { label: 'Đang giao',    cls: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20', dot: 'bg-indigo-500' },
  delivered: { label: 'Đã giao',      cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20', dot: 'bg-emerald-500' },
  cancelled: { label: 'Đã hủy',       cls: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20', dot: 'bg-rose-500' },
};
function orderStatusBadge(status) {
  const m = ORDER_STATUS_META[status] || { label: status || '—', cls: 'bg-slate-100 text-slate-700', dot: 'bg-slate-400' };
  return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${m.cls}"><span class="w-1.5 h-1.5 rounded-full ${m.dot}"></span>${esc(m.label)}</span>`;
}

function showToast(msg, type = 'success') {
  const container = $('#toast-container');
  const styles = {
    success: { wrap: 'bg-white border-emerald-200 text-slate-800', iconBg: 'bg-emerald-100 text-emerald-600', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>' },
    error:   { wrap: 'bg-white border-rose-200 text-slate-800', iconBg: 'bg-rose-100 text-rose-600', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>' },
    warning: { wrap: 'bg-white border-amber-200 text-slate-800', iconBg: 'bg-amber-100 text-amber-600', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>' },
    info:    { wrap: 'bg-white border-indigo-200 text-slate-800', iconBg: 'bg-indigo-100 text-indigo-600', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>' },
  };
  const s = styles[type] || styles.info;
  const el = document.createElement('div');
  el.className = `pointer-events-auto animate-toast flex items-start gap-3 p-3.5 rounded-xl border shadow-lg ${s.wrap}`;
  el.innerHTML = `
    <div class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${s.iconBg}">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">${s.icon}</svg>
    </div>
    <div class="text-sm font-medium flex-1 pt-0.5 leading-snug">${esc(msg)}</div>
    <button type="button" class="text-slate-400 hover:text-slate-600 p-0.5 rounded" aria-label="Đóng">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
    </button>
  `;
  const remove = () => { el.style.opacity = '0'; el.style.transform = 'translateY(-6px)'; el.style.transition = 'all .15s'; setTimeout(() => el.remove(), 150); };
  el.querySelector('button').onclick = remove;
  container.appendChild(el);
  setTimeout(remove, 4200);
}
function showAlert(msg, type = 'success') { showToast(msg, type); }

async function api(path, opts = {}) {
  const multipart = opts.body instanceof FormData;
  const headers = {
    'Accept': 'application/json',
    'X-CSRF-TOKEN': csrf,
    'X-Requested-With': 'XMLHttpRequest',
    ...(multipart ? {} : { 'Content-Type': 'application/json' }),
    ...(opts.headers || {}),
  };
  const res = await fetch(API + path, { credentials: 'same-origin', headers, ...opts });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) {}
  if (!res.ok) {
    if (res.status === 401) location.href = '/login';
    const err = new Error(data?.message || res.statusText);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

/* Modal & Drawer System */
function openModal(html, maxWidth = 'max-w-lg') {
  const root = $('#modal-root');
  const box = $('#modal-box');
  box.className = `relative w-full ${maxWidth} bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-modal`;
  box.innerHTML = html;
  root.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
}
function closeModal() {
  $('#modal-root').classList.add('hidden');
  $('#modal-box').innerHTML = '';
  if ($('#drawer-root').classList.contains('hidden')) {
    document.body.classList.remove('overflow-hidden');
  }
}
$('#modal-root [data-modal-backdrop]')?.addEventListener('click', closeModal);

function openDrawer(html, maxWidth = 'max-w-2xl') {
  const root = $('#drawer-root');
  const box = $('#drawer-box');
  box.className = `w-screen ${maxWidth} bg-white shadow-2xl border-l border-slate-200 flex flex-col h-full animate-drawer`;
  box.innerHTML = html;
  root.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
}
function closeDrawer() {
  $('#drawer-root').classList.add('hidden');
  $('#drawer-box').innerHTML = '';
  if ($('#modal-root').classList.contains('hidden')) {
    document.body.classList.remove('overflow-hidden');
  }
}
$('#drawer-root [data-drawer-backdrop]')?.addEventListener('click', closeDrawer);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!$('#modal-root').classList.contains('hidden')) closeModal();
    else if (!$('#drawer-root').classList.contains('hidden')) closeDrawer();
  }
});

function confirmDialog({ title = 'Xác nhận thao tác', message = '', confirmText = 'Xác nhận', cancelText = 'Hủy', danger = false } = {}) {
  return new Promise((resolve) => {
    const icon = danger
      ? `<div class="w-11 h-11 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0"><svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg></div>`
      : `<div class="w-11 h-11 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0"><svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg></div>`;
    openModal(`
      <div class="p-6">
        <div class="flex items-start gap-4">
          ${icon}
          <div class="flex-1">
            <h3 class="text-base font-semibold text-slate-900">${esc(title)}</h3>
            <p class="mt-1.5 text-sm text-slate-600 leading-relaxed">${esc(message)}</p>
          </div>
        </div>
        <div class="mt-6 flex items-center justify-end gap-2.5">
          <button type="button" id="dlg-cancel" class="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50">${esc(cancelText)}</button>
          <button type="button" id="dlg-ok" class="px-4 py-2 rounded-xl text-sm font-semibold text-white ${danger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-600 hover:bg-indigo-700'}">${esc(confirmText)}</button>
        </div>
      </div>
    `, 'max-w-md');
    $('#dlg-cancel').onclick = () => { closeModal(); resolve(false); };
    $('#dlg-ok').onclick = () => { closeModal(); resolve(true); };
  });
}

async function refreshSidebarBadges() {
  try {
    const [pTrash, bTrash, cTrash, pending] = await Promise.all([
      api('/admin/products/trash?per_page=1'),
      api('/admin/brands/trash?per_page=1'),
      api('/admin/categories/trash?per_page=1'),
      api('/admin/orders?status=pending&per_page=1'),
    ]);
    const trashTotal = (pTrash.meta?.total || 0) + (bTrash.meta?.total || 0) + (cTrash.meta?.total || 0);
    const pendingTotal = pending.meta?.total || 0;
    const trashBadge = $('#sidebar-trash-badge');
    const pendingBadge = $('#sidebar-pending-badge');
    if (trashBadge) {
      trashBadge.textContent = trashTotal;
      trashBadge.classList.toggle('hidden', trashTotal === 0);
    }
    if (pendingBadge) {
      pendingBadge.textContent = pendingTotal;
      pendingBadge.classList.toggle('hidden', pendingTotal === 0);
    }
    window.dispatchEvent(new CustomEvent('admin:badges-updated', {
      detail: {
        productsTrash: pTrash.meta?.total || 0,
        brandsTrash: bTrash.meta?.total || 0,
        categoriesTrash: cTrash.meta?.total || 0,
        trashTotal,
        pendingTotal,
      },
    }));
  } catch (e) {}
}

$('#nav-logout')?.addEventListener('click', async () => {
  try { await api('/auth/logout', { method: 'POST' }); location.href = '/login'; }
  catch (e) { showToast(e.message, 'error'); }
});

refreshSidebarBadges();
</script>
@stack('scripts')
</body>
</html>
