@extends('layouts.admin')
@section('title', 'Dashboard — CCQ Admin')

@section('header-left')
    <div class="flex items-center gap-2.5">
        <h1 class="text-lg font-bold text-slate-900 tracking-tight">Tổng quan hệ thống</h1>
        <span class="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20">Live</span>
    </div>
@endsection

@section('header-actions')
    <a href="/admin/shop?tab=trash" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
        <svg class="w-4 h-4 text-rose-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
        <span class="hidden sm:inline">Thùng rác</span>
        <span id="dash-header-trash" class="hidden px-1.5 py-0.5 text-[11px] rounded-full bg-rose-100 text-rose-700 font-semibold tabular-nums">0</span>
    </a>
    <a href="/admin/shop?tab=products" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-sm shadow-indigo-600/20 transition-colors">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
        <span>Quản lý Catalog</span>
    </a>
@endsection

@section('content')
<div class="space-y-6">
    {{-- KPI Grid --}}
    <div id="stats" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        @for($i = 0; $i < 5; $i++)
            <div class="bg-white border border-slate-200/80 rounded-2xl p-5 animate-pulse">
                <div class="h-3 w-24 bg-slate-200 rounded mb-3"></div>
                <div class="h-7 w-32 bg-slate-200 rounded mb-2"></div>
                <div class="h-3 w-20 bg-slate-100 rounded"></div>
            </div>
        @endfor
    </div>

    {{-- Main Split --}}
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {{-- Recent Orders --}}
        <div class="xl:col-span-8 bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                <div>
                    <h2 class="text-base font-semibold text-slate-900">Đơn hàng gần đây</h2>
                    <p class="text-xs text-slate-500 mt-0.5">8 đơn hàng mới nhất trên toàn hệ thống</p>
                </div>
                <a href="/admin/orders" class="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors">
                    <span>Xem tất cả</span>
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
                </a>
            </div>
            <div class="overflow-x-auto">
                <table class="min-w-full text-sm">
                    <thead class="bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-100">
                        <tr>
                            <th class="px-5 py-3 text-left font-semibold">Mã đơn</th>
                            <th class="px-5 py-3 text-left font-semibold">Khách hàng</th>
                            <th class="px-5 py-3 text-center font-semibold">Sản phẩm</th>
                            <th class="px-5 py-3 text-center font-semibold">Trạng thái</th>
                            <th class="px-5 py-3 text-right font-semibold">Tổng tiền</th>
                            <th class="px-5 py-3 text-right font-semibold"></th>
                        </tr>
                    </thead>
                    <tbody id="recent" class="divide-y divide-slate-100">
                        <tr><td colspan="6" class="px-5 py-10 text-center text-slate-400">Đang tải dữ liệu...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        {{-- Right Action & Status Center --}}
        <div class="xl:col-span-4 space-y-5">
            {{-- Quick Shortcuts --}}
            <div class="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-5">
                <h2 class="text-base font-semibold text-slate-900">Điều hướng nhanh</h2>
                <p class="text-xs text-slate-500 mt-0.5 mb-4">Truy cập nhanh các khu vực quản trị chính</p>
                <div class="grid grid-cols-1 gap-2.5">
                    <a href="/admin/shop?tab=products" class="flex items-center justify-between p-3 rounded-xl border border-slate-200/80 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all group">
                        <div class="flex items-center gap-3">
                            <div class="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
                            </div>
                            <div>
                                <div class="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">Sản phẩm & Biến thể SKU</div>
                                <div class="text-xs text-slate-500">Chỉnh sửa giá, kho và cấu hình SKU</div>
                            </div>
                        </div>
                        <svg class="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
                    </a>

                    <a href="/admin/orders?status=pending" class="flex items-center justify-between p-3 rounded-xl border border-slate-200/80 hover:border-amber-300 hover:bg-amber-50/40 transition-all group">
                        <div class="flex items-center gap-3">
                            <div class="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                            </div>
                            <div>
                                <div class="text-sm font-semibold text-slate-900 group-hover:text-amber-700">Đơn hàng chờ xác nhận</div>
                                <div id="quick-pending-sub" class="text-xs text-slate-500">Kiểm tra & duyệt đơn mới</div>
                            </div>
                        </div>
                        <svg class="w-4 h-4 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
                    </a>

                    <a href="/admin/shop?tab=trash" class="flex items-center justify-between p-3 rounded-xl border border-slate-200/80 hover:border-rose-300 hover:bg-rose-50/40 transition-all group">
                        <div class="flex items-center gap-3">
                            <div class="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                            </div>
                            <div>
                                <div class="text-sm font-semibold text-slate-900 group-hover:text-rose-700">Thùng rác & Khôi phục</div>
                                <div id="quick-trash-sub" class="text-xs text-slate-500">Khôi phục hoặc xóa vĩnh viễn dữ liệu</div>
                            </div>
                        </div>
                        <svg class="w-4 h-4 text-slate-400 group-hover:text-rose-600 group-hover:translate-x-0.5 transition-all" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
                    </a>

                    <a href="/admin/shop?tab=coupons" class="flex items-center justify-between p-3 rounded-xl border border-slate-200/80 hover:border-emerald-300 hover:bg-emerald-50/40 transition-all group">
                        <div class="flex items-center gap-3">
                            <div class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"/></svg>
                            </div>
                            <div>
                                <div class="text-sm font-semibold text-slate-900 group-hover:text-emerald-700">Khuyến mãi & Coupons</div>
                                <div class="text-xs text-slate-500">Tạo mã giảm giá & theo dõi lượt dùng</div>
                            </div>
                        </div>
                        <svg class="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
                    </a>
                </div>
            </div>

            {{-- Catalog Summary Card --}}
            <div class="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-5 shadow-sm">
                <div class="text-xs font-semibold uppercase tracking-wider text-slate-400">Cơ cấu Catalog</div>
                <div id="catalog-summary" class="mt-3 space-y-2.5 text-sm">
                    <div class="text-slate-400 text-xs">Đang đồng bộ...</div>
                </div>
            </div>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
