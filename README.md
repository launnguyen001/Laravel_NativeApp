# LrvApp — Cửa hàng điện tử

LrvApp là dự án thương mại điện tử gồm ứng dụng khách hàng/ quản trị viết bằng Expo và backend Laravel. Người dùng duyệt sản phẩm điện tử, chọn cấu hình SKU có giá và tồn kho riêng, đặt hàng và theo dõi đơn. Quản trị viên quản lý catalog, SKU, đơn hàng và người dùng.

## Thành phần

- **App/** — Expo Router, React Native và React Native Web; chạy trên Android, iOS và web.
- **ServerLaravel/** — Laravel 13 API, dashboard quản trị dạng Blade, cơ sở dữ liệu quan hệ và MongoDB.

## Công nghệ

| Phần | Công nghệ |
| --- | --- |
| Ứng dụng | Expo SDK 57, React 19, React Native 0.86, Expo Router |
| Backend | PHP 8.3+, Laravel 13, Laravel session và CSRF |
| Database | SQL (cấu hình theo môi trường), MongoDB cho SKU options |
| Hình ảnh | Upload file và lưu qua Laravel Storage |

## Tính năng chính

- Catalog thương hiệu, danh mục, sản phẩm và nhiều ảnh sản phẩm.
- Mỗi Product có các SKU thành phẩm; từng SKU có thông số kỹ thuật, giá, giá khuyến mãi và tồn kho riêng.
- Màn hình chi tiết nhóm SKU theo các thuộc tính biến thể (ví dụ màu sắc, dung lượng). Tổ hợp lựa chọn ánh xạ tới SKU tương ứng; bảng thông số hiển thị đầy đủ thông tin của SKU đó.
- SKU options trên MongoDB dành cho phần cộng thêm không có tồn kho riêng, như gói bảo hành; phụ phí được cộng vào giá SKU.
- Giỏ hàng, mã giảm giá, thanh toán, đặt hàng, lịch sử đơn và đánh giá sản phẩm.
- Trang quản trị chỉ dành cho tài khoản admin, quản lý catalog, SKU/options, đơn hàng và người dùng.

## Cấu trúc repository

```text
LrvApp/
├── App/           # Ứng dụng Expo
└── ServerLaravel/ # API và trang quản trị Laravel
```

## Chạy backend

Yêu cầu PHP 8.3+, Composer, Node.js và các dịch vụ database đã cấu hình. Dự án backend có cấu hình DDEV trong `ServerLaravel/.ddev`.

```bash
cd ServerLaravel
cp .env.example .env
composer install
php artisan key:generate
```

Cập nhật thông tin SQL, MongoDB, session và URL trong `.env`, sau đó chạy:

```bash
php artisan migrate
php artisan db:seed
php artisan storage:link
npm install
npm run build
php artisan serve
```

Khi dùng DDEV, khởi động dịch vụ bằng `ddev start`, rồi chạy lệnh Artisan bên trong container, ví dụ `ddev exec php artisan migrate`.

## Chạy ứng dụng

Yêu cầu Node.js tương thích với Expo SDK 57. Cấu hình `EXPO_PUBLIC_API_URL` trong `App/.env.local` nếu API không chạy theo địa chỉ mặc định của ứng dụng.

```bash
cd App
npm ci
npx expo start
```

Sau đó mở ứng dụng bằng Expo Go/dev client, hoặc chọn web trong Expo CLI. Có thể chạy trực tiếp:

```bash
npx expo start --android
npx expo start --ios
npx expo start --web
```

## Tài khoản demo

Seeder tạo tài khoản `admin@example.com` và `test@example.com` với mật khẩu mặc định `password`. Chỉ dùng thông tin này trong môi trường phát triển; hãy đổi mật khẩu trước khi triển khai môi trường dùng thật.

## Tài liệu theo thành phần

- [Hướng dẫn ứng dụng Expo](App/README.md)
- [Laravel README](ServerLaravel/README.md)
