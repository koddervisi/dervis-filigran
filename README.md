# Derviş Filigran — Ücretsiz, Sunucusuz Toplu Güvenlik Damgası & Filigran Stüdyosu

![Derviş Filigran Kapak](assets/cover.png)

> **Canlı Kullan (Türkçe):** https://koddervisi.github.io/dervis-filigran/  
> **Live App (English):** https://koddervisi.github.io/dervis-filigran/?lang=en

Kimlik fotokopisi, tapu, kira sözleşmesi veya ürün fotoğraflarını paylaşmadan önce tek tıkla **"SADECE RESMİ BAŞVURU İÇİNDİR · TARİH"** çapraz güvenlik damgası ve özel logo basan, yıllık abonelik isteyen filigran sitelerine karşı geliştirilmiş **%100 tarayıcı içi, sunucusuz, çift dilli (`TR` / `EN`) ve açık kaynak (0 TL)** toplu filigranlama aracı.

---

## Türkçe — Neden Derviş Filigran?

- **0 Byte Sunucuya Gider:** Kimlik kartın, tapu belgen ve sözleşmelerin cihazından hiç çıkmaz; tüm çizim ve ZIP paketleme (`Canvas 2D` + `JSZip`) %100 kendi tarayıcında çalışır.
- **Tek Tık Güvenlik Şablonları:**
  - **Kimlik / Başvuru Güvenlik Damgası** (`SADECE RESMİ BAŞVURU İÇİNDİR · 25.12.2026`)
  - **Emlak / İlan Koruma** (çapraz kopyalama koruması)
  - **Ürün / Mağaza Logosu** (köşe marka imzası + opsiyonel PNG logo yükleme)
- **Canlı Kontroller:** Çapraz tekrarlı (`Tile`), Merkez veya Köşe yerleşimi, opaklık, `-45°..45°` açı, yazı boyutu, sıklık ve renk seçici ile anlık önizleme.
- **Toplu ZIP İndirme:** Onlarca belgeyi tek tıkla damgalayıp tek `.zip` arşivi olarak indir — günlük kota, üyelik ve reklam yok.

---

## English — Why Derviş Watermark?

An open-source, **100% browser-only, zero-upload, bilingual (`TR` / `EN`) Batch Photo Watermark & ID/Document Security Stamp Tool**.

- **0 Bytes Sent to Any Server:** Sensitive ID copies, deeds, and contracts never leave your device (`Canvas 2D` + `JSZip`).
- **1-Click Security Presets:** Dated diagonal **ID / Application Security Stamp**, **Real Estate / Listing Guard**, and **Product / Store Logo** (with optional PNG logo stamp upload).
- **Live Controls & Batch ZIP Export:** Adjust diagonal tile density, opacity, angle (`-45°..45°`), font size, and color in real time, then export the entire batch as a single ZIP.

---

## Yerel Kurulum / Local Setup

```bash
git clone https://github.com/koddervisi/dervis-filigran.git
cd dervis-filigran
npm install
npm run dev
```

### Test ve Derleme / Test & Build

```bash
npm test
npm run build
npm run preview
```

## Lisans / License

[MIT](LICENSE) — Yazılımcı Derviş (`@koddervisi`)