window.addEventListener('admin:badges-updated', (e) => {
  const { trashTotal, productsTrash, brandsTrash, categoriesTrash } = e.detail;
  const headerBadge = $('#dash-header-trash');
  if (headerBadge) {
    headerBadge.textContent = trashTotal;
    headerBadge.classList.toggle('hidden', trashTotal === 0);
  }
  const quickTrashSub = $('#quick-trash-sub');
  if (quickTrashSub) {
    quickTrashSub.textContent = trashTotal > 0
      ? `${productsTrash} SP · ${brandsTrash} Brand · ${categoriesTrash} Danh mục đang trong thùng rác`
      : 'Thùng rác hiện đang trống';
  }
});

(async () => {
  try {
    const res = await api('/admin/dashboard');
    const d = res.data;
    const s = d.stats;

    const cards = [
      {
        title: 'Doanh thu hợp lệ',
        value: fmt(s.revenue),
        sub: 'Không tính đơn đã hủy',
        iconBg: 'bg-emerald-50 text-emerald-600',
        icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>',
        href: '/admin/orders',
      },
      {
        title: 'Tổng đơn hàng',
        value: fmtNum(s.orders),
        sub: s.pending_orders > 0 ? `${fmtNum(s.pending_orders)} đơn đang chờ xác nhận` : 'Không có đơn chờ xử lý',
        subCls: s.pending_orders > 0 ? 'text-amber-600 font-semibold' : 'text-slate-500',
        iconBg: 'bg-amber-50 text-amber-600',
        icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>',
        href: '/admin/orders',
      },
      {
        title: 'Sản phẩm & SKU',
        value: fmtNum(s.products),
        sub: `${fmtNum(s.skus)} biến thể SKU đang quản lý`,
        iconBg: 'bg-indigo-50 text-indigo-600',
        icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>',
        href: '/admin/shop?tab=products',
      },
      {
        title: 'Thương hiệu / Danh mục',
        value: `${fmtNum(s.brands)} / ${fmtNum(s.categories)}`,
        sub: 'Nhãn hàng & phân loại sản phẩm',
        iconBg: 'bg-sky-50 text-sky-600',
        icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/>',
        href: '/admin/shop?tab=brands',
      },
      {
        title: 'Tài khoản & Coupon',
        value: fmtNum(s.users),
        sub: `${fmtNum(s.coupons)} mã khuyến mãi`,
        iconBg: 'bg-violet-50 text-violet-600',
        icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>',
        href: '/admin/shop?tab=users',
      },
    ];

    $('#stats').innerHTML = cards.map(c => `
      <a href="${c.href}" class="group bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between">
        <div class="flex items-start justify-between gap-3">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">${esc(c.title)}</div>
          <div class="w-9 h-9 rounded-xl ${c.iconBg} flex items-center justify-center shrink-0">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">${c.icon}</svg>
          </div>
        </div>
        <div class="mt-3">
          <div class="text-2xl font-bold text-slate-900 tabular-nums tracking-tight">${esc(c.value)}</div>
          <div class="mt-1 text-xs ${c.subCls || 'text-slate-500'}">${esc(c.sub)}</div>
        </div>
      </a>
    `).join('');

    if ($('#quick-pending-sub')) {
      $('#quick-pending-sub').textContent = s.pending_orders > 0
        ? `${fmtNum(s.pending_orders)} đơn hàng đang chờ bạn xác nhận`
        : 'Hiện không có đơn hàng chờ duyệt';
    }

    $('#catalog-summary').innerHTML = [
      ['Sản phẩm đang hoạt động', fmtNum(s.products)],
      ['Biến thể SKU', fmtNum(s.skus)],
      ['Thương hiệu', fmtNum(s.brands)],
      ['Danh mục', fmtNum(s.categories)],
      ['Mã giảm giá', fmtNum(s.coupons)],
    ].map(([k, v]) => `
      <div class="flex items-center justify-between py-1.5 border-b border-slate-700/60 last:border-0">
        <span class="text-slate-300">${k}</span>
        <span class="font-semibold text-white tabular-nums">${v}</span>
      </div>
    `).join('');

    const orders = d.recent_orders || [];
    $('#recent').innerHTML = orders.length ? orders.map(o => `
      <tr class="hover:bg-slate-50/80 transition-colors cursor-pointer" onclick="location.href='/admin/orders/${o.id}'">
        <td class="px-5 py-3.5">
          <div class="font-semibold text-slate-900 font-mono text-xs">${esc(o.code)}</div>
          <div class="text-[11px] text-slate-400 mt-0.5">${fmtDate(o.created_at)}</div>
        </td>
        <td class="px-5 py-3.5">
          <div class="font-medium text-slate-900">${esc(o.customer_name || o.user?.name || 'Khách lẻ')}</div>
          <div class="text-xs text-slate-500">${esc(o.customer_email || o.user?.email || '')}</div>
        </td>
        <td class="px-5 py-3.5 text-center">
          <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium tabular-nums">${o.items_count ?? 0} SP</span>
        </td>
        <td class="px-5 py-3.5 text-center">${orderStatusBadge(o.status)}</td>
        <td class="px-5 py-3.5 text-right font-semibold text-slate-900 tabular-nums">${fmt(o.total)}</td>
        <td class="px-5 py-3.5 text-right">
          <a href="/admin/orders/${o.id}" onclick="event.stopPropagation()" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-indigo-600 hover:bg-indigo-50">
            Chi tiết
          </a>
        </td>
      </tr>
    `).join('') : `
      <tr><td colspan="6" class="px-5 py-12 text-center text-slate-500">Chưa có đơn hàng nào.</td></tr>
    `;
  } catch (e) {
    showToast(errMsg(e), 'error');
  }
})();
</script>
@endpush
