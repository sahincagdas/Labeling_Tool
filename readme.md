# Görsel Anotasyon Aracı (Image Annotation Tool)

Bu proje, görüntüler üzerinde şekil çizmek, düzenlemek ve etiketlemek için kullanılan bir görsel anotasyon aracıdır. 
Kullanıcılar, resimlere dikdörtgenler çizebilir, etiketler ekleyebilir ve düzenleyebilir. Özellikle makine öğrenimi 
projeleri için görüntü anotasyonu yapmak isteyenler için uygundur.

---

## Özellikler (Features)

### 1. Resim Yükleme ve Yönetimi (Image Upload and Management)
- Birden fazla resim ve JSON dosyası yükleyebilme.
- Yalnızca `.jpg`, `.jpeg` ve `.png` formatlarını destekler.
- Resimleri ve JSON dosyalarını isimlerine göre sıralar.
- Yüklenen resimleri bir liste halinde görüntüler.

### 2. Çizim ve Etiketleme (Drawing and Labeling)
- **Dikdörtgen Çizimi:** Fare ile sürükleyerek dinamik dikdörtgen oluşturma.
- **Etiketleme:** Dikdörtgenlere etiket ekleme veya mevcut etiketlerden seçim yapma.
- **Renk Atama:** Her etikete farklı bir renk atanır.

### 3. Dikdörtgen Yönetimi (Rectangle Management)
- **Dikdörtgen Taşıma:** Seçilen dikdörtgenleri fare ile taşıma.
- **Dikdörtgen Boyutlandırma:** Handle kullanarak dikdörtgenlerin boyutlarını değiştirme.
- **Dikdörtgen Silme:** `Delete` veya `Backspace` tuşları ile dikdörtgenleri silme.
- **Seçim ve Vurgu:** Fare ile seçim yapma ve seçilen dikdörtgenleri vurgulama.

### 4. JSON İşlemleri (JSON Operations)
- **JSON Oluşturma:** Çizim ve etiket bilgilerini JSON formatında kaydetme.
- **JSON İndirme:** Tüm resim ve verileri `.zip` dosyası olarak indirme.
- **JSON Doğrulama:** Yüklenen JSON dosyalarını kontrol etme ve geçersiz dosyalar için uyarı verme.

### 5. Görsel Özellikler (Visual Features)
- **Zoom ve Pan:** Fare tekerleği veya butonlar ile yakınlaştırma/uzaklaştırma.
- **Handle Hover:** Handle üzerine gelindiğinde vurgulama efekti.
- **Responsive Tuval:** Tuval, ekran boyutuna göre otomatik boyutlanır.

### 6. Kullanıcı Modları (User Modes)
- **Çizim Modu (Draw Mode):** Yeni dikdörtgenler çizebilmek için kullanılır.
- **Düzenleme Modu (Edit Mode):** Mevcut dikdörtgenleri düzenlemek için kullanılır.

### 7. Klavye Kısayolları (Keyboard Shortcuts)
- **Resim Geçişi:** `A` ve `D` tuşları ile resimler arasında gezinme.
- **Çizim/Düzenleme Modu:** `Q` ve `E` tuşları ile mod değişimi.
- **Zoom Kontrolü:** Fare tekerleği ile yakınlaştırma ve uzaklaştırma.
- **Silme:** `Delete` veya `Backspace` tuşları ile dikdörtgenleri silme.

---

### Kullanım (Usage)
1. Resim ve JSON dosyalarını yüklemek için "Upload" butonunu kullanın.
2. Çizim yapmak için "Draw Mode" modunu aktif edin.
3. Dikdörtgenleri seçmek ve düzenlemek için "Edit Mode" modunu aktif edin.
4. JSON dosyalarını kaydetmek için "Download All" butonunu kullanın.

---


