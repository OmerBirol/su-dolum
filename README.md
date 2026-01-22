# Su Dolum Servisi

Evden çıkmadan su doldurma hizmeti sunan web uygulaması.

## Özellikler

- ✅ Kullanıcı kayıt ve giriş sistemi
- ✅ Adres yönetimi (ekleme, düzenleme, silme)
- ✅ Sipariş oluşturma ve takibi
- ✅ Farklı su tipleri (Normal, Mineral, Alkali)
- ✅ Farklı boyutlar (19lt, 5lt, 1lt)
- ✅ Admin paneli (sipariş yönetimi)
- ✅ Responsive tasarım

## Kurulum

1. **Bağımlılıkları yükleyin:**
```bash
npm install
```

2. **MongoDB veritabanını başlatın:**
   - MongoDB'nin bilgisayarınızda kurulu ve çalışır durumda olduğundan emin olun

3. **.env dosyası oluşturun:**
   - Proje kök dizininde `.env` dosyası oluşturun
   - Aşağıdaki değişkenleri ekleyin:
```
PORT=3000
DB_URI=mongodb://localhost:27017
JWT_SECRET=your_secret_key_here_change_this_to_something_secure
```

4. **Uygulamayı başlatın:**
```bash
npm start
```

   Veya geliştirme modu için:
```bash
npm run dev
```

5. **Tarayıcıda açın:**
   - http://localhost:3000

## Kullanım

### Kullanıcı İşlemleri

1. **Kayıt Ol:** `/register` sayfasından yeni hesap oluşturun
2. **Giriş Yap:** `/login` sayfasından giriş yapın
3. **Adres Ekle:** Dashboard'dan veya `/addresses/new` sayfasından adres ekleyin
4. **Sipariş Ver:** `/orders/new` sayfasından yeni sipariş oluşturun
5. **Sipariş Takibi:** `/orders` sayfasından siparişlerinizi görüntüleyin

### Admin İşlemleri

- Admin rolüne sahip kullanıcılar `/orders/admin/all` sayfasından tüm siparişleri görüntüleyebilir
- Sipariş durumlarını güncelleyebilir

## Proje Yapısı

```
water_filling_service/
├── app.js                 # Ana uygulama dosyası
├── db.js                  # Veritabanı bağlantısı
├── package.json           # Proje bağımlılıkları
├── controllers/          # İş mantığı (controllers)
│   ├── userController.js
│   ├── orderController.js
│   ├── addressController.js
│   └── pageController.js
├── models/               # Veritabanı modelleri
│   ├── userModel.js
│   ├── orderModel.js
│   └── addressModel.js
├── routes/               # Route tanımlamaları
│   ├── userRoutes.js
│   ├── orderRoutes.js
│   ├── addressRoutes.js
│   └── pageRoutes.js
├── middlewares/          # Middleware'ler
│   └── authMiddleware.js
└── views/                # EJS şablonları
    ├── partials/
    ├── orders/
    ├── addresses/
    └── admin/
```

## Teknolojiler

- **Node.js** - Backend runtime
- **Express.js** - Web framework
- **MongoDB** - Veritabanı
- **Mongoose** - MongoDB ODM
- **EJS** - Template engine
- **Bootstrap 5** - CSS framework
- **JWT** - Authentication

## Notlar

- İlk admin kullanıcısını MongoDB'de manuel olarak oluşturmanız gerekebilir (role: "admin")
- Fiyatlar `orderController.js` dosyasındaki `calculatePrice` fonksiyonunda tanımlanmıştır
- Tüm şifreler bcrypt ile hash'lenir

## Lisans

ISC
