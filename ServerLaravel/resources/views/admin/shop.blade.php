@extends('layouts.admin')
@section('title', 'Quản lý Catalog — CCQ Admin')

@section('header-left')
    <div class="flex items-center gap-3">
        <h1 class="text-lg font-bold text-slate-900 tracking-tight">Quản lý Catalog</h1>
        <span id="header-sub" class="hidden md:inline-block text-xs text-slate-500 border-l border-slate-200 pl-3">Sản phẩm, biến thể SKU, thương hiệu, danh mục & thùng rác</span>
    </div>
@endsection

@section('header-actions')
    <button type="button" id="header-trash-btn" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors">
        <svg class="w-4 h-4 text-rose-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
        <span>Thùng rác</span>
        <span id="header-trash-count" class="hidden px-1.5 py-0.5 text-[11px] rounded-full bg-rose-100 text-rose-700 font-semibold tabular-nums">0</span>
    </button>
@endsection

@section('content')
<div class="space-y-5">
    {{-- Top Navigation Tabs --}}
    <div class="bg-white border border-slate-200/80 rounded-2xl p-1.5 shadow-xs flex items-center gap-1 overflow-x-auto" id="catalog-tabs">
        <button type="button" data-tab="products" class="tab-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
            <span>Sản phẩm & SKU</span>
        </button>
        <button type="button" data-tab="brands" class="tab-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/></svg>
            <span>Thương hiệu</span>
        </button>
        <button type="button" data-tab="categories" class="tab-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>
            <span>Danh mục</span>
        </button>
        <button type="button" data-tab="coupons" class="tab-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"/></svg>
            <span>Mã giảm giá</span>
        </button>
        <button type="button" data-tab="users" class="tab-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
            <span>Tài khoản</span>
        </button>
        <div class="ml-auto pl-2 border-l border-slate-200/80">
            <button type="button" data-tab="trash" class="tab-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                <span>Thùng rác</span>
                <span id="tab-trash-count" class="hidden px-1.5 py-0.5 text-[11px] rounded-full bg-rose-100 text-rose-700 font-semibold tabular-nums">0</span>
            </button>
        </div>
    </div>

    {{-- Dynamic Main Panel --}}
    <div id="panel" class="min-h-[400px]">
        <div class="bg-white border border-slate-200/80 rounded-2xl p-10 text-center text-sm text-slate-500">Đang tải dữ liệu...</div>
    </div>
</div>
@endsection

@push('scripts')
<script>
const VALID_TABS = ['products', 'brands', 'categories', 'coupons', 'users', 'trash'];
const urlParams = new URLSearchParams(location.search);
let currentTab = VALID_TABS.includes(urlParams.get('tab')) ? urlParams.get('tab') : 'products';
let currentPage = 1;
let trashSubTab = ['products', 'brands', 'categories'].includes(urlParams.get('trash')) ? urlParams.get('trash') : 'products';

const state = {
  productsFilter: { q: '', brand_id: '', category_id: '', is_active: '', sort: 'latest' },
  brandsFilter: { q: '', is_active: '', sort: 'latest' },
  categoriesFilter: { q: '', is_active: '', sort: 'latest' },
  couponsFilter: { q: '', status: '' },
  usersFilter: { q: '', role: '' },
  selectedProduct: null,
  selectedSkus: [],
  productsList: [],
  brandsOptions: [],
  categoriesOptions: [],
  trashCounts: { productsTrash: 0, brandsTrash: 0, categoriesTrash: 0, trashTotal: 0 },
};

function debounce(fn, wait = 300) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}

window.addEventListener('admin:badges-updated', (e) => {
  state.trashCounts = e.detail;
  const total = e.detail.trashTotal || 0;
  [$('#header-trash-count'), $('#tab-trash-count')].forEach(el => {
    if (!el) return;
    el.textContent = total;
    el.classList.toggle('hidden', total === 0);
  });
  const pEl = $('#trash-sub-products-count');
  const bEl = $('#trash-sub-brands-count');
  const cEl = $('#trash-sub-categories-count');
  if (pEl) pEl.textContent = e.detail.productsTrash;
  if (bEl) bEl.textContent = e.detail.brandsTrash;
  if (cEl) cEl.textContent = e.detail.categoriesTrash;
});

function syncTabUI() {
  $$('.tab-btn').forEach(btn => {
    const active = btn.dataset.tab === currentTab;
    const isTrash = btn.dataset.tab === 'trash';
    if (active) {
      btn.className = isTrash
        ? 'tab-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap bg-rose-600 text-white shadow-sm'
        : 'tab-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap bg-slate-900 text-white shadow-sm';
    } else {
      btn.className = isTrash
        ? 'tab-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap text-rose-600 hover:bg-rose-50'
        : 'tab-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap text-slate-600 hover:bg-slate-100 hover:text-slate-900';
    }
  });

  $$('[data-nav-tab]').forEach(link => {
    const active = link.dataset.navTab === currentTab;
    const isTrash = link.dataset.navTab === 'trash';
    link.classList.remove('bg-indigo-600', 'bg-rose-600', 'text-white', 'shadow-sm', 'shadow-indigo-600/30', 'shadow-rose-600/30', 'hover:bg-slate-800/70', 'hover:text-white');
    if (active) {
      link.classList.add(isTrash ? 'bg-rose-600' : 'bg-indigo-600', 'text-white', 'shadow-sm');
    } else {
      link.classList.add('hover:bg-slate-800/70', 'hover:text-white');
    }
  });

  const nextUrl = new URL(location.href);
  nextUrl.searchParams.set('tab', currentTab);
  if (currentTab === 'trash') nextUrl.searchParams.set('trash', trashSubTab);
  else nextUrl.searchParams.delete('trash');
  history.replaceState(null, '', nextUrl);
}

function switchTab(tab, subTrash = null) {
  currentTab = VALID_TABS.includes(tab) ? tab : 'products';
  if (subTrash) trashSubTab = subTrash;
  currentPage = 1;
  syncTabUI();
  load(1);
}

$$('.tab-btn').forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
$('#header-trash-btn')?.addEventListener('click', () => switchTab('trash', currentTab === 'brands' || currentTab === 'categories' ? currentTab : 'products'));

// Intercept sidebar tab links on the same page so switching is instant SPA-like without full reload
$$('[data-nav-tab]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    closeSidebar();
    switchTab(link.dataset.navTab);
  });
});

function renderPagination(meta, onPage) {
  if (!meta || (meta.last_page || 1) <= 1) return '';
  const cur = meta.current_page || 1;
  const last = meta.last_page || 1;
  const pages = [];
  for (let i = 1; i <= last; i++) {
    if (i === 1 || i === last || Math.abs(i - cur) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== '...') pages.push('...');
  }
  return `
    <div class="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
      <div>Hiển thị <strong class="text-slate-700">${meta.from || 0}–${meta.to || 0}</strong> trên tổng <strong class="text-slate-700 tabular-nums">${meta.total || 0}</strong> mục</div>
      <div class="flex items-center gap-1 flex-wrap">
        <button type="button" data-pg="${cur - 1}" ${cur <= 1 ? 'disabled' : ''} class="pg-btn px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">Trước</button>
        ${pages.map(p => p === '...'
          ? `<span class="px-2 text-slate-400">…</span>`
          : `<button type="button" data-pg="${p}" class="pg-btn px-3 py-1.5 rounded-lg border text-xs font-semibold tabular-nums ${p === cur ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}">${p}</button>`
        ).join('')}
        <button type="button" data-pg="${cur + 1}" ${cur >= last ? 'disabled' : ''} class="pg-btn px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">Sau</button>
      </div>
    </div>
  `;
}

function bindPagination(cb) {
  $$('.pg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = Number(btn.dataset.pg);
      if (p >= 1) cb(p);
    });
  });
}

function activeBadge(active) {
  return active
    ? '<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>Hoạt động</span>'
    : '<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/20"><span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span>Đang ẩn</span>';
}

function stockBadge(stock) {
  const n = Number(stock || 0);
  if (n <= 0) return '<span class="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-rose-50 text-rose-700 tabular-nums">Hết hàng</span>';
  if (n <= 5) return `<span class="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-amber-50 text-amber-700 tabular-nums">Còn ${n}</span>`;
  return `<span class="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 tabular-nums">${n}</span>`;
}

function specRowsHtml(specs, containerId = 'spec-rows') {
  const entries = Object.entries(specs || {});
  return `
    <div id="${containerId}" class="space-y-2">
      ${entries.map(([k, v]) => specRowHtml(k, v)).join('')}
    </div>
  `;
}
function specRowHtml(k = '', v = '') {
  return `
    <div class="flex items-center gap-2 spec-row">
      <input type="text" placeholder="Tên (vd: mau_sac)" value="${esc(k)}" class="spec-key w-2/5 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none">
      <input type="text" placeholder="Giá trị (vd: Titan Đen)" value="${esc(v)}" class="spec-val flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none">
      <button type="button" onclick="this.parentElement.remove()" class="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors" title="Xóa dòng">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
      </button>
    </div>
  `;
}
function collectSpecs(containerId = 'spec-rows') {
  const out = {};
  $$(`#${containerId} .spec-row`).forEach(row => {
    const k = row.querySelector('.spec-key').value.trim();
    const v = row.querySelector('.spec-val').value.trim();
    if (k) out[k] = v;
  });
  return out;
}

async function load(p = currentPage) {
  currentPage = p;
  $('#panel').innerHTML = `
    <div class="bg-white border border-slate-200/80 rounded-2xl p-12 text-center">
      <div class="inline-block w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      <div class="mt-2 text-sm text-slate-500">Đang tải dữ liệu...</div>
    </div>`;
  try {
    if (currentTab === 'products') return await loadProducts(p);
    if (currentTab === 'brands') return await loadBrands(p);
    if (currentTab === 'categories') return await loadCategories(p);
    if (currentTab === 'coupons') return await loadCoupons(p);
    if (currentTab === 'users') return await loadUsers(p);
    return await loadTrash(p);
  } catch (err) {
    $('#panel').innerHTML = `
      <div class="bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl p-5 flex items-center justify-between gap-4">
        <div class="text-sm font-medium">${esc(errMsg(err))}</div>
        <button type="button" onclick="load(${p})" class="px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-xs font-semibold hover:bg-rose-100">Thử lại</button>
      </div>`;
  }
}

