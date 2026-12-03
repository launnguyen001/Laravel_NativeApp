import { useCallback } from 'react';
import { useSyncExternalStore } from 'react';
import { getState, subscribe } from './store';
import { DICTIONARIES } from './translations';

// ---------------------------------------------------------------------------
// Small translation layer. English stays the source language and is used as
// the dictionary key, so screens keep their readable copy while every string
// that reaches a <Text> node is translated on the fly.
// ---------------------------------------------------------------------------

export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'de', label: 'Deutsch' },
  { code: 'fr', label: 'Français' },
];

const CODE_BY_LABEL = {
  English: 'en',
  'Tiếng Việt': 'vi',
  Deutsch: 'de',
  Français: 'fr',
};

export function languageCode(label) {
  return CODE_BY_LABEL[label] || 'en';
}

export function languageLabel(code) {
  return (LANGUAGES.find((language) => language.code === code) || LANGUAGES[0]).label;
}

// Tab bar labels are rendered by the navigator, not by our <Text> wrapper, so
// they are looked up explicitly. English stays the fallback.
export function navLabel(code, key, fallback) {
  const overrides = OVERRIDES[code] || {};
  return overrides[`__nav.${key}__`] || fallback;
}

// Manual polish on top of the generated dictionaries, plus navigation labels
// because words like "Home" mean different things on a tab and in a category.
const OVERRIDES = {
  vi: {
    '__nav.home__': 'Trang chủ',
    '__nav.categories__': 'Danh mục',
    '__nav.cart__': 'Giỏ hàng',
    '__nav.wishlist__': 'Yêu thích',
    '__nav.profile__': 'Hồ sơ',
    '__nav.dashboard__': 'Tổng quan',
    '__nav.products__': 'Sản phẩm',
    '__nav.orders__': 'Đơn hàng',
    '__nav.users__': 'Người dùng',
    '__nav.account__': 'Tài khoản',
    '__nav.vouchers__': 'Mã giảm giá',
    Home: 'Nhà cửa',
    Cart: 'Giỏ hàng',
    Orders: 'Đơn hàng',
    Products: 'Sản phẩm',
    Users: 'Người dùng',
    Dashboard: 'Tổng quan',
    Admin: 'Quản trị',
    Admins: 'Quản trị viên',
    Customer: 'Khách hàng',
    Customers: 'Khách hàng',
    Everyone: 'Tất cả',
    All: 'Tất cả',
    Any: 'Bất kỳ',
    Add: 'Thêm',
    Free: 'Miễn phí',
    Shipping: 'Vận chuyển',
    'Remember me': 'Ghi nhớ tôi',
    Privacy: 'Quyền riêng tư',
    'This month': 'Tháng này',
    'Sort by': 'Sắp xếp theo',
    Placed: 'Đã đặt',
    Processing: 'Đang xử lý',
    Shipped: 'Đang giao',
    Delivered: 'Đã giao',
    Cancelled: 'Đã hủy',
    sold: 'đã bán',
    'in stock': 'trong kho',
    left: 'còn lại',
    item: 'sản phẩm',
    items: 'sản phẩm',
    reviews: 'đánh giá',
    ratings: 'lượt đánh giá',
    more: 'nữa',
    New: 'Mới',
    Deal: 'Ưu đãi',
    Hot: 'Nổi bật',
    Trending: 'Xu hướng',
    'Best seller': 'Bán chạy',
    'Cult fav': 'Được yêu thích',
    Cozy: 'Ấm cúng',
    Vouchers: 'Mã giảm giá',
    'Add voucher': 'Thêm mã',
    'Available vouchers': 'Mã giảm giá khả dụng',
    'Enter voucher code': 'Nhập mã giảm giá',
    'No minimum': 'Không yêu cầu tối thiểu',
    'No expiry': 'Không hết hạn',
    'No vouchers yet': 'Chưa có mã giảm giá',
    'No vouchers match': 'Không có mã phù hợp',
    'Reset filter': 'Đặt lại bộ lọc',
    Paused: 'Tạm dừng',
    Expired: 'Hết hạn',
    'Used up': 'Đã dùng hết',
    Applied: 'Đã áp dụng',
    'Edit voucher': 'Sửa mã giảm giá',
    'New voucher': 'Mã giảm giá mới',
    'Create voucher': 'Tạo mã giảm giá',
    'Delete voucher?': 'Xóa mã giảm giá?',
    'Delete this voucher': 'Xóa mã giảm giá này',
    'Discount type': 'Loại giảm giá',
    Percentage: 'Phần trăm',
    'Fixed amount': 'Số tiền cố định',
    'Percentage off': 'Giảm theo phần trăm',
    'Amount off (VND)': 'Số tiền giảm (VND)',
    'Minimum spend (VND)': 'Chi tiêu tối thiểu (VND)',
    'Price (VND)': 'Giá (VND)',
    'Under 2.000.000 ₫': 'Dưới 2.000.000 ₫',
    '2.000.000 – 10.000.000 ₫': '2.000.000 – 10.000.000 ₫',
    '10.000.000 – 30.000.000 ₫': '10.000.000 – 30.000.000 ₫',
    '30.000.000 ₫+': 'Trên 30.000.000 ₫',
    'Standard delivery arrives in 2 – 4 business days and is free over 2.000.000 ₫. Express delivery lands the next working day before noon.': 'Giao hàng tiêu chuẩn sẽ đến sau 2 - 4 ngày làm việc và miễn phí cho đơn từ 2.000.000 ₫. Giao nhanh đến vào ngày làm việc tiếp theo trước buổi trưa.',
    'Discover smartphones, computers, audio gear, cameras and more — with free delivery over 2.000.000 ₫.': 'Khám phá điện thoại, máy tính, âm thanh, máy ảnh và nhiều hơn nữa — miễn phí giao hàng cho đơn từ 2.000.000 ₫.',
    'Expiry date (optional)': 'Ngày hết hạn (tùy chọn)',
    'Voucher is active': 'Mã đang hoạt động',
    'Voucher code': 'Mã giảm giá',
    'Discount value': 'Giá trị giảm giá',
    Availability: 'Thời gian áp dụng',
    'Voucher created': 'Đã tạo mã giảm giá',
    'Voucher updated': 'Đã cập nhật mã giảm giá',
    Ended: 'Đã kết thúc',
    'Promo code': 'Mã khuyến mãi',
  },
  de: {
    '__nav.home__': 'Startseite',
    '__nav.categories__': 'Kategorien',
    '__nav.cart__': 'Warenkorb',
    '__nav.wishlist__': 'Wunschliste',
    '__nav.profile__': 'Profil',
    '__nav.dashboard__': 'Übersicht',
    '__nav.products__': 'Produkte',
    '__nav.orders__': 'Bestellungen',
    '__nav.users__': 'Benutzer',
    '__nav.account__': 'Konto',
    '__nav.vouchers__': 'Gutscheine',
    Home: 'Haus',
    Cart: 'Warenkorb',
    Orders: 'Bestellungen',
    Products: 'Produkte',
    Users: 'Benutzer',
    Dashboard: 'Übersicht',
    'Sign in': 'Anmelden',
    'Sign out': 'Abmelden',
    'Create an account': 'Konto erstellen',
    'Remember me': 'Angemeldet bleiben',
    Add: 'Hinzufügen',
    Free: 'Kostenlos',
    Privacy: 'Datenschutz',
    'This month': 'Dieser Monat',
    'Sort by': 'Sortieren nach',
    Placed: 'Aufgegeben',
    Processing: 'In Bearbeitung',
    Shipped: 'Versandt',
    Delivered: 'Geliefert',
    Cancelled: 'Storniert',
    sold: 'verkauft',
    'in stock': 'auf Lager',
    left: 'übrig',
    item: 'Artikel',
    items: 'Artikel',
    reviews: 'Bewertungen',
    ratings: 'Bewertungen',
    more: 'mehr',
    New: 'Neu',
    Deal: 'Angebot',
    Hot: 'Beliebt',
    Trending: 'Im Trend',
    'Best seller': 'Bestseller',
    'Cult fav': 'Kult-Favorit',
    Cozy: 'Gemütlich',
    Vouchers: 'Gutscheine',
    'Add voucher': 'Gutschein hinzufügen',
    'Available vouchers': 'Verfügbare Gutscheine',
    'Enter voucher code': 'Gutscheincode eingeben',
    'No minimum': 'Kein Mindestbetrag',
    'No expiry': 'Kein Ablaufdatum',
    'No vouchers yet': 'Noch keine Gutscheine',
    'No vouchers match': 'Keine passenden Gutscheine',
    'Reset filter': 'Filter zurücksetzen',
    Paused: 'Pausiert',
    Expired: 'Abgelaufen',
    'Used up': 'Aufgebraucht',
    Applied: 'Angewendet',
    'Edit voucher': 'Gutschein bearbeiten',
    'New voucher': 'Neuer Gutschein',
    'Create voucher': 'Gutschein erstellen',
    'Delete voucher?': 'Gutschein löschen?',
    'Delete this voucher': 'Diesen Gutschein löschen',
    'Discount type': 'Rabattart',
    Percentage: 'Prozentsatz',
    'Fixed amount': 'Fester Betrag',
    'Percentage off': 'Prozentualer Rabatt',
    'Amount off (VND)': 'Rabattbetrag (VND)',
    'Minimum spend (VND)': 'Mindestbestellwert (VND)',
    'Price (VND)': 'Preis (VND)',
    'Expiry date (optional)': 'Ablaufdatum (optional)',
    'Voucher is active': 'Gutschein ist aktiv',
    'Voucher code': 'Gutscheincode',
    'Discount value': 'Rabattwert',
    Availability: 'Verfügbarkeit',
    'Voucher created': 'Gutschein erstellt',
    'Voucher updated': 'Gutschein aktualisiert',
    Ended: 'Beendet',
    'Promo code': 'Aktionscode',
  },
  fr: {
    '__nav.home__': 'Accueil',
    '__nav.categories__': 'Catégories',
    '__nav.cart__': 'Panier',
    '__nav.wishlist__': 'Favoris',
    '__nav.profile__': 'Profil',
    '__nav.dashboard__': 'Tableau de bord',
    '__nav.products__': 'Produits',
    '__nav.orders__': 'Commandes',
    '__nav.users__': 'Utilisateurs',
    '__nav.account__': 'Compte',
    '__nav.vouchers__': 'Bons',
    Home: 'Maison',
    Cart: 'Panier',
    Orders: 'Commandes',
    Products: 'Produits',
    Users: 'Utilisateurs',
    Dashboard: 'Tableau de bord',
    'Sign in': 'Se connecter',
    'Sign out': 'Se déconnecter',
    'Create an account': 'Créer un compte',
    'Remember me': 'Se souvenir de moi',
    Add: 'Ajouter',
    Free: 'Gratuit',
    Privacy: 'Confidentialité',
    'This month': 'Ce mois-ci',
    'Sort by': 'Trier par',
    Placed: 'Passée',
    Processing: 'En cours',
    Shipped: 'Expédiée',
    Delivered: 'Livrée',
    Cancelled: 'Annulée',
    sold: 'vendus',
    'in stock': 'en stock',
    left: 'restants',
    item: 'article',
    items: 'articles',
    reviews: 'avis',
    ratings: 'notes',
    more: 'de plus',
    New: 'Nouveau',
    Deal: 'Offre',
    Hot: 'Tendance',
    Trending: 'Tendance',
    'Best seller': 'Meilleure vente',
    'Cult fav': 'Coup de cœur',
    Cozy: 'Douillet',
    Vouchers: 'Bons',
    'Add voucher': 'Ajouter un bon',
    'Available vouchers': 'Bons disponibles',
    'Enter voucher code': 'Saisir le code du bon',
    'No minimum': 'Sans minimum',
    'No expiry': 'Sans expiration',
    'No vouchers yet': 'Aucun bon pour le moment',
    'No vouchers match': 'Aucun bon correspondant',
    'Reset filter': 'Réinitialiser le filtre',
    Paused: 'En pause',
    Expired: 'Expiré',
    'Used up': 'Épuisé',
    Applied: 'Appliqué',
    'Edit voucher': 'Modifier le bon',
    'New voucher': 'Nouveau bon',
    'Create voucher': 'Créer un bon',
    'Delete voucher?': 'Supprimer le bon ?',
    'Delete this voucher': 'Supprimer ce bon',
    'Discount type': 'Type de remise',
    Percentage: 'Pourcentage',
    'Fixed amount': 'Montant fixe',
    'Percentage off': 'Remise en pourcentage',
    'Amount off (VND)': 'Montant de la remise (VND)',
    'Minimum spend (VND)': 'Dépense minimum (VND)',
    'Price (VND)': 'Prix (VND)',
    'Expiry date (optional)': 'Date d’expiration (facultatif)',
    'Voucher is active': 'Le bon est actif',
    'Voucher code': 'Code du bon',
    'Discount value': 'Valeur de la remise',
    Availability: 'Disponibilité',
    'Voucher created': 'Bon créé',
    'Voucher updated': 'Bon mis à jour',
    Ended: 'Terminé',
    'Promo code': 'Code promo',
  },
};

