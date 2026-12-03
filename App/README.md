# CCQ Store — Ứng dụng mua sắm (Expo)

Ứng dụng thương mại điện tử xây dựng bằng **Expo / React Native**, chạy trên **Android, iOS và Web**. Danh mục, tài khoản, giỏ hàng, đơn hàng và dữ liệu quản trị được tải từ API Laravel trong `../ServerLaravel`.

> Theme xanh dương `#2563EB`, có khu vực **Admin** riêng, hỗ trợ đăng nhập, giỏ hàng, mã giảm giá, đặt hàng, đánh giá, thông báo và quản trị sản phẩm / đơn hàng / người dùng.

---

## 1. Công nghệ

| Thành phần | Phiên bản |
| --- | --- |
| Expo SDK | 57 |
| expo-router | 57 (file-based routing) |
| React | 19.2.3 |
| React Native | 0.86.3 |
| react-native-web | 0.21.x |
| AsyncStorage | 2.2.0 |
| Icons | `@expo/vector-icons` (Ionicons) |

Không dùng thư viện state management ngoài: state được quản lý bằng một store nhỏ tự viết với `useSyncExternalStore`.

---

## 2. Chạy dự án

```bash
# Cài dependencies
npm install

# Chạy web
npx expo start --web

# Chạy Android
npx expo start --android

# Chạy iOS (macOS)
npx expo start --ios
```

> **Windows PowerShell:** nếu `npm` bị chặn bởi execution policy, dùng `npm.cmd` / `npx.cmd`, ví dụ `npx.cmd expo start --web`.

### Build / kiểm tra bundle

```bash
npx expo export --platform web
npx expo export --platform android
```

---

## 3. Tài khoản

Đăng nhập bằng tài khoản đã đăng ký trên backend hoặc tạo tài khoản từ màn hình đăng ký. Quyền quản trị được kiểm tra bởi Laravel.

---

## 4. Chức năng

### Người dùng
- Onboarding, đăng ký, đăng nhập, yêu cầu hỗ trợ tài khoản
- Trang chủ: banner, danh mục, sản phẩm nổi bật / khuyến mãi
- Danh mục, tìm kiếm & lọc (giá, đánh giá, sắp xếp), chi tiết sản phẩm
- Giỏ hàng: số lượng, mã giảm giá, tính phí ship / thuế
- Wishlist (yêu thích)
- Thanh toán: địa chỉ, phương thức vận chuyển, thẻ, ghi chú → đặt hàng
- Đơn hàng: danh sách, chi tiết, timeline trạng thái, huỷ đơn, mua lại
- Đánh giá sản phẩm, thông báo (đã đọc / chưa đọc)
- Hồ sơ: sửa thông tin, địa chỉ, thẻ thanh toán, cài đặt, trung tâm hỗ trợ
- Cài đặt: ngôn ngữ, thông báo, bảo mật, reset dữ liệu demo, xoá dữ liệu cục bộ

### Quản trị viên (`/dashboard`)
- Dashboard: doanh thu, đơn hàng, sản phẩm bán chạy, biểu đồ 7 ngày
- Sản phẩm: tìm kiếm, lọc, thêm / sửa / xoá sản phẩm
- Đơn hàng: lọc theo trạng thái, tìm kiếm, cập nhật trạng thái
- Người dùng: tìm kiếm, thống kê chi tiêu, đổi vai trò `customer` ⇄ `admin`
- Chặn truy cập: người dùng thường vào `/dashboard` sẽ bị chuyển về trang chủ

---

## 5. Cấu trúc thư mục