/* ============================================================================
 * 1. PRODUCTS + SEPARATE VARIANTS (SKUs) MASTER-DETAIL VIEW
 * ========================================================================== */
async function ensureCatalogOptions() {
  const [bRes, cRes] = await Promise.all([
    api('/admin/brands?per_page=50&sort=name_asc'),
    api('/admin/categories?per_page=50&sort=name_asc'),
  ]);
  state.brandsOptions = bRes.data || [];
  state.categoriesOptions = cRes.data || [];
}

async function loadProducts(p = 1) {
  currentPage = p;
  const f = state.productsFilter;
  const qs = new URLSearchParams({ per_page: '10', page: String(p), sort: f.sort || 'latest' });
  if (f.q) qs.set('q', f.q);
  if (f.brand_id) qs.set('brand_id', f.brand_id);
  if (f.category_id) qs.set('category_id', f.category_id);
  if (f.is_active !== '') qs.set('is_active', f.is_active);

  const [res] = await Promise.all([
    api('/admin/products?' + qs.toString()),
    state.brandsOptions.length && state.categoriesOptions.length ? Promise.resolve() : ensureCatalogOptions(),
  ]);

  state.productsList = res.data || [];

  // Keep selectedProduct synced if still present in current list or refresh its SKUs
  if (state.selectedProduct) {
    const match = state.productsList.find(x => x.id === state.selectedProduct.id);
    if (match) state.selectedProduct = match;
  }

  renderProductsWorkspace(res.meta);

  if (state.selectedProduct) {
    await loadProductVariantsPanel(state.selectedProduct.id, false);
  }
}