const PATTERNS = {
  vi: [
    [/^Hi, (.+)$/, 'Chào $1'],
    [/^Welcome back, (.+)!$/, 'Chào mừng trở lại, $1!'],
    [/^Welcome to CCQ, (.+)!$/, 'Chào mừng đến với CCQ, $1!'],
    [/^(\d+) × (.+) added to cart$/, 'Đã thêm $1 × $2 vào giỏ hàng'],
    [/^(.+) added to cart$/, 'Đã thêm $1 vào giỏ hàng'],
    [/^(\d[\d.,]*) items? added to cart$/, 'Đã thêm $1 sản phẩm vào giỏ hàng'],
    [/^(.+) deleted$/, 'Đã xóa $1'],
    [/^(.+) restocked \(\+(\d+)\)$/, 'Đã nhập thêm $2 cho $1'],
    [/^Only (\d+) left$/, 'Chỉ còn $1'],
    [/^(\d+) in stock$/, 'Còn $1 trong kho'],
    [/^(\d+) left$/, 'Còn $1'],
    [/^(\d[\d.,]*) items? · (.+)$/, '$1 sản phẩm · $2'],
    [/^(\d[\d.,]*) items?$/, '$1 sản phẩm'],
    [/^(\d[\d.,]*) orders? in total$/, 'Tổng cộng $1 đơn hàng'],
    [/^(\d[\d.,]*) orders? · (.+) on the way$/, '$1 đơn hàng · $2 đang giao'],
    [/^(\d[\d.,]*) orders?$/, '$1 đơn hàng'],
    [/^(\d[\d.,]*) products? · avg ([\d.,]+)★$/, '$1 sản phẩm · TB $2★'],
    [/^(\d[\d.,]*) products?$/, '$1 sản phẩm'],
    [/^(\d[\d.,]*) accounts?$/, '$1 tài khoản'],
    [/^(\d[\d.,]*) saved locations$/, 'Đã lưu $1 địa điểm'],
    [/^(\d[\d.,]*) saved(?: products)?$/, 'Đã lưu $1'],
    [/^(\d[\d.,]*) saved cards?$/, 'Đã lưu $1 thẻ'],
    [/^(\d[\d.,]*) cards?$/, '$1 thẻ'],
    [/^(\d[\d.,]*) unread$/, '$1 chưa đọc'],
    [/^(\d[\d.,]*) (?:reviews?|ratings?) for (.+)$/, '$1 đánh giá cho $2'],
    [/^(\d[\d.,]*) (?:reviews?|ratings?)$/, '$1 đánh giá'],
    [/^(\d[\d.,]*) verified buyers$/, '$1 người mua đã xác minh'],
    [/^Placed (.+)$/, 'Đặt ngày $1'],
    [/^Last order (.+)$/, 'Đơn gần nhất $1'],
    [/^More from (.+)$/, 'Thêm từ $1'],
    [/^Editing #(\d+)$/, 'Đang sửa #$1'],
    [/^Order (.+)$/, 'Đơn hàng $1'],
    [/^Show (\d+) results$/, 'Hiện $1 kết quả'],
    [/^\+(\d+) more$/, '+$1 nữa'],
    [/^Subtotal \((\d+)\)$/, 'Tạm tính ($1)'],
    [/^Discount \((.+)\)$/, 'Giảm giá ($1)'],
    [/^(\d+)★ & up$/, 'Từ $1★ trở lên'],
    [/^for "(.+)"$/, 'cho "$1"'],
    [/^Language set to (.+)$/, 'Đã đặt ngôn ngữ: $1'],
    [/^(.+) marked (.+)$/, '$1 đã chuyển sang $2'],
    [/^Change role for (.+)$/, 'Đổi vai trò của $1'],
    [/^(.+) is now an administrator$/, '$1 đã trở thành quản trị viên'],
    [/^(.+) is now a customer$/, '$1 đã trở thành khách hàng'],
    [/^(.+) will be removed from the catalogue, cart and wishlists\.$/, '$1 sẽ bị xóa khỏi danh mục, giỏ hàng và danh sách yêu thích.'],
    [/^(.+) paused$/, '$1 đã tạm dừng'],
    [/^(.+) activated$/, '$1 đã kích hoạt'],
    [/^Spend (.+) more$/, 'Mua thêm $1'],
    [/^Add (.+) more for free shipping$/, 'Mua thêm $1 để được miễn phí vận chuyển'],
    [/^Browse the catalogue and add something you love\. Free shipping over (.+)\.$/, 'Khám phá danh mục và thêm sản phẩm yêu thích. Miễn phí giao hàng cho đơn từ $1.'],
    [/^Spend (.+) to use (.+)\.$/, 'Mua thêm $1 để dùng $2.'],
    [/^(.+) applied — (.+)$/, 'Đã áp dụng $1 — $2'],
    [/^(.+) is no longer available\.$/, '$1 không còn khả dụng.'],
  ],
  de: [
    [/^Hi, (.+)$/, 'Hallo $1'],
    [/^Welcome back, (.+)!$/, 'Willkommen zurück, $1!'],
    [/^Welcome to CCQ, (.+)!$/, 'Willkommen bei CCQ, $1!'],
    [/^(\d+) × (.+) added to cart$/, '$1 × $2 zum Warenkorb hinzugefügt'],
    [/^(.+) added to cart$/, '$1 zum Warenkorb hinzugefügt'],
    [/^(\d[\d.,]*) items? added to cart$/, '$1 Artikel zum Warenkorb hinzugefügt'],
    [/^(.+) deleted$/, '$1 gelöscht'],
    [/^(.+) restocked \(\+(\d+)\)$/, '$1 um $2 Stück aufgefüllt'],
    [/^Only (\d+) left$/, 'Nur noch $1'],
    [/^(\d+) in stock$/, '$1 auf Lager'],
    [/^(\d+) left$/, '$1 übrig'],
    [/^(\d[\d.,]*) items? · (.+)$/, '$1 Artikel · $2'],
    [/^(\d[\d.,]*) items?$/, '$1 Artikel'],
    [/^(\d[\d.,]*) orders? in total$/, 'Insgesamt $1 Bestellungen'],
    [/^(\d[\d.,]*) orders? · (.+) on the way$/, '$1 Bestellungen · $2 unterwegs'],
    [/^(\d[\d.,]*) orders?$/, '$1 Bestellungen'],
    [/^(\d[\d.,]*) products? · avg ([\d.,]+)★$/, '$1 Produkte · ø $2★'],
    [/^(\d[\d.,]*) products?$/, '$1 Produkte'],
    [/^(\d[\d.,]*) accounts?$/, '$1 Konten'],
    [/^(\d[\d.,]*) saved locations$/, '$1 gespeicherte Orte'],
    [/^(\d[\d.,]*) saved(?: products)?$/, '$1 gespeichert'],
    [/^(\d[\d.,]*) saved cards?$/, '$1 gespeicherte Karten'],
    [/^(\d[\d.,]*) cards?$/, '$1 Karten'],
    [/^(\d[\d.,]*) unread$/, '$1 ungelesen'],
    [/^(\d[\d.,]*) (?:reviews?|ratings?) for (.+)$/, '$1 Bewertungen für $2'],
    [/^(\d[\d.,]*) (?:reviews?|ratings?)$/, '$1 Bewertungen'],
    [/^(\d[\d.,]*) verified buyers$/, '$1 verifizierte Käufer'],
    [/^Placed (.+)$/, 'Aufgegeben am $1'],
    [/^Last order (.+)$/, 'Letzte Bestellung $1'],
    [/^More from (.+)$/, 'Mehr von $1'],
    [/^Editing #(\d+)$/, 'Bearbeite #$1'],
    [/^Order (.+)$/, 'Bestellung $1'],
    [/^Show (\d+) results$/, '$1 Ergebnisse anzeigen'],
    [/^\+(\d+) more$/, '+$1 weitere'],
    [/^Subtotal \((\d+)\)$/, 'Zwischensumme ($1)'],
    [/^Discount \((.+)\)$/, 'Rabatt ($1)'],
    [/^(\d+)★ & up$/, 'Ab $1★'],
    [/^for "(.+)"$/, 'für „$1“'],
    [/^Language set to (.+)$/, 'Sprache auf $1 gesetzt'],
    [/^(.+) marked (.+)$/, '$1 als $2 markiert'],
    [/^Change role for (.+)$/, 'Rolle für $1 ändern'],
    [/^(.+) is now an administrator$/, '$1 ist jetzt Administrator'],
    [/^(.+) is now a customer$/, '$1 ist jetzt Kunde'],
    [/^(.+) will be removed from the catalogue, cart and wishlists\.$/, '$1 wird aus Katalog, Warenkorb und Wunschlisten entfernt.'],
    [/^(.+) paused$/, '$1 pausiert'],
    [/^(.+) activated$/, '$1 aktiviert'],
    [/^Spend (.+) more$/, 'Noch $1 ausgeben'],
    [/^Spend (.+) to use (.+)\.$/, 'Noch $1 ausgeben, um $2 zu nutzen.'],
    [/^(.+) applied — (.+)$/, '$1 angewendet — $2'],
    [/^(.+) is no longer available\.$/, '$1 ist nicht mehr verfügbar.'],
  ],
  fr: [
    [/^Hi, (.+)$/, 'Bonjour $1'],
    [/^Welcome back, (.+)!$/, 'Bon retour, $1 !'],
    [/^Welcome to CCQ, (.+)!$/, 'Bienvenue chez CCQ, $1 !'],
    [/^(\d+) × (.+) added to cart$/, '$1 × $2 ajouté au panier'],
    [/^(.+) added to cart$/, '$1 ajouté au panier'],
    [/^(\d[\d.,]*) items? added to cart$/, '$1 articles ajoutés au panier'],
    [/^(.+) deleted$/, '$1 supprimé'],
    [/^(.+) restocked \(\+(\d+)\)$/, '$1 réapprovisionné (+$2)'],
    [/^Only (\d+) left$/, 'Plus que $1'],
    [/^(\d+) in stock$/, '$1 en stock'],
    [/^(\d+) left$/, '$1 restants'],
    [/^(\d[\d.,]*) items? · (.+)$/, '$1 articles · $2'],
    [/^(\d[\d.,]*) items?$/, '$1 articles'],
    [/^(\d[\d.,]*) orders? in total$/, '$1 commandes au total'],
    [/^(\d[\d.,]*) orders? · (.+) on the way$/, '$1 commandes · $2 en route'],
    [/^(\d[\d.,]*) orders?$/, '$1 commandes'],
    [/^(\d[\d.,]*) products? · avg ([\d.,]+)★$/, '$1 produits · moy. $2★'],
    [/^(\d[\d.,]*) products?$/, '$1 produits'],
    [/^(\d[\d.,]*) accounts?$/, '$1 comptes'],
    [/^(\d[\d.,]*) saved locations$/, '$1 adresses enregistrées'],
    [/^(\d[\d.,]*) saved(?: products)?$/, '$1 enregistrés'],
    [/^(\d[\d.,]*) saved cards?$/, '$1 cartes enregistrées'],
    [/^(\d[\d.,]*) cards?$/, '$1 cartes'],
    [/^(\d[\d.,]*) unread$/, '$1 non lus'],
    [/^(\d[\d.,]*) (?:reviews?|ratings?) for (.+)$/, '$1 avis pour $2'],
    [/^(\d[\d.,]*) (?:reviews?|ratings?)$/, '$1 avis'],
    [/^(\d[\d.,]*) verified buyers$/, '$1 acheteurs vérifiés'],
    [/^Placed (.+)$/, 'Passée le $1'],
    [/^Last order (.+)$/, 'Dernière commande $1'],
    [/^More from (.+)$/, 'Plus de $1'],
    [/^Editing #(\d+)$/, 'Modification n°$1'],
    [/^Order (.+)$/, 'Commande $1'],
    [/^Show (\d+) results$/, 'Afficher $1 résultats'],
    [/^\+(\d+) more$/, '+$1 de plus'],
    [/^Subtotal \((\d+)\)$/, 'Sous-total ($1)'],
    [/^Discount \((.+)\)$/, 'Remise ($1)'],
    [/^(\d+)★ & up$/, 'À partir de $1★'],
    [/^for "(.+)"$/, 'pour « $1 »'],
    [/^Language set to (.+)$/, 'Langue définie sur $1'],
    [/^(.+) marked (.+)$/, '$1 marquée $2'],
    [/^Change role for (.+)$/, 'Changer le rôle de $1'],
    [/^(.+) is now an administrator$/, '$1 est maintenant administrateur'],
    [/^(.+) is now a customer$/, '$1 est maintenant client'],
    [/^(.+) will be removed from the catalogue, cart and wishlists\.$/, '$1 sera retiré du catalogue, du panier et des listes de souhaits.'],
    [/^(.+) paused$/, '$1 en pause'],
    [/^(.+) activated$/, '$1 activé'],
    [/^Spend (.+) more$/, 'Dépensez encore $1'],
    [/^Spend (.+) to use (.+)\.$/, 'Dépensez encore $1 pour utiliser $2.'],
    [/^(.+) applied — (.+)$/, '$1 appliqué — $2'],
    [/^(.+) is no longer available\.$/, '$1 n’est plus disponible.'],
  ],
};

const cache = new Map();
const dictionaries = {};

function dictionaryFor(code) {
  if (!dictionaries[code]) {
    dictionaries[code] = { ...(DICTIONARIES[code] || {}), ...(OVERRIDES[code] || {}) };
  }
  return dictionaries[code];
}

// Leading/trailing punctuation is kept outside the lookup so "Order placed!"
// can still reuse the "Order placed" entry.
const LEADING_PUNCTUATION = /^[\s"'“”‘’«»()[\]{}¿¡!?.,:;\-–—…•·]+/;
const TRAILING_PUNCTUATION = /[\s"'“”‘’«»()[\]{}¿¡!?.,:;\-–—…•·]+$/;

function stripPunctuation(text) {
  const leading = (text.match(LEADING_PUNCTUATION) || [''])[0];
  const trailing = (text.match(TRAILING_PUNCTUATION) || [''])[0];
  const core = text.slice(leading.length, text.length - trailing.length);
  if (core === text) return null;
  return { leading, core, trailing };
}

function lookup(code, text, depth = 0) {
  if (!text || depth > 3) return null;
  const dict = dictionaryFor(code);
  if (dict[text]) return dict[text];

  const stripped = stripPunctuation(text);
  if (stripped && stripped.core) {
    const inner = lookup(code, stripped.core, depth + 1);
    if (inner) return stripped.leading + inner + stripped.trailing;
  }

  // Strings ending with a number keep the number, e.g. "Everyone 7".
  const numbered = text.match(/^([\s\S]*\S)\s+(\d[\d.,]*)$/);
  if (numbered) {
    const prefix = lookup(code, numbered[1], depth + 1);
    if (prefix) return `${prefix} ${numbered[2]}`;
  }

  for (const [pattern, replacement] of PATTERNS[code] || []) {
    if (pattern.test(text)) return text.replace(pattern, replacement);
  }
  return null;
}

export function translate(code, input) {
  if (!input || code === 'en' || typeof input !== 'string') return input;

  const leading = input.match(/^\s*/)[0];
  const trailing = input.match(/\s*$/)[0];
  const core = input.slice(leading.length, input.length - trailing.length).replace(/\s+/g, ' ');
  if (!core) return input;

  const cacheKey = `${code}\u0000${core}`;
  if (cache.has(cacheKey)) return leading + cache.get(cacheKey) + trailing;

  const value = lookup(code, core);
  if (value) {
    cache.set(cacheKey, value);
    return leading + value + trailing;
  }
  return input;
}

export function useLanguage() {
  return useSyncExternalStore(
    subscribe,
    () => getState().settings?.language || 'English'
  );
}

export function useT() {
  const language = useLanguage();
  const code = languageCode(language);
  return useCallback((text) => translate(code, text), [code]);
}
