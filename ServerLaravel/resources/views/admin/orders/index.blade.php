@extends('layouts.admin')
@section('title', 'Quản lý đơn hàng — CCQ Admin')

@section('header-left')
    <div class="flex items-center gap-3">
        <h1 class="text-lg font-bold text-slate-900 tracking-tight">Quản lý đơn hàng</h1>
        <span id="orders-total-pill" class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 tabular-nums">—</span>
    </div>
@endsection

@section('header-actions')
    <a href="/admin" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50">
        ← Tổng quan
    </a>
@endsection

@section('content')
<div class="space-y-4">
    {{-- Status Quick Pills + Search --}}
    <div class="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs space-y-3">
        <div class="flex flex-wrap items-center gap-1.5" id="status-pills">
            <button type="button" data-status="" class="st-pill px-3 py-1.5 rounded-xl text-xs font-semibold transition-all">Tất cả</button>
            <button type="button" data-status="pending" class="st-pill px-3 py-1.5 rounded-xl text-xs font-semibold transition-all">Chờ xác nhận</button>
            <button type="button" data-status="confirmed" class="st-pill px-3 py-1.5 rounded-xl text-xs font-semibold transition-all">Đã xác nhận</button>
            <button type="button" data-status="shipping" class="st-pill px-3 py-1.5 rounded-xl text-xs font-semibold transition-all">Đang giao</button>
            <button type="button" data-status="delivered" class="st-pill px-3 py-1.5 rounded-xl text-xs font-semibold transition-all">Đã giao</button>
            <button type="button" data-status="cancelled" class="st-pill px-3 py-1.5 rounded-xl text-xs font-semibold transition-all">Đã hủy</button>
        </div>

        <form id="filter-form" class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-2 border-t border-slate-100">
            <div class="relative sm:col-span-6">
                <svg class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                <input id="o-q" name="q" placeholder="Tìm theo mã đơn, tên khách, email..." class="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 outline-none">
            </div>
            <select id="o-sort" name="sort" class="sm:col-span-4 rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:border-indigo-500 outline-none">
                <option value="latest">Mới nhất trước</option>
                <option value="oldest">Cũ nhất trước</option>
                <option value="total_desc">Tổng tiền giảm dần</option>
                <option value="total_asc">Tổng tiền tăng dần</option>
            </select>
            <button type="submit" class="sm:col-span-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 transition-colors">Tìm kiếm</button>
        </form>
    </div>

    {{-- Orders Table --}}
    <div class="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div class="overflow-x-auto">
            <table class="min-w-full text-sm">
                <thead class="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                    <tr>
                        <th class="px-5 py-3 text-left font-semibold">Mã đơn</th>
                        <th class="px-4 py-3 text-left font-semibold">Khách hàng</th>
                        <th class="px-4 py-3 text-center font-semibold">Sản phẩm</th>
                        <th class="px-4 py-3 text-left font-semibold">Thanh toán / Giao nhận</th>
                        <th class="px-4 py-3 text-center font-semibold">Trạng thái</th>
                        <th class="px-4 py-3 text-right font-semibold">Tổng cộng</th>
                        <th class="px-5 py-3 text-right font-semibold"></th>
                    </tr>
                </thead>
                <tbody id="rows" class="divide-y divide-slate-100">
                    <tr><td colspan="7" class="px-5 py-12 text-center text-slate-400">Đang tải danh sách đơn hàng...</td></tr>
                </tbody>
            </table>
        </div>
        <div id="pagination"></div>
    </div>
</div>
@endsection

@push('scripts')
<script>
const params = new URLSearchParams(location.search);
let currentStatus = params.get('status') || '';
let currentPage = 1;

function syncStatusPills() {
  $$('.st-pill').forEach(btn => {
    const active = btn.dataset.status === currentStatus;
    btn.className = active
      ? 'st-pill px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 text-white shadow-xs'
      : 'st-pill px-3.5 py-1.5 rounded-xl text-xs font-medium bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900';
  });
}

$$('.st-pill').forEach(btn => {
  btn.onclick = () => {
    currentStatus = btn.dataset.status;
    const u = new URL(location.href);
    if (currentStatus) u.searchParams.set('status', currentStatus);
    else u.searchParams.delete('status');
    history.replaceState(null, '', u);
    syncStatusPills();
    load(1);
  };
});