function renderProductsWorkspace(meta) {
  const f = state.productsFilter;
  const hasSelection = !!state.selectedProduct;
  const productsTrash = state.trashCounts.productsTrash || 0;

  $('#panel').innerHTML = `
    <div class="space-y-4">
      {{-- Filter & Action Toolbar --}}
      <div class="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 flex-1">
            <div class="relative sm:col-span-2 lg:col-span-2">
              <svg class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              <input id="pf-q" type="text" value="${esc(f.q)}" placeholder="Tìm tên sản phẩm, SKU, mô tả..." class="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none">
            </div>
            <select id="pf-brand" class="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:border-indigo-500 outline-none">
              <option value="">Tất cả thương hiệu</option>
              ${state.brandsOptions.map(b => `<option value="${b.id}" ${String(f.brand_id) === String(b.id) ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}
            </select>
            <select id="pf-cat" class="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:border-indigo-500 outline-none">
              <option value="">Tất cả danh mục</option>
              ${state.categoriesOptions.map(c => `<option value="${c.id}" ${String(f.category_id) === String(c.id) ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
            </select>
            <div class="flex gap-2">
              <select id="pf-status" class="w-1/2 rounded-xl border border-slate-200 px-2.5 py-2 text-sm bg-white focus:border-indigo-500 outline-none">
                <option value="" ${f.is_active === '' ? 'selected' : ''}>Tất cả TT</option>
                <option value="1" ${f.is_active === '1' ? 'selected' : ''}>Hoạt động</option>
                <option value="0" ${f.is_active === '0' ? 'selected' : ''}>Đang ẩn</option>
              </select>
              <select id="pf-sort" class="w-1/2 rounded-xl border border-slate-200 px-2.5 py-2 text-sm bg-white focus:border-indigo-500 outline-none">
                <option value="latest" ${f.sort === 'latest' ? 'selected' : ''}>Mới nhất</option>
                <option value="oldest" ${f.sort === 'oldest' ? 'selected' : ''}>Cũ nhất</option>
                <option value="price_asc" ${f.sort === 'price_asc' ? 'selected' : ''}>Giá tăng</option>
                <option value="price_desc" ${f.sort === 'price_desc' ? 'selected' : ''}>Giá giảm</option>
                <option value="stock_asc" ${f.sort === 'stock_asc' ? 'selected' : ''}>Tồn kho thấp</option>
                <option value="name_asc" ${f.sort === 'name_asc' ? 'selected' : ''}>Tên A-Z</option>
              </select>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <button type="button" id="pf-trash-jump" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors">
              <svg class="w-3.5 h-3.5 text-rose-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              <span>Thùng rác SP</span>
              <span class="px-1.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-semibold tabular-nums">${productsTrash}</span>
            </button>
            <button type="button" id="btn-new-product" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shadow-indigo-600/20 transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
              <span>Thêm sản phẩm</span>
            </button>
          </div>
        </div>
      </div>

      {{-- Master-Detail Split Grid --}}
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {{-- Left / Full: Product List --}}
        <div class="${hasSelection ? 'xl:col-span-7' : 'xl:col-span-12'} bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden transition-all">
          <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/40">
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-semibold text-slate-900">Danh sách sản phẩm</h2>
              <span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-200/70 text-slate-700 tabular-nums">${meta?.total ?? state.productsList.length}</span>
            </div>
            <div class="text-xs text-slate-500 hidden sm:block">
              ${hasSelection ? 'Đang xem biến thể của sản phẩm được chọn →' : 'Click vào một sản phẩm để xem & quản lý danh sách biến thể riêng'}
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="min-w-full text-sm">
              <thead class="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th class="px-4 py-3 text-left font-semibold">Sản phẩm</th>
                  <th class="px-3 py-3 text-left font-semibold">SKU mặc định</th>
                  <th class="px-3 py-3 text-right font-semibold">Giá bán</th>
                  <th class="px-3 py-3 text-center font-semibold">Kho</th>
                  <th class="px-3 py-3 text-center font-semibold">Biến thể</th>
                  <th class="px-3 py-3 text-center font-semibold">Trạng thái</th>
                  <th class="px-4 py-3 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${state.productsList.length ? state.productsList.map(prod => {
                  const isSel = state.selectedProduct?.id === prod.id;
                  const variantsCount = prod.variants?.length ?? 1;
                  const priceNow = prod.sale_price || prod.price;
                  const hasSale = prod.sale_price && Number(prod.sale_price) < Number(prod.price);
                  return `
                    <tr data-select-product="${prod.id}" class="cursor-pointer transition-colors ${isSel ? 'bg-indigo-50/80 ring-1 ring-inset ring-indigo-200' : 'hover:bg-slate-50/80'}">
                      <td class="px-4 py-3">
                        <div class="flex items-center gap-3 min-w-[200px]">
                          <div class="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200/80 overflow-hidden flex items-center justify-center shrink-0">
                            ${prod.image
                              ? `<img src="${esc(prod.image)}" alt="${esc(prod.name)}" class="w-full h-full object-cover">`
                              : `<svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>`}
                          </div>
                          <div class="min-w-0">
                            <div class="font-semibold text-slate-900 truncate max-w-[240px]">${esc(prod.name)}</div>
                            <div class="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                              <span>${esc(prod.brand?.name || '—')}</span>
                              <span class="text-slate-300">•</span>
                              <span>${esc(prod.category?.name || '—')}</span>
                              ${prod.tag ? `<span class="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 text-[10px] font-semibold">${esc(prod.tag)}</span>` : ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td class="px-3 py-3">
                        <span class="font-mono text-xs px-2 py-1 rounded-lg bg-slate-100 text-slate-700">${esc(prod.sku || '—')}</span>
                      </td>
                      <td class="px-3 py-3 text-right whitespace-nowrap">
                        <div class="font-semibold text-slate-900 tabular-nums">${fmt(priceNow)}</div>
                        ${hasSale ? `<div class="text-[11px] text-slate-400 line-through tabular-nums">${fmt(prod.price)}</div>` : ''}
                      </td>
                      <td class="px-3 py-3 text-center">${stockBadge(prod.stock)}</td>
                      <td class="px-3 py-3 text-center">
                        <button type="button" data-select-btn="${prod.id}" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${isSel ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'}">
                          <span>${variantsCount} SKU</span>
                          <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
                        </button>
                      </td>
                      <td class="px-3 py-3 text-center">${activeBadge(prod.is_active)}</td>
                      <td class="px-4 py-3 text-right whitespace-nowrap" onclick="event.stopPropagation()">
                        <div class="inline-flex items-center gap-1">
                          <button type="button" data-edit-product="${prod.id}" class="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors" title="Chỉnh sửa sản phẩm">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                          </button>
                          <button type="button" data-del-product="${prod.id}" class="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors" title="Chuyển vào thùng rác">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('') : `
                  <tr>
                    <td colspan="7" class="px-5 py-12 text-center">
                      <div class="text-slate-400 text-sm">Không tìm thấy sản phẩm nào phù hợp.</div>
                      <button type="button" id="empty-reset-p" class="mt-2 text-xs font-semibold text-indigo-600 hover:underline">Xóa bộ lọc</button>
                    </td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
          ${renderPagination(meta, loadProducts)}
        </div>

        {{-- Right: Separate Variants (SKUs) Panel when a Product is Selected --}}
        ${hasSelection ? `
          <div id="sku-detail-panel" class="xl:col-span-5 xl:sticky xl:top-20 bg-white border border-indigo-200/80 rounded-2xl shadow-sm overflow-hidden">
            <div class="p-5 text-center text-sm text-slate-500">Đang tải danh sách biến thể...</div>
          </div>
        ` : ''}
      </div>
    </div>
  `;

  // Bind filters
  $('#pf-q').addEventListener('input', debounce((e) => { state.productsFilter.q = e.target.value.trim(); loadProducts(1); }, 320));
  $('#pf-brand').addEventListener('change', (e) => { state.productsFilter.brand_id = e.target.value; loadProducts(1); });
  $('#pf-cat').addEventListener('change', (e) => { state.productsFilter.category_id = e.target.value; loadProducts(1); });
  $('#pf-status').addEventListener('change', (e) => { state.productsFilter.is_active = e.target.value; loadProducts(1); });
  $('#pf-sort').addEventListener('change', (e) => { state.productsFilter.sort = e.target.value; loadProducts(1); });
  $('#pf-trash-jump').addEventListener('click', () => switchTab('trash', 'products'));
  $('#btn-new-product').addEventListener('click', () => openProductDrawer(null));
  $('#empty-reset-p')?.addEventListener('click', () => {
    state.productsFilter = { q: '', brand_id: '', category_id: '', is_active: '', sort: 'latest' };
    loadProducts(1);
  });

  bindPagination(loadProducts);

  $$('[data-select-product]').forEach(row => {
    row.addEventListener('click', () => selectProductForVariants(Number(row.dataset.selectProduct), meta));
  });
  $$('[data-select-btn]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectProductForVariants(Number(btn.dataset.selectBtn), meta);
    });
  });
  $$('[data-edit-product]').forEach(btn => {
    btn.addEventListener('click', () => {
      const prod = state.productsList.find(x => x.id === Number(btn.dataset.editProduct));
      if (prod) openProductDrawer(prod);
    });
  });
  $$('[data-del-product]').forEach(btn => {
    btn.addEventListener('click', () => softDeleteProduct(Number(btn.dataset.delProduct), meta));
  });
}

async function selectProductForVariants(productId, meta) {
  const prod = state.productsList.find(x => x.id === productId);
  if (!prod) return;
  state.selectedProduct = prod;
  renderProductsWorkspace(meta);
  await loadProductVariantsPanel(productId, true);
}

async function loadProductVariantsPanel(productId, scrollIntoViewOnMobile = false) {
  const container = $('#sku-detail-panel');
  if (!container) return;
  const prod = state.selectedProduct;
  try {
    const res = await api(`/admin/products/${productId}/skus`);
    const skus = res.data || [];
    state.selectedSkus = skus;

    const totalStock = skus.reduce((acc, s) => acc + Number(s.stock || 0), 0);
    const images = prod.images || [];

    container.innerHTML = `
      {{-- Product Summary Header --}}
      <div class="p-4 sm:p-5 bg-gradient-to-br from-slate-900 to-slate-800 text-white">
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-start gap-3 min-w-0">
            <div class="w-12 h-12 rounded-xl bg-white/10 border border-white/15 overflow-hidden flex items-center justify-center shrink-0">
              ${prod.image
                ? `<img src="${esc(prod.image)}" class="w-full h-full object-cover">`
                : `<svg class="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>`}
            </div>
            <div class="min-w-0">
              <div class="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">Biến thể (SKU) sản phẩm</div>
              <h3 class="text-base font-bold text-white truncate mt-0.5">${esc(prod.name)}</h3>
              <div class="text-xs text-slate-300 mt-0.5">${esc(prod.brand?.name || '')} · ${esc(prod.category?.name || '')}</div>
            </div>
          </div>
          <button type="button" id="sku-panel-close" class="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors" title="Đóng bảng biến thể">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div class="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-white/10 text-xs">
          <div class="flex items-center gap-3">
            <span><strong class="text-white tabular-nums">${skus.length}</strong> biến thể</span>
            <span class="text-slate-500">•</span>
            <span>Tổng kho: <strong class="text-emerald-300 tabular-nums">${fmtNum(totalStock)}</strong></span>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" id="sku-panel-edit-prod" class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium transition-colors">Sửa SP</button>
            <button type="button" id="sku-panel-add" class="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white font-semibold transition-colors">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
              <span>Thêm SKU</span>
            </button>
          </div>
        </div>
      </div>

      ${images.length ? `
        <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center gap-2 overflow-x-auto">
          <span class="text-[11px] font-medium text-slate-400 shrink-0">Ảnh (${images.length}):</span>
          ${images.map(img => `<img src="${esc(img.url)}" alt="${esc(img.alt_text)}" class="h-9 w-9 rounded-lg object-cover border border-slate-200 shrink-0">`).join('')}
        </div>
      ` : ''}

      {{-- Variants List --}}
      <div class="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
        ${skus.length ? skus.map(s => {
          const specs = Object.entries(s.specifications || {});
          const hasSale = s.sale_price && Number(s.sale_price) < Number(s.price);
          return `
            <div class="p-4 hover:bg-slate-50/70 transition-colors ${s.is_default ? 'bg-indigo-50/30' : ''}">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-slate-900 text-white">${esc(s.sku)}</span>
                    ${s.is_default
                      ? '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-100 text-indigo-700">★ Mặc định</span>'
                      : `<button type="button" data-default-sku="${s.id}" class="text-[11px] font-medium text-slate-500 hover:text-indigo-600 underline decoration-dotted">Đặt mặc định</button>`}
                  </div>
                  ${specs.length ? `
                    <div class="mt-2 flex flex-wrap gap-1.5">
                      ${specs.map(([k, v]) => `<span class="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px]"><span class="text-slate-400 mr-1">${esc(k)}:</span><strong class="font-medium">${esc(v)}</strong></span>`).join('')}
                    </div>
                  ` : `<div class="mt-1.5 text-xs text-slate-400">Chưa có thông số riêng</div>`}
                </div>

                <div class="text-right shrink-0">
                  <div class="text-sm font-bold text-slate-900 tabular-nums">${fmt(s.sale_price || s.price)}</div>
                  ${hasSale ? `<div class="text-[11px] text-slate-400 line-through tabular-nums">${fmt(s.price)}</div>` : ''}
                  <div class="mt-1">${stockBadge(s.stock)}</div>
                </div>
              </div>

              <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-end gap-2">
                <button type="button" data-edit-sku="${s.id}" class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50">Sửa biến thể</button>
                ${s.is_default
                  ? `<span class="text-[11px] text-slate-400 px-2" title="Không thể xóa SKU mặc định">Đang mặc định</span>`
                  : `<button type="button" data-del-sku="${s.id}" class="px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50/50 text-xs font-medium text-rose-600 hover:bg-rose-100">Xóa</button>`}
              </div>
            </div>
          `;
        }).join('') : `
          <div class="p-8 text-center text-sm text-slate-500">Sản phẩm này chưa có biến thể SKU nào.</div>
        `}
      </div>
    `;

    $('#sku-panel-close').onclick = () => {
      state.selectedProduct = null;
      loadProducts(currentPage);
    };
    $('#sku-panel-edit-prod').onclick = () => openProductDrawer(prod);
    $('#sku-panel-add').onclick = () => openSkuModal(prod, null);

    $$('[data-edit-sku]').forEach(btn => {
      btn.onclick = () => {
        const skuObj = state.selectedSkus.find(x => x.id === Number(btn.dataset.editSku));
        if (skuObj) openSkuModal(prod, skuObj);
      };
    });

    $$('[data-default-sku]').forEach(btn => {
      btn.onclick = async () => {
        try {
          await api(`/admin/products/${prod.id}/skus/${btn.dataset.defaultSku}`, {
            method: 'PUT',
            body: JSON.stringify({ is_default: true }),
          });
          showToast('Đã đặt làm SKU mặc định');
          await loadProducts(currentPage);
        } catch (err) {
          showToast(errMsg(err), 'error');
        }
      };
    });

    $$('[data-del-sku]').forEach(btn => {
      btn.onclick = async () => {
        const skuObj = state.selectedSkus.find(x => x.id === Number(btn.dataset.delSku));
        const ok = await confirmDialog({
          title: 'Xóa biến thể SKU?',
          message: `Bạn có chắc muốn xóa biến thể "${skuObj?.sku || ''}" khỏi sản phẩm "${prod.name}"?`,
          confirmText: 'Xóa SKU',
          danger: true,
        });
        if (!ok) return;
        try {
          await api(`/admin/products/${prod.id}/skus/${btn.dataset.delSku}`, { method: 'DELETE' });
          showToast('Đã xóa biến thể SKU');
          await loadProducts(currentPage);
        } catch (err) {
          showToast(errMsg(err), 'error');
        }
      };
    });

    if (scrollIntoViewOnMobile && window.innerWidth < 1280) {
      container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  } catch (err) {
    container.innerHTML = `<div class="p-6 text-sm text-rose-600">${esc(errMsg(err))}</div>`;
  }
}

function openSkuModal(prod, skuObj = null) {
  const isEdit = !!skuObj;
  openModal(`
    <form id="sku-modal-form" class="flex flex-col max-h-[90vh]">
      <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 class="text-base font-bold text-slate-900">${isEdit ? 'Chỉnh sửa biến thể SKU' : 'Thêm biến thể SKU mới'}</h3>
          <p class="text-xs text-slate-500 mt-0.5">Sản phẩm: ${esc(prod.name)}</p>
        </div>
        <button type="button" onclick="closeModal()" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>
      <div class="p-6 space-y-4 overflow-y-auto text-sm">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Mã SKU <span class="text-rose-500">*</span></label>
          <input name="sku" required value="${esc(skuObj?.sku || '')}" placeholder="VD: IP16P-TITAN-256" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none">
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Giá gốc (VND) <span class="text-rose-500">*</span></label>
            <input name="price" type="number" step="1" min="0" required value="${skuObj?.price != null ? Math.round(Number(skuObj.price)) : ''}" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-indigo-500 outline-none">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Giá khuyến mãi</label>
            <input name="sale_price" type="number" step="1" min="0" value="${skuObj?.sale_price != null ? Math.round(Number(skuObj.sale_price)) : ''}" placeholder="Trống nếu không giảm" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-indigo-500 outline-none">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Tồn kho</label>
            <input name="stock" type="number" min="0" required value="${esc(skuObj?.stock ?? 0)}" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-indigo-500 outline-none">
          </div>
        </div>
        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="text-xs font-semibold text-slate-700">Thông số biến thể (Màu sắc, Bộ nhớ...)</label>
            <div class="flex items-center gap-1.5 flex-wrap">
              <button type="button" data-preset="mau_sac" class="preset-spec px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-700">+ Màu sắc</button>
              <button type="button" data-preset="bo_nho" class="preset-spec px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-700">+ Bộ nhớ</button>
              <button type="button" id="sku-spec-add" class="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-[11px] font-semibold text-indigo-700">+ Tùy chọn</button>
            </div>
          </div>
          ${specRowsHtml(skuObj?.specifications, 'sku-spec-rows')}
        </div>
        <div>
          <div class="flex items-center justify-between mb-2">
            <div><label class="text-xs font-semibold text-slate-700">Tùy chọn cộng thêm vào giá</label><p class="text-[11px] text-slate-500">Nhóm như Màu sắc, Dung lượng; mỗi nhóm chọn một giá trị.</p></div>
            <button type="button" id="sku-option-add" class="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-[11px] font-semibold text-indigo-700">+ Tùy chọn</button>
          </div>
          <div id="sku-option-rows" class="space-y-2">${(skuObj?.options || []).map(option => skuOptionRowHtml(option)).join('')}</div>
        </div>
        <label class="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer">
          <input type="checkbox" name="is_default" ${skuObj?.is_default ? 'checked' : ''} class="rounded text-indigo-600 focus:ring-indigo-500">
          <div>
            <div class="text-xs font-semibold text-slate-900">Đặt làm SKU mặc định</div>
            <div class="text-[11px] text-slate-500">Giá và tồn kho của SKU mặc định sẽ hiển thị đại diện cho sản phẩm</div>
          </div>
        </label>
      </div>
      <div class="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2.5">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50">Hủy</button>
        <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-semibold text-white shadow-sm">${isEdit ? 'Lưu thay đổi' : 'Tạo biến thể'}</button>
      </div>
    </form>
  `, 'max-w-xl');

  $('#sku-spec-add').onclick = () => $('#sku-spec-rows').insertAdjacentHTML('beforeend', specRowHtml());
  $('#sku-option-add').onclick = () => $('#sku-option-rows').insertAdjacentHTML('beforeend', skuOptionRowHtml());
  $$('.preset-spec').forEach(btn => {
    btn.onclick = () => $('#sku-spec-rows').insertAdjacentHTML('beforeend', specRowHtml(btn.dataset.preset, ''));
  });

  $('#sku-modal-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      sku: fd.get('sku').trim(),
      price: Math.round(Number(fd.get('price'))),
      sale_price: fd.get('sale_price') ? Math.round(Number(fd.get('sale_price'))) : null,
      stock: Number(fd.get('stock') || 0),
      specifications: collectSpecs('sku-spec-rows'),
      options: $$('#sku-option-rows .sku-option-row').map(row => ({
        group_label: row.querySelector('.option-group').value.trim(),
        value: row.querySelector('.option-value').value.trim(),
        extend_price: Math.round(Number(row.querySelector('.option-price').value || 0)),
        is_required: row.querySelector('.option-required').checked,
      })).filter(option => option.group_label && option.value),
      is_default: fd.has('is_default'),
    };
    try {
      await api(isEdit ? `/admin/products/${prod.id}/skus/${skuObj.id}` : `/admin/products/${prod.id}/skus`, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
      closeModal();
      showToast(isEdit ? 'Đã cập nhật biến thể SKU' : 'Đã thêm biến thể SKU mới');
      await loadProducts(currentPage);
    } catch (err) {
      showToast(errMsg(err), 'error');
    }
  };
}

function skuOptionRowHtml(option = {}) {
  return `<div class="sku-option-row grid grid-cols-2 sm:grid-cols-4 gap-2 items-center rounded-xl border border-slate-200 p-2">
    <input class="option-group rounded-lg border border-slate-200 px-2.5 py-2 text-xs" value="${esc(option.group_label || '')}" placeholder="Nhóm, vd: Màu sắc">
    <input class="option-value rounded-lg border border-slate-200 px-2.5 py-2 text-xs" value="${esc(option.value || '')}" placeholder="Giá trị, vd: Đen">
    <input class="option-price rounded-lg border border-slate-200 px-2.5 py-2 text-xs tabular-nums" type="number" min="0" step="1" value="${Math.round(Number(option.extend_price || 0))}" title="Giá cộng thêm (VND)">
    <div class="flex items-center justify-between gap-2"><label class="flex items-center gap-1 text-[11px] text-slate-600"><input type="checkbox" class="option-required" ${option.is_required !== false ? 'checked' : ''}>Bắt buộc</label><button type="button" onclick="this.closest('.sku-option-row').remove()" class="text-rose-500">Xóa</button></div>
  </div>`;
}

function openProductDrawer(prod = null) {
  const isEdit = !!prod;
  const existingImages = prod?.images || [];
  openDrawer(`
    <form id="product-drawer-form" class="flex flex-col h-full">
      <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
        <div>
          <h3 class="text-base font-bold text-slate-900">${isEdit ? 'Chỉnh sửa sản phẩm' : 'Tạo sản phẩm mới'}</h3>
          <p class="text-xs text-slate-500 mt-0.5">${isEdit ? `Đang sửa: ${esc(prod.name)}` : 'Điền thông tin sản phẩm và SKU mặc định'}</p>
        </div>
        <button type="button" onclick="closeDrawer()" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto p-6 space-y-6 text-sm">
        {{-- Basic Info --}}
        <div class="space-y-4">
          <div class="text-xs font-bold uppercase tracking-wider text-slate-400">Thông tin cơ bản</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div class="sm:col-span-2">
              <label class="block text-xs font-semibold text-slate-700 mb-1">Tên sản phẩm <span class="text-rose-500">*</span></label>
              <input name="name" required value="${esc(prod?.name || '')}" placeholder="VD: iPhone 16 Pro Max 256GB" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Thương hiệu <span class="text-rose-500">*</span></label>
              <select name="brand_id" required class="w-full rounded-xl border border-slate-200 px-3 py-2.5 bg-white focus:border-indigo-500 outline-none">
                <option value="">Chọn thương hiệu</option>
                ${state.brandsOptions.map(b => `<option value="${b.id}" ${Number(prod?.brand_id) === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Danh mục <span class="text-rose-500">*</span></label>
              <select name="category_id" required class="w-full rounded-xl border border-slate-200 px-3 py-2.5 bg-white focus:border-indigo-500 outline-none">
                <option value="">Chọn danh mục</option>
                ${state.categoriesOptions.map(c => `<option value="${c.id}" ${Number(prod?.category_id) === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Slug (tùy chọn)</label>
              <input name="slug" value="${esc(prod?.slug || '')}" placeholder="Tự động tạo nếu để trống" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono focus:border-indigo-500 outline-none">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Nhãn nổi bật (Tag)</label>
              <input name="tag" value="${esc(prod?.tag || '')}" placeholder="VD: Mới, Hot, Bán chạy" class="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-indigo-500 outline-none">
            </div>
            <div class="sm:col-span-2">
              <label class="block text-xs font-semibold text-slate-700 mb-1">Mô tả sản phẩm</label>
              <textarea name="description" rows="3" placeholder="Mô tả chi tiết về sản phẩm..." class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 focus:border-indigo-500 outline-none">${esc(prod?.description || '')}</textarea>
            </div>
            <div class="sm:col-span-2">
              <label class="block text-xs font-semibold text-slate-700 mb-1">Điểm nổi bật</label>
              <textarea id="p-highlights" rows="4" placeholder="Mỗi dòng là một điểm nổi bật, ví dụ:\nMàn hình OLED 120Hz\nChip hiệu năng cao\nBảo hành chính hãng" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 focus:border-indigo-500 outline-none">${esc((prod?.highlights || []).join('\n'))}</textarea>
              <p class="mt-1 text-[11px] text-slate-400">Nhập mỗi điểm trên một dòng.</p>
            </div>
          </div>
          <div class="flex flex-wrap gap-4 pt-1">
            <label class="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" name="is_active" ${!isEdit || prod?.is_active ? 'checked' : ''} class="rounded text-indigo-600 focus:ring-indigo-500">
              <span class="text-xs font-medium text-slate-700">Đang hoạt động (hiển thị bán)</span>
            </label>
            <label class="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" name="featured" ${prod?.featured ? 'checked' : ''} class="rounded text-indigo-600 focus:ring-indigo-500">
              <span class="text-xs font-medium text-slate-700">Sản phẩm nổi bật</span>
            </label>
          </div>
        </div>

        {{-- Default SKU Pricing & Stock --}}
        <div class="pt-5 border-t border-slate-100 space-y-4">
          <div class="text-xs font-bold uppercase tracking-wider text-slate-400">Giá & Kho (SKU mặc định)</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Mã SKU mặc định <span class="text-rose-500">*</span></label>
              <input name="sku" required value="${esc(prod?.sku || '')}" placeholder="VD: IP16PM-256" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-sm focus:border-indigo-500 outline-none">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Tồn kho <span class="text-rose-500">*</span></label>
              <input name="stock" type="number" min="0" required value="${esc(prod?.stock ?? 0)}" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 tabular-nums focus:border-indigo-500 outline-none">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Giá bán (VND) <span class="text-rose-500">*</span></label>
              <input name="price" type="number" step="1" min="0" required value="${prod?.price != null ? Math.round(Number(prod.price)) : ''}" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 tabular-nums focus:border-indigo-500 outline-none">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Giá khuyến mãi (VND)</label>
              <input name="sale_price" type="number" step="1" min="0" value="${prod?.sale_price != null ? Math.round(Number(prod.sale_price)) : ''}" placeholder="Để trống nếu không giảm" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 tabular-nums focus:border-indigo-500 outline-none">
            </div>
          </div>
        </div>

        {{-- Images --}}
        <div class="pt-5 border-t border-slate-100 space-y-3">
          <div class="flex items-center justify-between">
            <div class="text-xs font-bold uppercase tracking-wider text-slate-400">Hình ảnh sản phẩm</div>
            <span class="text-[11px] text-slate-400">Tối đa 10 ảnh · ≤ 5MB/ảnh</span>
          </div>
          ${existingImages.length ? `
            <div>
              <div class="text-xs font-medium text-slate-600 mb-2">Ảnh hiện có (chọn để xóa khi lưu):</div>
              <div id="p-existing-images" class="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                ${existingImages.map(img => `
                  <label class="group relative rounded-xl overflow-hidden border border-slate-200 cursor-pointer block">
                    <img src="${esc(img.url)}" alt="${esc(img.alt_text)}" class="h-20 w-full object-cover">
                    <div class="absolute inset-x-0 bottom-0 bg-slate-900/75 text-white px-1.5 py-1 text-[10px] flex items-center justify-between">
                      <span>Xóa</span>
                      <input type="checkbox" data-remove-image value="${img.id}" class="rounded text-rose-500">
                    </div>
                  </label>
                `).join('')}
              </div>
            </div>
          ` : ''}
          <label class="block rounded-2xl border-2 border-dashed border-slate-200 hover:border-indigo-400 bg-slate-50/70 p-4 text-center cursor-pointer transition-colors">
            <svg class="w-6 h-6 text-slate-400 mx-auto mb-1" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
            <span class="text-xs font-medium text-indigo-600">Chọn ảnh để tải lên</span>
            <span class="block text-[11px] text-slate-400 mt-0.5">Hỗ trợ JPG, PNG, WebP (chọn nhiều ảnh)</span>
            <input id="p-images-input" name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple class="hidden">
          </label>
          <div id="p-new-preview" class="grid grid-cols-4 sm:grid-cols-5 gap-2.5 hidden"></div>
        </div>

        {{-- Specifications --}}
        <div class="pt-5 border-t border-slate-100 space-y-3">
          <div class="flex items-center justify-between">
            <div class="text-xs font-bold uppercase tracking-wider text-slate-400">Thông số kỹ thuật</div>
            <button type="button" id="p-spec-add" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-xs font-semibold text-indigo-700">+ Thêm thông số</button>
          </div>
          ${specRowsHtml(prod?.specifications, 'p-spec-rows')}
        </div>
      </div>

      <div class="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2.5 shrink-0">
        <button type="button" onclick="closeDrawer()" class="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50">Hủy</button>
        <button type="submit" id="p-save-btn" class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-semibold text-white shadow-sm">${isEdit ? 'Lưu cập nhật' : 'Tạo sản phẩm'}</button>
      </div>
    </form>
  `, 'max-w-2xl');

  $('#p-spec-add').onclick = () => $('#p-spec-rows').insertAdjacentHTML('beforeend', specRowHtml());

  $('#p-images-input').addEventListener('change', (e) => {
    const files = [...(e.target.files || [])];
    const preview = $('#p-new-preview');
    if (!files.length) { preview.classList.add('hidden'); preview.innerHTML = ''; return; }
    preview.classList.remove('hidden');
    preview.innerHTML = files.map(file => {
      const url = URL.createObjectURL(file);
      return `<div class="rounded-xl overflow-hidden border border-indigo-200 bg-indigo-50/40"><img src="${url}" class="h-20 w-full object-cover"><div class="px-1.5 py-0.5 text-[10px] text-slate-600 truncate">${esc(file.name)}</div></div>`;
    }).join('');
  });

  $('#product-drawer-form').onsubmit = async (e) => {
    e.preventDefault();
    const btn = $('#p-save-btn');
    btn.disabled = true;
    btn.textContent = 'Đang lưu...';
    const fd = new FormData(e.target);
    const body = new FormData();
    for (const key of ['name', 'brand_id', 'category_id', 'sku', 'price', 'sale_price', 'stock', 'tag', 'description']) {
      const value = fd.get(key) ?? '';
      body.append(key, ['price', 'sale_price'].includes(key) && value !== '' ? String(Math.round(Number(value))) : value);
    }
    const slugVal = (fd.get('slug') || '').trim();
    if (slugVal) body.append('slug', slugVal);
    body.append('is_active', fd.has('is_active') ? '1' : '0');
    body.append('featured', fd.has('featured') ? '1' : '0');
    const highlights = ($('#p-highlights').value || '').split(/\r?\n/).map((value) => value.trim()).filter(Boolean);
    if (highlights.length) highlights.forEach((value, index) => body.append(`highlights[${index}]`, value));
    else body.append('highlights', '');
    const specEntries = Object.entries(collectSpecs('p-spec-rows'));
    if (specEntries.length) {
      specEntries.forEach(([k, v]) => body.append(`specifications[${k}]`, v));
    } else if (isEdit) {
      body.append('specifications', '');
    }
    [...e.target.elements.images.files].forEach((file, idx) => body.append(`images[${idx}]`, file));
    $$('#p-existing-images [data-remove-image]:checked').forEach((input, idx) => body.append(`remove_image_ids[${idx}]`, input.value));
    if (isEdit) body.append('_method', 'PUT');

    try {
      const saved = await api(isEdit ? `/admin/products/${prod.id}` : '/admin/products', { method: 'POST', body });
      closeDrawer();
      showToast(isEdit ? 'Đã cập nhật sản phẩm' : 'Đã tạo sản phẩm mới');
      if (saved?.data) state.selectedProduct = saved.data;
      await loadProducts(currentPage);
    } catch (err) {
      showToast(errMsg(err), 'error');
      btn.disabled = false;
      btn.textContent = isEdit ? 'Lưu cập nhật' : 'Tạo sản phẩm';
    }
  };
}

async function softDeleteProduct(id) {
  const prod = state.productsList.find(x => x.id === id);
  const ok = await confirmDialog({
    title: 'Chuyển sản phẩm vào thùng rác?',
    message: `Sản phẩm "${prod?.name || ''}" sẽ được ẩn khỏi cửa hàng và chuyển vào khu vực Thùng rác. Bạn có thể khôi phục lại sau.`,
    confirmText: 'Chuyển vào thùng rác',
    danger: true,
  });
  if (!ok) return;
  try {
    await api(`/admin/products/${id}`, { method: 'DELETE' });
    if (state.selectedProduct?.id === id) state.selectedProduct = null;
    showToast('Đã chuyển sản phẩm vào thùng rác');
    refreshSidebarBadges();
    await loadProducts(currentPage);
  } catch (err) {
    showToast(errMsg(err), 'error');
  }
}

/* ============================================================================
 * 2 & 3. BRANDS & CATEGORIES
 * ========================================================================== */
async function loadBrands(p = 1) {
  return loadTaxonomy('brands', p);
}
async function loadCategories(p = 1) {
  return loadTaxonomy('categories', p);
}

async function loadTaxonomy(type, p = 1) {
  currentPage = p;
  const isBrand = type === 'brands';
  const label = isBrand ? 'Thương hiệu' : 'Danh mục';
  const f = isBrand ? state.brandsFilter : state.categoriesFilter;
  const qs = new URLSearchParams({ per_page: '12', page: String(p), sort: f.sort || 'latest' });
  if (f.q) qs.set('q', f.q);
  if (f.is_active !== '') qs.set('is_active', f.is_active);

  const res = await api(`/admin/${type}?${qs.toString()}`);
  const items = res.data || [];
  const trashCount = isBrand ? (state.trashCounts.brandsTrash || 0) : (state.trashCounts.categoriesTrash || 0);

  $('#panel').innerHTML = `
    <div class="space-y-4">
      <div class="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
          <div class="relative">
            <svg class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            <input id="tx-q" type="text" value="${esc(f.q)}" placeholder="Tìm tên hoặc slug..." class="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 outline-none">
          </div>
          <select id="tx-status" class="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:border-indigo-500 outline-none">
            <option value="" ${f.is_active === '' ? 'selected' : ''}>Tất cả trạng thái</option>
            <option value="1" ${f.is_active === '1' ? 'selected' : ''}>Đang hoạt động</option>
            <option value="0" ${f.is_active === '0' ? 'selected' : ''}>Đang ẩn</option>
          </select>
          <select id="tx-sort" class="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:border-indigo-500 outline-none">
            <option value="latest" ${f.sort === 'latest' ? 'selected' : ''}>Mới nhất</option>
            <option value="oldest" ${f.sort === 'oldest' ? 'selected' : ''}>Cũ nhất</option>
            <option value="name_asc" ${f.sort === 'name_asc' ? 'selected' : ''}>Tên A-Z</option>
            <option value="name_desc" ${f.sort === 'name_desc' ? 'selected' : ''}>Tên Z-A</option>
          </select>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button type="button" id="tx-trash-jump" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors">
            <svg class="w-3.5 h-3.5 text-rose-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            <span>Thùng rác</span>
            <span class="px-1.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-semibold tabular-nums">${trashCount}</span>
          </button>
          <button type="button" id="tx-add" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
            <span>Thêm ${label}</span>
          </button>
        </div>
      </div>

      <div class="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full text-sm">
            <thead class="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
              <tr>
                <th class="px-5 py-3 text-left font-semibold">${label}</th>
                <th class="px-4 py-3 text-left font-semibold">Slug</th>
                <th class="px-4 py-3 text-center font-semibold">Sản phẩm</th>
                <th class="px-4 py-3 text-center font-semibold">Trạng thái</th>
                <th class="px-4 py-3 text-center font-semibold">Ngày tạo</th>
                <th class="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${items.length ? items.map(item => `
                <tr class="hover:bg-slate-50/80 transition-colors">
                  <td class="px-5 py-3.5">
                    <div class="font-semibold text-slate-900">${esc(item.name)}</div>
                    ${item.description ? `<div class="text-xs text-slate-500 truncate max-w-xs mt-0.5">${esc(item.description)}</div>` : ''}
                  </td>
                  <td class="px-4 py-3.5"><span class="font-mono text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">${esc(item.slug)}</span></td>
                  <td class="px-4 py-3.5 text-center"><span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 tabular-nums">${item.products_count ?? 0}</span></td>
                  <td class="px-4 py-3.5 text-center">${activeBadge(item.is_active)}</td>
                  <td class="px-4 py-3.5 text-center text-xs text-slate-500">${fmtShortDate(item.created_at)}</td>
                  <td class="px-5 py-3.5 text-right whitespace-nowrap">
                    <button type="button" data-tx-edit="${item.id}" class="px-2.5 py-1 rounded-lg text-xs font-semibold text-indigo-600 hover:bg-indigo-50 mr-1">Sửa</button>
                    <button type="button" data-tx-del="${item.id}" class="px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50">Xóa</button>
                  </td>
                </tr>
              `).join('') : `
                <tr><td colspan="6" class="px-5 py-12 text-center text-slate-500">Chưa có ${label.toLowerCase()} nào.</td></tr>
              `}
            </tbody>
          </table>
        </div>
        ${renderPagination(res.meta, (pg) => loadTaxonomy(type, pg))}
      </div>
    </div>
  `;

  $('#tx-q').addEventListener('input', debounce((e) => { f.q = e.target.value.trim(); loadTaxonomy(type, 1); }, 300));
  $('#tx-status').addEventListener('change', (e) => { f.is_active = e.target.value; loadTaxonomy(type, 1); });
  $('#tx-sort').addEventListener('change', (e) => { f.sort = e.target.value; loadTaxonomy(type, 1); });
  $('#tx-trash-jump').onclick = () => switchTab('trash', type);
  $('#tx-add').onclick = () => openTaxonomyModal(type, null);
  bindPagination((pg) => loadTaxonomy(type, pg));

  $$('[data-tx-edit]').forEach(btn => {
    btn.onclick = () => {
      const item = items.find(x => x.id === Number(btn.dataset.txEdit));
      if (item) openTaxonomyModal(type, item);
    };
  });
  $$('[data-tx-del]').forEach(btn => {
    btn.onclick = async () => {
      const item = items.find(x => x.id === Number(btn.dataset.txDel));
      const ok = await confirmDialog({
        title: `Chuyển ${label.toLowerCase()} vào thùng rác?`,
        message: `"${item?.name || ''}" sẽ được đưa vào Thùng rác và có thể khôi phục lại bất cứ lúc nào.`,
        confirmText: 'Chuyển vào thùng rác',
        danger: true,
      });
      if (!ok) return;
      try {
        await api(`/admin/${type}/${btn.dataset.txDel}`, { method: 'DELETE' });
        showToast(`Đã chuyển ${label.toLowerCase()} vào thùng rác`);
        state.brandsOptions = []; state.categoriesOptions = [];
        refreshSidebarBadges();
        loadTaxonomy(type, currentPage);
      } catch (err) {
        showToast(errMsg(err), 'error');
      }
    };
  });
}

function openTaxonomyModal(type, item = null) {
  const isBrand = type === 'brands';
  const label = isBrand ? 'Thương hiệu' : 'Danh mục';
  const isEdit = !!item;
  openModal(`
    <form id="tx-modal-form">
      <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 class="text-base font-bold text-slate-900">${isEdit ? `Chỉnh sửa ${label}` : `Thêm ${label} mới`}</h3>
        <button type="button" onclick="closeModal()" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>
      <div class="p-6 space-y-4 text-sm">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Tên ${label.toLowerCase()} <span class="text-rose-500">*</span></label>
          <input name="name" required value="${esc(item?.name || '')}" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 focus:border-indigo-500 outline-none">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Slug (tùy chọn)</label>
          <input name="slug" value="${esc(item?.slug || '')}" placeholder="Tự động tạo từ tên nếu để trống" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-xs focus:border-indigo-500 outline-none">
        </div>
        ${isBrand ? `
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Logo URL (tùy chọn)</label>
            <input name="logo" value="${esc(item?.logo || '')}" placeholder="https://..." class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-indigo-500 outline-none">
          </div>
        ` : ''}
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Mô tả</label>
          <textarea name="description" rows="2" class="w-full rounded-xl border border-slate-200 px-3.5 py-2 focus:border-indigo-500 outline-none">${esc(item?.description || '')}</textarea>
        </div>
        <label class="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" name="is_active" ${!isEdit || item?.is_active ? 'checked' : ''} class="rounded text-indigo-600 focus:ring-indigo-500">
          <span class="text-xs font-medium text-slate-700">Đang hoạt động</span>
        </label>
      </div>
      <div class="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-2.5">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50">Hủy</button>
        <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-semibold text-white">Lưu ${label.toLowerCase()}</button>
      </div>
    </form>
  `, 'max-w-md');

  $('#tx-modal-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      name: fd.get('name').trim(),
      slug: (fd.get('slug') || '').trim() || null,
      description: (fd.get('description') || '').trim() || null,
      is_active: fd.has('is_active'),
    };
    if (isBrand) payload.logo = (fd.get('logo') || '').trim() || null;
    if (isEdit && !payload.slug) delete payload.slug;

    try {
      await api(isEdit ? `/admin/${type}/${item.id}` : `/admin/${type}`, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
      closeModal();
      showToast(`Đã lưu ${label.toLowerCase()}`);
      state.brandsOptions = []; state.categoriesOptions = [];
      loadTaxonomy(type, currentPage);
    } catch (err) {
      showToast(errMsg(err), 'error');
    }
  };
}

/* ============================================================================
 * 4. COUPONS
 * ========================================================================== */
async function loadCoupons(p = 1) {
  currentPage = p;
  const f = state.couponsFilter;
  const qs = new URLSearchParams({ per_page: '12', page: String(p) });
  if (f.q) qs.set('q', f.q);
  if (f.status) qs.set('status', f.status);

  const res = await api(`/admin/coupons?${qs.toString()}`);
  const coupons = res.data || [];

  $('#panel').innerHTML = `
    <div class="space-y-4">
      <div class="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1 max-w-xl">
          <div class="relative">
            <svg class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            <input id="cp-q" type="text" value="${esc(f.q)}" placeholder="Tìm mã coupon, mô tả..." class="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 outline-none">
          </div>
          <select id="cp-status" class="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:border-indigo-500 outline-none">
            <option value="" ${f.status === '' ? 'selected' : ''}>Tất cả trạng thái</option>
            <option value="active" ${f.status === 'active' ? 'selected' : ''}>Đang bật</option>
            <option value="paused" ${f.status === 'paused' ? 'selected' : ''}>Tạm dừng</option>
            <option value="expired" ${f.status === 'expired' ? 'selected' : ''}>Đã hết hạn</option>
          </select>
        </div>
        <button type="button" id="cp-add" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shrink-0">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
          <span>Tạo mã giảm giá</span>
        </button>
      </div>

      <div class="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full text-sm">
            <thead class="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
              <tr>
                <th class="px-5 py-3 text-left font-semibold">Mã & Mô tả</th>
                <th class="px-4 py-3 text-left font-semibold">Ưu đãi</th>
                <th class="px-4 py-3 text-center font-semibold">Lượt sử dụng</th>
                <th class="px-4 py-3 text-center font-semibold">Hết hạn</th>
                <th class="px-4 py-3 text-center font-semibold">Trạng thái</th>
                <th class="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${coupons.length ? coupons.map(c => {
                const isExpired = c.expires_at && new Date(c.expires_at) < new Date();
                const discountTxt = c.type === 'shipping' ? 'Miễn phí ship' : (c.type === 'percent' ? `Giảm ${Number(c.value)}%` : `Giảm ${fmt(c.value)}`);
                const pct = c.usage_limit ? Math.min(100, Math.round((c.used_count / c.usage_limit) * 100)) : 0;
                return `
                  <tr class="hover:bg-slate-50/80 transition-colors">
                    <td class="px-5 py-3.5">
                      <span class="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200/70">${esc(c.code)}</span>
                      <div class="text-xs text-slate-500 mt-1">${esc(c.label)}</div>
                    </td>
                    <td class="px-4 py-3.5">
                      <div class="font-semibold text-slate-900">${esc(discountTxt)}</div>
                      <div class="text-xs text-slate-500">Đơn tối thiểu: ${fmt(c.min_spend)}</div>
                    </td>
                    <td class="px-4 py-3.5 text-center">
                      <div class="text-xs font-semibold text-slate-700 tabular-nums">${c.used_count}${c.usage_limit ? ` / ${c.usage_limit}` : ' lượt'}</div>
                      ${c.usage_limit ? `<div class="w-24 h-1.5 bg-slate-100 rounded-full mx-auto mt-1 overflow-hidden"><div class="h-full bg-indigo-500 rounded-full" style="width:${pct}%"></div></div>` : ''}
                    </td>
                    <td class="px-4 py-3.5 text-center text-xs text-slate-500">${c.expires_at ? fmtDate(c.expires_at) : 'Không giới hạn'}</td>
                    <td class="px-4 py-3.5 text-center">
                      ${isExpired
                        ? '<span class="px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700">Hết hạn</span>'
                        : activeBadge(c.active)}
                    </td>
                    <td class="px-5 py-3.5 text-right whitespace-nowrap">
                      <button type="button" data-cp-toggle="${c.id}" class="px-2.5 py-1 rounded-lg text-xs font-semibold ${c.active ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'} mr-1">${c.active ? 'Tạm dừng' : 'Kích hoạt'}</button>
                      <button type="button" data-cp-edit="${c.id}" class="px-2.5 py-1 rounded-lg text-xs font-semibold text-indigo-600 hover:bg-indigo-50 mr-1">Sửa</button>
                      <button type="button" data-cp-del="${c.id}" class="px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50">Xóa</button>
                    </td>
                  </tr>
                `;
              }).join('') : `
                <tr><td colspan="6" class="px-5 py-12 text-center text-slate-500">Chưa có mã giảm giá nào.</td></tr>
              `}
            </tbody>
          </table>
        </div>
        ${renderPagination(res.meta, loadCoupons)}
      </div>
    </div>
  `;

  $('#cp-q').addEventListener('input', debounce((e) => { f.q = e.target.value.trim(); loadCoupons(1); }, 300));
  $('#cp-status').addEventListener('change', (e) => { f.status = e.target.value; loadCoupons(1); });
  $('#cp-add').onclick = () => openCouponModal(null);
  bindPagination(loadCoupons);

  $$('[data-cp-edit]').forEach(btn => {
    btn.onclick = () => {
      const c = coupons.find(x => x.id === Number(btn.dataset.cpEdit));
      if (c) openCouponModal(c);
    };
  });
  $$('[data-cp-toggle]').forEach(btn => {
    btn.onclick = async () => {
      try {
        const resp = await api(`/admin/coupons/${btn.dataset.cpToggle}/toggle`, { method: 'PATCH' });
        showToast(resp.message || 'Đã cập nhật trạng thái coupon');
        loadCoupons(currentPage);
      } catch (err) {
        showToast(errMsg(err), 'error');
      }
    };
  });
  $$('[data-cp-del]').forEach(btn => {
    btn.onclick = async () => {
      const c = coupons.find(x => x.id === Number(btn.dataset.cpDel));
      const ok = await confirmDialog({
        title: 'Xóa mã giảm giá?',
        message: `Bạn có chắc muốn xóa vĩnh viễn mã "${c?.code || ''}"?`,
        confirmText: 'Xóa coupon',
        danger: true,
      });
      if (!ok) return;
      try {
        await api(`/admin/coupons/${btn.dataset.cpDel}`, { method: 'DELETE' });
        showToast('Đã xóa mã giảm giá');
        loadCoupons(currentPage);
      } catch (err) {
        showToast(errMsg(err), 'error');
      }
    };
  });
}

function toLocalDatetimeInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function openCouponModal(c = null) {
  const isEdit = !!c;
  openModal(`
    <form id="cp-modal-form">
      <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 class="text-base font-bold text-slate-900">${isEdit ? 'Chỉnh sửa mã giảm giá' : 'Tạo mã giảm giá mới'}</h3>
        <button type="button" onclick="closeModal()" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>
      <div class="p-6 space-y-4 text-sm">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Mã Coupon <span class="text-rose-500">*</span></label>
            <input name="code" required value="${esc(c?.code || '')}" placeholder="VD: SALE20" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 uppercase font-mono focus:border-indigo-500 outline-none">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Loại giảm giá <span class="text-rose-500">*</span></label>
            <select id="cp-type" name="type" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 bg-white focus:border-indigo-500 outline-none">
              <option value="percent" ${c?.type === 'percent' ? 'selected' : ''}>Phần trăm (%)</option>
              <option value="fixed" ${c?.type === 'fixed' ? 'selected' : ''}>Số tiền cố định (VND)</option>
              <option value="shipping" ${c?.type === 'shipping' ? 'selected' : ''}>Miễn phí vận chuyển</option>
            </select>
          </div>
          <div class="sm:col-span-2">
            <label class="block text-xs font-semibold text-slate-700 mb-1">Mô tả hiển thị <span class="text-rose-500">*</span></label>
            <input name="label" required value="${esc(c?.label || '')}" placeholder="VD: Giảm 500.000 ₫ cho đơn từ 2.500.000 ₫" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 focus:border-indigo-500 outline-none">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Giá trị giảm</label>
            <input id="cp-value" name="value" type="number" min="0" step="0.01" value="${esc(c?.value ?? '')}" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 tabular-nums focus:border-indigo-500 outline-none">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Đơn tối thiểu (VND)</label>
            <input name="min_spend" type="number" min="0" step="0.01" value="${esc(c?.min_spend ?? 0)}" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 tabular-nums focus:border-indigo-500 outline-none">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Giới hạn lượt dùng</label>
            <input name="usage_limit" type="number" min="1" value="${esc(c?.usage_limit ?? '')}" placeholder="Không giới hạn" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 tabular-nums focus:border-indigo-500 outline-none">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Ngày hết hạn</label>
            <input name="expires_at" type="datetime-local" value="${esc(toLocalDatetimeInput(c?.expires_at))}" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-indigo-500 outline-none">
          </div>
        </div>
        <label class="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" name="active" ${!isEdit || c?.active ? 'checked' : ''} class="rounded text-indigo-600 focus:ring-indigo-500">
          <span class="text-xs font-medium text-slate-700">Kích hoạt ngay</span>
        </label>
      </div>
      <div class="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-2.5">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50">Hủy</button>
        <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-semibold text-white">Lưu coupon</button>
      </div>
    </form>
  `, 'max-w-lg');

  const syncType = () => {
    const isShip = $('#cp-type').value === 'shipping';
    $('#cp-value').disabled = isShip;
    if (isShip) $('#cp-value').value = 0;
  };
  $('#cp-type').onchange = syncType;
  syncType();

  $('#cp-modal-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const expires = fd.get('expires_at');
    const payload = {
      code: fd.get('code').trim().toUpperCase(),
      label: fd.get('label').trim(),
      type: fd.get('type'),
      value: fd.get('value') || 0,
      min_spend: fd.get('min_spend') || 0,
      usage_limit: fd.get('usage_limit') || null,
      expires_at: expires ? new Date(expires).toISOString() : null,
      active: fd.has('active'),
    };
    try {
      await api(isEdit ? `/admin/coupons/${c.id}` : '/admin/coupons', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
      closeModal();
      showToast(isEdit ? 'Đã cập nhật coupon' : 'Đã tạo coupon mới');
      loadCoupons(currentPage);
    } catch (err) {
      showToast(errMsg(err), 'error');
    }
  };
}

/* ============================================================================
 * 5. USERS
 * ========================================================================== */
async function loadUsers(p = 1) {
  currentPage = p;
  const f = state.usersFilter;
  const qs = new URLSearchParams({ per_page: '20', page: String(p) });
  if (f.q) qs.set('q', f.q);
  if (f.role) qs.set('role', f.role);

  const res = await api(`/admin/users?${qs.toString()}`);
  const users = res.data || [];

  $('#panel').innerHTML = `
    <div class="space-y-4">
      <div class="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center gap-3">
        <div class="relative flex-1 max-w-md">
          <svg class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          <input id="us-q" type="text" value="${esc(f.q)}" placeholder="Tìm tên, email, số điện thoại..." class="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 outline-none">
        </div>
        <select id="us-role" class="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:border-indigo-500 outline-none">
          <option value="" ${f.role === '' ? 'selected' : ''}>Tất cả vai trò</option>
          <option value="admin" ${f.role === 'admin' ? 'selected' : ''}>Quản trị viên</option>
          <option value="user" ${f.role === 'user' ? 'selected' : ''}>Khách hàng</option>
        </select>
      </div>

      <div class="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full text-sm">
            <thead class="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
              <tr>
                <th class="px-5 py-3 text-left font-semibold">Tài khoản</th>
                <th class="px-4 py-3 text-left font-semibold">Điện thoại</th>
                <th class="px-4 py-3 text-center font-semibold">Đơn hàng</th>
                <th class="px-4 py-3 text-right font-semibold">Tổng chi tiêu</th>
                <th class="px-4 py-3 text-center font-semibold">Ngày tham gia</th>
                <th class="px-5 py-3 text-right font-semibold">Vai trò</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${users.length ? users.map(u => {
                const isSelf = u.id === window.AUTH_USER_ID;
                const init = (u.name || 'U').trim().slice(0, 2).toUpperCase();
                return `
                  <tr class="hover:bg-slate-50/80 transition-colors">
                    <td class="px-5 py-3.5">
                      <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style="background:${esc(u.avatar_color || '#4f46e5')}">${esc(init)}</div>
                        <div>
                          <div class="font-semibold text-slate-900 flex items-center gap-1.5">
                            <span>${esc(u.name)}</span>
                            ${isSelf ? '<span class="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-semibold">Bạn</span>' : ''}
                          </div>
                          <div class="text-xs text-slate-500">${esc(u.email)}</div>
                        </div>
                      </div>
                    </td>
                    <td class="px-4 py-3.5 text-slate-600">${esc(u.phone || '—')}</td>
                    <td class="px-4 py-3.5 text-center"><span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold tabular-nums">${u.orders_count || 0}</span></td>
                    <td class="px-4 py-3.5 text-right font-semibold text-slate-900 tabular-nums">${fmt(u.orders_sum_total || 0)}</td>
                    <td class="px-4 py-3.5 text-center text-xs text-slate-500">${fmtShortDate(u.joined_at || u.created_at)}</td>
                    <td class="px-5 py-3.5 text-right">
                      <select data-user-role="${u.id}" data-user-name="${esc(u.name)}" data-prev-role="${u.is_admin ? 'admin' : 'user'}" ${isSelf ? 'disabled' : ''} class="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold bg-white disabled:bg-slate-100 disabled:text-slate-400 focus:border-indigo-500 outline-none">
                        <option value="user" ${u.is_admin ? '' : 'selected'}>Khách hàng</option>
                        <option value="admin" ${u.is_admin ? 'selected' : ''}>Quản trị viên</option>
                      </select>
                    </td>
                  </tr>
                `;
              }).join('') : `
                <tr><td colspan="6" class="px-5 py-12 text-center text-slate-500">Chưa có tài khoản nào.</td></tr>
              `}
            </tbody>
          </table>
        </div>
        ${renderPagination(res.meta, loadUsers)}
      </div>
    </div>
  `;

  $('#us-q').addEventListener('input', debounce((e) => { f.q = e.target.value.trim(); loadUsers(1); }, 300));
  $('#us-role').addEventListener('change', (e) => { f.role = e.target.value; loadUsers(1); });
  bindPagination(loadUsers);

  $$('[data-user-role]').forEach(sel => {
    sel.onchange = async () => {
      const nextRole = sel.value;
      const prevRole = sel.dataset.prevRole;
      const ok = await confirmDialog({
        title: 'Thay đổi quyền tài khoản?',
        message: `Cập nhật vai trò của "${sel.dataset.userName}" thành ${nextRole === 'admin' ? 'Quản trị viên' : 'Khách hàng'}?`,
        confirmText: 'Cập nhật quyền',
      });
      if (!ok) { sel.value = prevRole; return; }
      try {
        await api(`/admin/users/${sel.dataset.userRole}/role`, {
          method: 'PATCH',
          body: JSON.stringify({ role: nextRole }),
        });
        sel.dataset.prevRole = nextRole;
        showToast('Đã cập nhật vai trò tài khoản');
      } catch (err) {
        sel.value = prevRole;
        showToast(errMsg(err), 'error');
      }
    };
  });
}

/* ============================================================================
 * 6. TRASH & RESTORE HUB
 * ========================================================================== */
async function loadTrash(p = 1) {
  currentPage = p;
  const sub = trashSubTab;
  const res = await api(`/admin/${sub}/trash?per_page=12&page=${p}`);
  const items = res.data || [];
  const counts = state.trashCounts;

  $('#panel').innerHTML = `
    <div class="space-y-4">
      {{-- Info & Sub-tabs Banner --}}
      <div class="bg-white border border-rose-200/80 rounded-2xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="flex items-start gap-3.5">
          <div class="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
          </div>
          <div>
            <h2 class="text-base font-bold text-slate-900">Thùng rác & Khôi phục dữ liệu</h2>
            <p class="text-xs text-slate-500 mt-0.5">Các sản phẩm, thương hiệu và danh mục đã xóa mềm được lưu giữ tại đây. Bạn có thể khôi phục hoặc xóa vĩnh viễn.</p>
          </div>
        </div>
        <div class="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 shrink-0">
          <button type="button" data-trash-sub="products" class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${sub === 'products' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
            <span>Sản phẩm</span>
            <span id="trash-sub-products-count" class="px-1.5 py-0.5 rounded-full text-[10px] bg-rose-100 text-rose-700 tabular-nums">${counts.productsTrash ?? 0}</span>
          </button>
          <button type="button" data-trash-sub="brands" class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${sub === 'brands' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
            <span>Thương hiệu</span>
            <span id="trash-sub-brands-count" class="px-1.5 py-0.5 rounded-full text-[10px] bg-rose-100 text-rose-700 tabular-nums">${counts.brandsTrash ?? 0}</span>
          </button>
          <button type="button" data-trash-sub="categories" class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${sub === 'categories' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
            <span>Danh mục</span>
            <span id="trash-sub-categories-count" class="px-1.5 py-0.5 rounded-full text-[10px] bg-rose-100 text-rose-700 tabular-nums">${counts.categoriesTrash ?? 0}</span>
          </button>
        </div>
      </div>

      {{-- Trashed Items Table --}}
      <div class="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div class="overflow-x-auto">
          ${sub === 'products' ? renderTrashProductsTable(items) : renderTrashTaxonomyTable(sub, items)}
        </div>
        ${renderPagination(res.meta, loadTrash)}
      </div>
    </div>
  `;

  $$('[data-trash-sub]').forEach(btn => {
    btn.onclick = () => {
      trashSubTab = btn.dataset.trashSub;
      syncTabUI();
      loadTrash(1);
    };
  });
  bindPagination(loadTrash);

  $$('[data-restore-id]').forEach(btn => {
    btn.onclick = async () => {
      const id = btn.dataset.restoreId;
      try {
        await api(`/admin/${sub}/${id}/restore`, { method: 'PATCH' });
        showToast('Đã khôi phục dữ liệu thành công');
        state.brandsOptions = []; state.categoriesOptions = [];
        refreshSidebarBadges();
        loadTrash(currentPage);
      } catch (err) {
        showToast(errMsg(err), 'error');
      }
    };
  });

  $$('[data-force-id]').forEach(btn => {
    btn.onclick = async () => {
      const id = btn.dataset.forceId;
      const name = btn.dataset.forceName;
      const ok = await confirmDialog({
        title: 'Xóa vĩnh viễn khỏi hệ thống?',
        message: `Hành động này sẽ xóa hoàn toàn "${name}"${sub === 'products' ? ' cùng toàn bộ ảnh và biến thể SKU' : ''} và KHÔNG THỂ khôi phục.`,
        confirmText: 'Xóa vĩnh viễn',
        danger: true,
      });
      if (!ok) return;
      try {
        await api(`/admin/${sub}/${id}/force`, { method: 'DELETE' });
        showToast('Đã xóa vĩnh viễn');
        refreshSidebarBadges();
        loadTrash(currentPage);
      } catch (err) {
        showToast(errMsg(err), 'error');
      }
    };
  });
}

function renderTrashProductsTable(items) {
  return `
    <table class="min-w-full text-sm">
      <thead class="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
        <tr>
          <th class="px-5 py-3 text-left font-semibold">Sản phẩm</th>
          <th class="px-4 py-3 text-left font-semibold">SKU / Giá</th>
          <th class="px-4 py-3 text-center font-semibold">Biến thể</th>
          <th class="px-4 py-3 text-center font-semibold">Ngày xóa</th>
          <th class="px-5 py-3 text-right font-semibold">Khôi phục / Xóa</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100">
        ${items.length ? items.map(p => `
          <tr class="hover:bg-slate-50/70 transition-colors">
            <td class="px-5 py-3.5">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                  ${p.image ? `<img src="${esc(p.image)}" class="w-full h-full object-cover opacity-75">` : `<span class="text-xs text-slate-400">—</span>`}
                </div>
                <div>
                  <div class="font-semibold text-slate-900">${esc(p.name)}</div>
                  <div class="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                    <span>${esc(p.brand?.name || '—')}</span>
                    ${p.brand?.deleted_at ? '<span class="px-1.5 py-0.2 rounded bg-rose-100 text-rose-700 text-[10px]">Brand đã xóa</span>' : ''}
                    <span class="text-slate-300">•</span>
                    <span>${esc(p.category?.name || '—')}</span>
                    ${p.category?.deleted_at ? '<span class="px-1.5 py-0.2 rounded bg-rose-100 text-rose-700 text-[10px]">DM đã xóa</span>' : ''}
                  </div>
                </div>
              </div>
            </td>
            <td class="px-4 py-3.5">
              <div class="font-mono text-xs text-slate-700">${esc(p.sku || '—')}</div>
              <div class="text-xs font-semibold text-slate-900 tabular-nums mt-0.5">${fmt(p.sale_price || p.price)}</div>
            </td>
            <td class="px-4 py-3.5 text-center"><span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold tabular-nums">${p.variants?.length ?? 1} SKU</span></td>
            <td class="px-4 py-3.5 text-center text-xs text-slate-500">${fmtDate(p.deleted_at)}</td>
            <td class="px-5 py-3.5 text-right whitespace-nowrap">
              <button type="button" data-restore-id="${p.id}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold mr-1.5 transition-colors">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"/></svg>
                <span>Khôi phục</span>
              </button>
              <button type="button" data-force-id="${p.id}" data-force-name="${esc(p.name)}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold transition-colors">
                Xóa vĩnh viễn
              </button>
            </td>
          </tr>
        `).join('') : `
          <tr><td colspan="5" class="px-5 py-14 text-center text-slate-500">Không có sản phẩm nào trong thùng rác.</td></tr>
        `}
      </tbody>
    </table>
  `;
}

function renderTrashTaxonomyTable(sub, items) {
  const label = sub === 'brands' ? 'Thương hiệu' : 'Danh mục';
  return `
    <table class="min-w-full text-sm">
      <thead class="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
        <tr>
          <th class="px-5 py-3 text-left font-semibold">${label}</th>
          <th class="px-4 py-3 text-left font-semibold">Slug</th>
          <th class="px-4 py-3 text-center font-semibold">SP liên kết</th>
          <th class="px-4 py-3 text-center font-semibold">Ngày xóa</th>
          <th class="px-5 py-3 text-right font-semibold">Khôi phục / Xóa</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100">
        ${items.length ? items.map(item => `
          <tr class="hover:bg-slate-50/70 transition-colors">
            <td class="px-5 py-3.5 font-semibold text-slate-900">${esc(item.name)}</td>
            <td class="px-4 py-3.5"><span class="font-mono text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">${esc(item.slug)}</span></td>
            <td class="px-4 py-3.5 text-center">
              <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold ${(item.products_count || 0) > 0 ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'} tabular-nums">${item.products_count ?? 0}</span>
            </td>
            <td class="px-4 py-3.5 text-center text-xs text-slate-500">${fmtDate(item.deleted_at)}</td>
            <td class="px-5 py-3.5 text-right whitespace-nowrap">
              <button type="button" data-restore-id="${item.id}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold mr-1.5 transition-colors">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"/></svg>
                <span>Khôi phục</span>
              </button>
              <button type="button" data-force-id="${item.id}" data-force-name="${esc(item.name)}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold transition-colors">
                Xóa vĩnh viễn
              </button>
            </td>
          </tr>
        `).join('') : `
          <tr><td colspan="5" class="px-5 py-14 text-center text-slate-500">Không có ${label.toLowerCase()} nào trong thùng rác.</td></tr>
        `}
      </tbody>
    </table>
  `;
}

syncTabUI();
load(1);
</script>
@endpush
