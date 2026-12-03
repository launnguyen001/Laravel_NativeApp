<!DOCTYPE html>
<html lang="vi" class="h-full bg-slate-950">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Đăng nhập quản trị — CCQ Admin</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"></script>
    <style>body { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; }</style>
</head>
<body class="h-full flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-800 antialiased">
<div class="w-full max-w-md">
    <div class="text-center mb-6">
        <div class="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white font-bold text-lg shadow-lg shadow-indigo-500/30 mb-3">
            CCQ
        </div>
        <h1 class="text-2xl font-bold text-white tracking-tight">CCQ Admin Console</h1>
        <p class="text-sm text-slate-400 mt-1">Đăng nhập bằng tài khoản quản trị để quản lý cửa hàng</p>
    </div>

    <div class="bg-white border border-slate-200/80 rounded-2xl shadow-2xl p-6 sm:p-7">
        <div id="global-alert" class="hidden mb-4 rounded-xl border px-4 py-3 text-sm font-medium"></div>

        <form id="login-form" class="space-y-4">
            <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1.5">Email quản trị</label>
                <input name="email" type="email" required placeholder="admin@example.com" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none">
            </div>
            <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1.5">Mật khẩu</label>
                <input name="password" type="password" required placeholder="••••••••" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none">
            </div>
            <label class="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
                <input type="checkbox" name="remember" value="1" class="rounded text-indigo-600 focus:ring-indigo-500">
                <span>Ghi nhớ phiên đăng nhập</span>
            </label>
            <button class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl px-4 py-2.5 text-sm shadow-sm shadow-indigo-600/25 transition-colors">
                Đăng nhập vào Admin
            </button>
        </form>

        <div class="relative my-5">
            <div class="absolute inset-0 flex items-center"><div class="w-full border-t border-slate-100"></div></div>
            <div class="relative flex justify-center text-xs"><span class="bg-white px-2 text-slate-400">hoặc thử nhanh</span></div>
        </div>

        <button type="button" id="quick-admin" class="w-full rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors">
            Đăng nhập nhanh tài khoản mẫu
        </button>
        <p class="mt-3 text-center text-[11px] text-slate-400">
            Tài khoản mẫu: <code class="text-slate-600 font-mono">admin@example.com</code> · <code class="text-slate-600 font-mono">password</code>
        </p>
    </div>
</div>

<script>
const API = '/api/v1';
const csrf = document.querySelector('meta[name="csrf-token"]').content;
const $ = (s, c = document) => c.querySelector(s);

function showAlert(msg, type = 'success') {
  const el = $('#global-alert');
  el.className = 'mb-4 rounded-xl border px-4 py-3 text-sm font-medium ' + (type === 'error' ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700');
  el.textContent = msg;
  el.classList.remove('hidden');
}

async function api(path, opts = {}) {
  const res = await fetch(API + path, {
    credentials: 'same-origin',
    headers: { 'Accept': 'application/json', 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrf, 'X-Requested-With': 'XMLHttpRequest' },
    ...opts,
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) {}
  if (!res.ok) {
    const err = new Error(data?.message || res.statusText);
    err.status = res.status; err.data = data;
    throw err;
  }
  return data;
}

$('#login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  try {
    const res = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: fd.get('email'), password: fd.get('password'), remember: fd.get('remember') ? true : false }),
    });
    const u = res.data;
    if (!u.is_admin) {
      await api('/auth/logout', { method: 'POST' });
      showAlert('Tài khoản này không có quyền quản trị.', 'error');
      return;
    }
    showAlert(res.message || 'Đăng nhập thành công');
    location.href = '/admin';
  } catch (err) {
    const msg = err.data?.errors ? Object.values(err.data.errors).flat().join(' ') : err.message;
    showAlert(msg, 'error');
  }
});

$('#quick-admin').addEventListener('click', () => {
  const form = $('#login-form');
  form.elements.email.value = 'admin@example.com';
  form.elements.password.value = 'password';
  form.requestSubmit();
});
</script>
</body>
</html>
