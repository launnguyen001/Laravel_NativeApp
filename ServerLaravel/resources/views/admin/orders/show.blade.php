@extends('layouts.admin')
@section('title', 'Chi tiết đơn hàng — CCQ Admin')

@section('header-left')
    <div class="flex items-center gap-3">
        <a href="/admin/orders" class="p-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100" title="Quay lại danh sách">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/></svg>
        </a>
        <div>
            <h1 class="text-lg font-bold text-slate-900 tracking-tight" id="order-header-title">Chi tiết đơn hàng</h1>
        </div>
    </div>
@endsection

@section('header-actions')
    <a href="/admin/orders" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50">
        ← Danh sách đơn
    </a>
@endsection

@section('content')
<div id="wrap" class="space-y-6">
    <div class="bg-white border border-slate-200/80 rounded-2xl p-12 text-center text-sm text-slate-500">Đang tải thông tin đơn hàng...</div>
</div>
@endsection

@push('scripts')
<script>
const TRANSITION_LABELS = {
  confirmed: { label: 'Xác nhận đơn hàng', cls: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm', danger: false },
  shipping:  { label: 'Chuyển sang giao hàng', cls: 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm', danger: false },
  delivered: { label: 'Xác nhận đã giao', cls: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm', danger: false },
  cancelled: { label: 'Hủy đơn hàng', cls: 'bg-white border border-rose-200 text-rose-600 hover:bg-rose-50', danger: true },
};

const STEPS = [
  { key: 'pending', label: 'Đặt hàng' },
  { key: 'confirmed', label: 'Đã xác nhận' },
  { key: 'shipping', label: 'Đang giao' },
  { key: 'delivered', label: 'Hoàn tất' },
];

async function loadOrder() {
  const id = location.pathname.split('/').pop();
  try {
    const res = await api('/admin/orders/' + id);
    const o = res.data;
    const next = o.allowed_transitions || [];
    $('#order-header-title').innerHTML = `Đơn <span class="font-mono">${esc(o.code)}</span> ${orderStatusBadge(o.status)}`;

    const stepIdx = STEPS.findIndex(s => s.key === o.status);
    const timelineMap = Object.fromEntries((o.timeline || []).map(t => [t.status, t.at]));

    const progressHtml = o.status === 'cancelled'
      ? `
        <div class="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </div>
            <div>
              <div class="text-sm font-bold text-rose-800">Đơn hàng đã bị hủy</div>
              <div class="text-xs text-rose-600 mt-0.5">Hủy lúc: ${fmtDate(o.cancelled_at)}${o.stock_restored_at ? ` · Đã hoàn kho lúc ${fmtDate(o.stock_restored_at)}` : ''}</div>
            </div>
          </div>
        </div>
      `
      : `
        <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
            ${STEPS.map((st, idx) => {
              const done = stepIdx >= idx;
              const current = stepIdx === idx;
              return `
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${done ? (current ? 'bg-indigo-600 text-white ring-4 ring-indigo-100' : 'bg-emerald-600 text-white') : 'bg-slate-100 text-slate-400'}">
                    ${done && !current ? '✓' : idx + 1}
                  </div>
                  <div class="min-w-0">
                    <div class="text-xs font-semibold ${done ? 'text-slate-900' : 'text-slate-400'}">${esc(st.label)}</div>
                    <div class="text-[11px] text-slate-400 truncate">${timelineMap[st.key] ? fmtDate(timelineMap[st.key]) : 'Chờ xử lý'}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;

    $('#wrap').innerHTML = `
      {{-- Top Summary & Status Transition Bar --}}
      <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2.5 flex-wrap">
            <h2 class="text-xl font-bold text-slate-900 font-mono">${esc(o.code)}</h2>
            ${orderStatusBadge(o.status)}
          </div>
          <div class="text-xs text-slate-500 mt-1">
            Đặt lúc ${fmtDate(o.placed_at || o.created_at)}
            ${o.user ? ` · Tài khoản: <strong class="text-slate-700">${esc(o.user.name)}</strong> (${esc(o.user.email)})` : ''}
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          ${next.length ? next.map(st => {
            const meta = TRANSITION_LABELS[st] || { label: st, cls: 'bg-slate-900 text-white', danger: false };
            return `<button type="button" data-transition="${st}" class="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${meta.cls}">${esc(meta.label)}</button>`;
          }).join('') : `<span class="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-500 text-xs font-medium">Đã ở trạng thái cuối</span>`}
        </div>
      </div>

      ${progressHtml}

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {{-- Left: Line Items & Payment Summary --}}
        <div class="lg:col-span-8 space-y-5">
          <div class="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 class="text-sm font-bold text-slate-900">Sản phẩm trong đơn (${(o.items || []).length})</h3>
            </div>
            <div class="overflow-x-auto">
              <table class="min-w-full text-sm">
                <thead class="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                  <tr>
                    <th class="px-5 py-3 text-left font-semibold">Sản phẩm</th>
                    <th class="px-4 py-3 text-right font-semibold">Đơn giá</th>
                    <th class="px-4 py-3 text-center font-semibold">SL</th>
                    <th class="px-5 py-3 text-right font-semibold">Thành tiền</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${(o.items || []).map(i => `
                    <tr>
                      <td class="px-5 py-3.5">
                        <div class="flex items-center gap-3">
                          <div class="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200/80 overflow-hidden flex items-center justify-center shrink-0">
                            ${i.product?.image
                              ? `<img src="${esc(i.product.image)}" class="w-full h-full object-cover">`
                              : `<svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>`}
                          </div>
                          <div>
                            <div class="font-semibold text-slate-900">${esc(i.product_name)}</div>
                            <div class="font-mono text-xs text-slate-500 mt-0.5">${esc(i.product_sku || '—')}</div>
                          </div>
                        </div>
                      </td>
                      <td class="px-4 py-3.5 text-right tabular-nums text-slate-700">${fmt(i.unit_price)}</td>
                      <td class="px-4 py-3.5 text-center"><span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 text-xs font-semibold tabular-nums">×${i.quantity}</span></td>
                      <td class="px-5 py-3.5 text-right font-semibold text-slate-900 tabular-nums">${fmt(i.line_total)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            <div class="p-5 bg-slate-50/70 border-t border-slate-100 space-y-2 text-sm max-w-sm ml-auto">
              <div class="flex justify-between text-slate-600"><span>Tạm tính</span><span class="tabular-nums">${fmt(o.subtotal)}</span></div>
              ${Number(o.discount || 0) > 0 ? `<div class="flex justify-between text-emerald-600"><span>Giảm giá</span><span class="tabular-nums">-${fmt(o.discount)}</span></div>` : ''}
              <div class="flex justify-between text-slate-600"><span>Phí vận chuyển</span><span class="tabular-nums">${fmt(o.shipping_fee)}</span></div>
              ${Number(o.tax || 0) > 0 ? `<div class="flex justify-between text-slate-600"><span>Thuế</span><span class="tabular-nums">${fmt(o.tax)}</span></div>` : ''}
              <div class="pt-2 border-t border-slate-200 flex justify-between text-base font-bold text-slate-900">
                <span>Tổng cộng</span>
                <span class="tabular-nums text-indigo-600">${fmt(o.total)}</span>
              </div>
            </div>
          </div>
        </div>

        {{-- Right: Customer, Address & Timeline --}}
        <div class="lg:col-span-4 space-y-5">
          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-3 text-sm">
            <h3 class="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">Thông tin giao hàng</h3>
            <div><span class="text-xs text-slate-400 block">Người nhận</span><span class="font-semibold text-slate-900">${esc(o.customer_name)}</span></div>
            <div><span class="text-xs text-slate-400 block">Số điện thoại</span><span class="font-medium text-slate-800">${esc(o.customer_phone || '—')}</span></div>
            <div><span class="text-xs text-slate-400 block">Email</span><span class="text-slate-700">${esc(o.customer_email || '—')}</span></div>
            <div><span class="text-xs text-slate-400 block">Địa chỉ giao hàng</span><span class="text-slate-700 leading-relaxed">${esc(o.shipping_address || '—')}</span></div>
            <div class="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div><span class="text-xs text-slate-400 block">Vận chuyển</span><span class="text-xs font-semibold text-slate-800">${esc(o.shipping_method || 'Tiêu chuẩn')}</span></div>
              <div><span class="text-xs text-slate-400 block">Thanh toán</span><span class="text-xs font-semibold text-slate-800">${esc(o.payment_label || 'COD')}</span></div>
            </div>
            ${o.note ? `<div class="p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs text-amber-900"><strong class="block mb-0.5">Ghi chú khách hàng:</strong>${esc(o.note)}</div>` : ''}
          </div>

          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
            <h3 class="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">Lịch sử trạng thái</h3>
            <div class="mt-3 space-y-3">
              ${(o.timeline || []).length ? o.timeline.map(ev => `
                <div class="flex items-center justify-between text-xs">
                  <span>${orderStatusBadge(ev.status)}</span>
                  <span class="text-slate-500 tabular-nums">${fmtDate(ev.at)}</span>
                </div>
              `).join('') : '<div class="text-xs text-slate-400">Chưa có mốc thời gian.</div>'}
            </div>
          </div>
        </div>
      </div>
    `;

    $$('[data-transition]').forEach(btn => {
      btn.onclick = async () => {
        const nextSt = btn.dataset.transition;
        const meta = TRANSITION_LABELS[nextSt] || { label: nextSt, danger: false };
        const ok = await confirmDialog({
          title: `${meta.label}?`,
          message: `Bạn có chắc muốn chuyển đơn hàng ${o.code} sang trạng thái "${ORDER_STATUS_META[nextSt]?.label || nextSt}"?`,
          confirmText: meta.label,
          danger: meta.danger,
        });
        if (!ok) return;
        try {
          await api(`/admin/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status: nextSt }) });
          showToast('Đã cập nhật trạng thái đơn hàng');
          refreshSidebarBadges();
          loadOrder();
        } catch (err) {
          showToast(errMsg(err), 'error');
        }
      };
    });
  } catch (e) {
    $('#wrap').innerHTML = `<div class="bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl p-5 text-sm">${esc(errMsg(e))}</div>`;
  }
}

loadOrder();
</script>
@endpush