```
app/                      # expo-router: mỗi file là một route
├─ _layout.jsx            # Root stack + providers + splash khi hydrate
├─ onboarding.jsx
├─ login.jsx  register.jsx  forgot-password.jsx
├─ (tabs)/                # Tab khách hàng
│  ├─ _layout.jsx
│  ├─ index.jsx           # Home
│  ├─ categories.jsx
│  ├─ cart.jsx
│  ├─ wishlist.jsx
│  └─ profile.jsx
├─ (admin)/               # Tab quản trị (có guard)
│  ├─ _layout.jsx
│  ├─ dashboard.jsx
│  ├─ products.jsx
│  ├─ product-form.jsx    # ẩn khỏi tab bar
│  ├─ admin-orders.jsx    # URL: /admin-orders
│  └─ users.jsx
├─ product/[id].jsx
├─ category/[slug].jsx
├─ reviews/[id].jsx
├─ search.jsx
├─ checkout.jsx  order-success.jsx
├─ orders/index.jsx  orders/[id].jsx
├─ addresses.jsx  payment.jsx
├─ notifications.jsx  settings.jsx  edit-profile.jsx  support.jsx
components/               # UI dùng chung
├─ ui.jsx                 # Button, Badge, Chip, Avatar, EmptyState, Screen...
├─ ProductCard.jsx
├─ Sheets.jsx             # ConfirmDialog, ActionSheet
└─ Toast.jsx
context/AuthContext.jsx   # Tiện ích auth cho các màn hình
lib/
├─ store.js               # State từ API + actions + selectors
├─ theme.js               # COLORS, SPACING, RADIUS, SHADOW, ORDER_STATUS
├─ format.js              # formatMoney, formatDate, orderCode...
└─ api.js                 # Axios client cho API Laravel
```

---

## 6. Lớp dữ liệu (Laravel API)

`lib/store.js` là nguồn dữ liệu duy nhất:

- Dữ liệu cửa hàng được lấy từ các endpoint `/api/v1/storefront`, `/products/reviews`, `/cart`, `/coupons` và các endpoint tài khoản/đơn hàng tương ứng.
- Axios gửi session cookie và CSRF token cho các request ghi dữ liệu.
- **AsyncStorage** chỉ lưu tuỳ chọn thiết bị và lịch sử tìm kiếm; dữ liệu thương mại không được seed hoặc khôi phục từ cache cũ.
- Truy cập trong component:

```jsx
import { actions, selectors, useApp } from '../lib/store';

const state = useApp();                 // re-render khi state đổi
const user = selectors.user(state);
actions.addToCart(productId, qty);
```

- Action tiêu biểu: `login`, `register`, `logout`, `addToCart`, `applyCoupon`, `placeOrder`, `cancelOrder`, `loadReviews`, `saveProduct`, `deleteProduct`, `setOrderStatus`, `setUserRole`, `refreshStore`, `clearLocalData`.
- Tiện ích tính tiền: `computeTotals(state, { shippingMethod })` — giảm giá, ship (miễn phí từ $75), thuế 8%.

### Reset dữ liệu

Vào **Profile → Settings**:

- **Refresh store data** — tải lại danh mục và sản phẩm từ backend.
- **Clear local data** — đăng xuất và xoá tuỳ chọn đã lưu trên thiết bị.

Tuỳ chọn thiết bị được lưu trong AsyncStorage với key `ccq_preferences_v1`.

---

## 7. Thiết kế

- Màu chính: `#2563EB` (xanh dương), nền `#F8FAFC`, chữ `#0F172A`.
- Design token tập trung tại `lib/theme.js` (`COLORS`, `SPACING`, `RADIUS`, `SHADOW`).
- Component dùng chung tại `components/ui.jsx` để giữ giao diện đồng nhất.
- Hộp thoại xác nhận dùng `ConfirmDialog` (không dùng `Alert.alert` vì là no-op trên react-native-web).

---

## 8. Ghi chú quan trọng

- Nếu API không truy cập được, giao diện hiển thị trạng thái lỗi/thử lại; ứng dụng không thay bằng dữ liệu mẫu.
- Route đơn hàng:
  - `/orders` — đơn hàng của khách.
  - `/admin-orders` — danh sách đơn cho admin (không đặt trong `(admin)/orders.jsx` để tránh trùng route).
- Cài đặt mới có `settings.onboarded = false` → lần đầu mở sẽ vào onboarding. Nếu đăng nhập ngay từ onboarding, ứng dụng có thể quay lại `/onboarding` cho tới khi bấm **Skip/Continue**.
- Scripts có sẵn trong `package.json`: `start`, `web`, `android`, `ios`.