function renderPagination(meta) {
  const wrap = $('#pagination');
  if (!meta || (meta.last_page || 1) <= 1) { wrap.innerHTML = ''; return; }
  const cur = meta.current_page || 1;
  const last = meta.last_page || 1;
  const pages = [];
  for (let i = 1; i <= last; i++) {
    if (i === 1 || i === last || Math.abs(i - cur) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== '...') pages.push('...');
  }
  wrap.innerHTML = `
    <div class="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
      <div>Hiển thị <strong class="text-slate-700">${meta.from || 0}–${meta.to || 0}</strong> trên tổng <strong class="text-slate-700 tabular-nums">${meta.total || 0}</strong> đơn</div>
      <div class="flex items-center gap-1 flex-wrap">
        <button type="button" data-pg="${cur - 1}" ${cur <= 1 ? 'disabled' : ''} class="pg-btn px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40">Trước</button>
        ${pages.map(p => p === '...'
          ? '<span class="px-2 text-slate-400">…</span>'
          : `<button type="button" data-pg="${p}" class="pg-btn px-3 py-1.5 rounded-lg border text-xs font-semibold tabular-nums ${p === cur ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}">${p}</button>`
        ).join('')}
        <button type="button" data-pg="${cur + 1}" ${cur >= last ? 'disabled' : ''} class="pg-btn px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40">Sau</button>
      </div>
    </div>`;
  $$('.pg-btn', wrap).forEach(b => b.onclick = () => load(Number(b.dataset.pg)));
}

async function load(p = 1) {
  currentPage = p;
  const qs = new URLSearchParams({ page: String(p), per_page: '15' });
  const q = $('#o-q').value.trim();
  const sort = $('#o-sort').value;
  if (q) qs.set('q', q);
  if (sort) qs.set('sort', sort);
  if (currentStatus) qs.set('status', currentStatus);

  try {
    const res = await api('/admin/orders?' + qs.toString());
    const orders = res.data || [];
    $('#orders-total-pill').textContent = `${res.meta?.total ?? orders.length} đơn`;

    $('#rows').innerHTML = orders.length ? orders.map(o => `
      <tr class="hover:bg-slate-50/80 transition-colors cursor-pointer" onclick="location.href='/admin/orders/${o.id}'">
        <td class="px-5 py-3.5">
          <div class="font-mono text-xs font-bold text-slate-900">${esc(o.code)}</div>
          <div class="text-[11px] text-slate-400 mt-0.5">${fmtDate(o.created_at)}</div>
        </td>
        <td class="px-4 py-3.5">
          <div class="font-medium text-slate-900">${esc(o.customer_name)}</div>
          <div class="text-xs text-slate-500">${esc(o.customer_email)}</div>
        </td>
        <td class="px-4 py-3.5 text-center">
          <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold tabular-nums">${o.items_count ?? 0} SP</span>
        </td>
        <td class="px-4 py-3.5 text-xs text-slate-600">
          <div class="font-medium text-slate-800">${esc(o.payment_label || 'Thanh toán khi nhận')}</div>
          <div class="text-slate-400 mt-0.5">${esc(o.shipping_method || 'Tiêu chuẩn')}</div>
        </td>
        <td class="px-4 py-3.5 text-center">${orderStatusBadge(o.status)}</td>
        <td class="px-4 py-3.5 text-right font-bold text-slate-900 tabular-nums">${fmt(o.total)}</td>
        <td class="px-5 py-3.5 text-right" onclick="event.stopPropagation()">
          <a href="/admin/orders/${o.id}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition-colors">
            <span>Chi tiết</span>
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
          </a>
        </td>
      </tr>
    `).join('') : `
      <tr><td colspan="7" class="px-5 py-12 text-center text-slate-500">Không tìm thấy đơn hàng nào.</td></tr>
    `;
    renderPagination(res.meta);
  } catch (e) {
    showToast(errMsg(e), 'error');
  }
}

$('#filter-form').addEventListener('submit', (e) => { e.preventDefault(); load(1); });
$('#o-sort').addEventListener('change', () => load(1));
syncStatusPills();
load(1);
</script>
@endpush
