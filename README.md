# Nisibis — Mardin ve Nusaybin Keşif Rehberi

**In English:** Nisibis is a free guide to **Mardin** and **Nusaybin** in southeastern Turkey, built with
**Expo / React Native** for Android and iOS. It opens on its own **map**, printed like a woodblock: real houses and
streets, with every place standing on it as a small picture with its name. Tap one to see what it is, why now, and
how to get there. Places, walks and missions each have their own tab.

Two cities live in one app. Each has its own places, walks, missions, story and progress, and switching between them
never resets anything. The map and all content work **offline**, with no backend and no account; progress is stored per
city on the device. The interface, the names, the short texts and the safety warnings are in **Turkish, English and
Arabic**; the longer texts are in Turkish for now.

The full documentation below is in Turkish.

---

Yukarı Mezopotamya'nın iki eski şehri için **ücretsiz** bir gezi rehberi. Android ve iOS'ta çalışan
bir **Expo / React Native** uygulamasıdır. Backend yoktur; içerik ve ilerleme cihazda durur.

---

## Tasarımın fikri

Uygulama haritayla açılır. Sokaklar ve evler gerçek yerlerindedir, her yapı haritanın üstünde kendi resmi
ve adıyla durur. Resme dokununca altta kartı çıkar: nedir, neden şimdi, nasıl gidilir.

**Dört sayfa, dört soru**

| Sayfa    | Sorusu                               |
|----------|--------------------------------------|
| Harita   | Neredeyim, çevremde ne var?          |
| Yerler   | Ne var, neyi gezdim?                 |
| Rotalar  | Şu kadar vaktim var, nereye gideyim? |
| Görevler | Orada ne yapayım?                    |

**Kolaylık kuralları**

- **Hatırlatma, tanıt.** Haritada numara ya da simge yoktur; yapının resmi ve adı vardır. Aynı yer her sayfada
  aynı resimle görünür. Numara yalnızca rota yürürken, durakların sırası olarak çıkar.
- **Alışılmış gibi davran.** Harita parmakla kayar, iki parmakla ya da çift dokunuşla yaklaşır, kart alttadır.
- **Az seçenek.** Her ekranda tek koyu düğme vardır. Süzgeç ve sıralama yoktur; liste zaten işe yarar sırayla gelir.
- **Hazır bir öneri.** Kart boş durmaz: günün saatine, güneşe ve kapalı günlere göre bir yer önerir ve nedenini söyler.
- **Önce gereken.** Yer sayfasında kapıda gereken bilgi üsttedir, uzun tarih isteyene açılır. "Burayı gezdim" hep
  elinin altındadır; dokununca sayfa şehrin resmine kayar ve yer gözünün önünde boyanır.
- **Yanlış dokunuş zararsızdır.** "Gezdim" geri alınır, harita kendi kendine kaymaz, tek dokunuşla bütüne dönülür.
- **Baskı yapma.** Seri, puan, süre sayacı, izin dilenme yoktur. Konum ancak düğmesine basınca istenir.
- **Tek kavrama tek söz.** "Yer" her sayfada yerdir; "durak" yalnızca rotanın içinde geçer.
- **Seçili olan hep aynı görünür.** Şehir, sayfa, dil ya da haritadaki yer: altında kalın bir çizgi vardır.
- **Üst ve alt sabittir.** İki şehir ve Ayarlar her sayfada aynı yerdedir.

**Görünüşü**

- **Resimler ve harita bir kalıp baskıdır.** Yöntem Mardin'in Süryani basmacılarından gelir: önce tahta kalıbın
  siyah çizgisi basılır, renkler sonra elle sürülür
  ([inceleme](https://dergipark.org.tr/tr/download/article-file/1264283)).
- **Harita gerçektir.** Evlerin planı OpenStreetMap'ten, yamaçların taraması NASA'nın yükseklik ölçümünden gelir.
- **Şehir dışı kahverengi levhayla gösterilir.** Türkiye yollarında tarihî yerlerin levhası bu renktedir.
- **Şehrin adı komşularının diliyle de yazar.** Haritada Mardin ile Nusaybin'in altında Kürtçe, Arapça ve
  Süryanice adları durur.
- **Resimdeki hayat gerçektir.** Damlarda yaz geceleri uyunan tahtlar, asılı çamaşır, taklacı güvercinler,
  uçurtmalar, dar sokakların eşeği. Gezilen yer resimde boyanır.
- **Gün Mardin'deki güneşle değişir.** Şehir resminin gündüz, gün batımı, alacakaranlık ve gece için dört ayrı
  boyası vardır. Gece görünüşünde haritadaki yapıların pencereleri yanar.
- **Kart, gölge, degrade ve süs simgesi yoktur**; bir şey çizilmişse bir işi vardır.
- **Hiçbir inanç ya da dil ötekinin önüne geçmez.** Şehir adları bölgede konuşulan dillerin hepsinde, aynı boyda
  yazılır. Haritada kiliseyle camiyi ayıran renk yoktur.

Sayfalar bezin renginde açılır; Ayarlar'da "Gece" ve şehirle birlikte değişen "Şehrin ışığı" seçilebilir.
Yazı renkleri `tests/print.test.mjs` ile WCAG AA karşıtlığında, haritadaki adların her telefonda sığması ve her
resme dokunulabilmesi `tests/map.test.mjs` ile korunur.

---

## Teknolojiler

- Expo SDK 54, React Native 0.81, TypeScript, expo-router
- react-native-gesture-handler, react-native-reanimated (harita), expo-location, react-native-svg
- i18next, expo-localization, AsyncStorage
- Yazı tipleri: adlar ve metin için **Alegreya**, bilgi satırları için **Alegreya Sans**, Arapça için
  **Amiri**

---

## Kurulum

Gereksinimler: **Node.js 18+** ve **npm**. Harita uygulamanın kendisindedir; Expo Go'da da tam çalışır.

```bash
# Bağımlılıkları yükle
npm install

# Expo paket sürümlerini SDK ile hizala (önerilir)
npx expo install --fix

# Sağlık kontrolü
npx expo-doctor
```

## Çalıştırma

```bash
# Geliştirme sunucusunu başlat
npm run start

# Tip kontrolü
npm run typecheck

# Lint
npm run lint

# Harita, güneş hesabı, öneri, arama, ilerleme ve renk karşıtlığı (Node 22.18+)
npm test

# Veri bütünlüğü: her derlemeden önce
npm run validate
```

### Android testi

```bash
# Geliştirme derlemesi oluşturup cihaza/emülatöre kur
npx expo run:android
```

- Android emülatörü (Android Studio) açık olmalı veya bir cihaz USB ile bağlı/hata ayıklama açık olmalı.
- Konum izni ancak haritadaki konum düğmesine basınca istenir; reddedilse de harita çalışır.

### iOS testi (yalnızca macOS)

```bash
npx expo run:ios
```

- Xcode ve iOS Simulator kurulu olmalı. İlk derlemede `cd ios && pod install` gerekebilir.

---

## Harita

Harita uygulamanın kendi bileşenidir (`src/components/PictureMap.tsx`); iOS, Android ve web'de aynı koddur.
Google ya da Apple haritası, anahtar, hesap ve internet gerekmez.

- **Paftalar** `scripts/generate-map.mjs` ile basılır: yöre, iki şehrin çevresi, iki şehir (eski şehir daha
  ayrıntılı) ve şehir dışındaki yedi yer. Sokak adları ayrı katmandadır, yaklaşınca belirir.
- **Yapıların resimleri** `scripts/prints/pins.ts` içinde çizilir, `scripts/generate-pins.mjs` ile kesilir. Haritadaki
  adlar üç dilde ayrı görsellerdir.
- **Yerleşim**: şehrin bütünü görünürken yapılar sokakların üstünde ve altında iki sıra durur, her birinden gerçek
  yerine bir çizgi iner; yaklaştıkça yerlerine otururlar. Payları `scripts/arrange-pins.mjs` bulur ve `scripts/prints/arrangement.json`
  içine yazar. Şehir dışındakilerin yöre haritasındaki payı elle verilir: `generate-pins.mjs` içindeki `far`.
- Askerî alanların içi çizilmez. Mardin Kalesi'nin oturduğu kayanın üstü de boş bırakılır.
- Harita verisi ODbL lisanslıdır; haritanın üstündeki "© OpenStreetMap contributors" yazısı kaldırılamaz.
  Yükseklikler NASA SRTM'dendir (kamu malı).
- **Rotaların izi** gerçek sokaklardan geçer: `scripts/generate-paths.mjs` yürünen ayakları sokak ağından,
  arabayla gidilenleri karayollarından bulur, haritaya basar ve yolun uzunluğunu yazar. Ekrandaki mesafeler budur.
  Askerî alana giren sokaklar ağda yoktur; kalenin ayağı bakış noktasından başlar.
- **Ne kadar yaklaşılır**: çizim nerede ne kadar ayrıntılıysa o kadar (`PictureMap.tsx` içindeki `MOST`).
- **iPhone**: `scale` ile yüzde ikiye inen bir katmandaki görsel iPhone'da hiç çizilmez; Android ve tarayıcı bunu
  göstermez. Paftalar bu yüzden tek tek, `scaleX` ve `scaleY` ile küçülür.
- **Hız**: kaydırırken yalnızca iki katman kımıldar, paftaların ve resimlerin yeri ancak yakınlık değişince hesaplanır.
  Bellekte yalnızca yakındaki paftalar ile bakılan şehrin resimleri durur.

---

## Proje yapısı

```
app/
  _layout.tsx              # Kök: yazı tipleri, dil, tema, sağlayıcılar, yön (RTL)
  (tabs)/
    index.tsx              # Harita: ilk soru, öneri, seçilen yerin kartı, rota yürüyüşü
    places.tsx             # Yerler: şehrin resmi, arama; yürüyerek ve arabayla gidilenler, gidilmeyip okunanlar
    routes.tsx             # Rotalar, kısadan uzuna
    missions.tsx           # Görevler: yürüyerek, arabayla ve her yerde yapılanlar
  place/[id].tsx           # Yer
  route/[id].tsx           # Rota
  story.tsx  settings.tsx  privacy.tsx
src/
  art/                     # print.ts (günün saatleri); prints.ts, pins.ts, sheets.ts ve paths.ts üretilir
  brand/                   # Şehir adları, dört ikon
  components/              # PictureMap, Header, PlaceCard, RoadSign, WhereAmI, Print, PlaceRow, PinPicture, ...
  data/<sehir>/            # places.json, routes.json, tasks.json, images.ts
  hooks/                   # useMapLayout, useContent (adların çevirisi), useCity, useProgress, useWalk, useHost, ...
  theme/                   # palette (gündüz/gece), typography, ThemeProvider
  utils/                   # camera ve spots (harita hesabı), world (izdüşüm), sun, host (öneri), route, ...
  i18n/                    # Arayüz: tr.json, en.json, ar.json. Yer ve rota adları: content.en.json, content.ar.json
scripts/
  prints/                  # Kalıplar: şehir resimleri, haritadaki yapılar, boyalar, baskı tezgâhı
  fetch-terrain.mjs        # Yükseklikleri bir kez indirir
  generate-map.mjs         # Paftalar
  generate-paths.mjs       # Rotaların sokaklardaki izi ve uzunluğu
  generate-pins.mjs        # Haritadaki yapıların resimleri
  arrange-pins.mjs         # Resimlere birbirini örtmeyecek yer bulur
  generate-prints.mjs      # Şehir resimleri: dört saat, yer yer boyanan parçalar
  generate-launch-assets.mjs  generate-store-graphics.mjs   # Uygulama simgesi ve mağaza görselleri
  validate-data.mjs        # Veri ve resim bütünlüğü
tests/                     # node --test
```

---

## Yeni mekan nasıl eklenir

1. İlgili şehrin `places.json` dosyasına kaydı ekle (alanlar `src/types/place.ts` ile uyumlu olmalı).
2. Görselleri `assets/images/places/<sehir>/` altına koy, `images.ts` içinde eşle.
3. `src/i18n/content.en.json` ve `content.ar.json` içine adını ve kısa tanıtımını yaz. Girilemeyen yerin uyarısı,
   gidilmeyen yerin hikâyesi de her dilde yazılır.
4. `scripts/prints/pins.ts` içinde yapının harita resmini çiz, `scripts/generate-pins.mjs` içinde üç dildeki kısa
   adını yaz.
5. `scripts/prints/<sehir>.ts` içinde yapıyı şehir resmindeki yerine çiz ve `stops` listesine ekle.
6. `npm i --no-save sharp fontkit`, sonra `node scripts/generate-pins.mjs` ve `node scripts/generate-prints.mjs`.
7. `node scripts/arrange-pins.mjs <sehir>` haritada yer açar; ardından `generate-pins.mjs` bir kez daha çalıştırılır.
8. `npm run validate` ve `npm test` eksik kalan adımı söyler.

### Ziyaret bilgisi

Önerileri, uyarıları ve "Gitmeden bil" bölümünü `visit` alanı besler. **Yalnızca aynı kaydın kaynaklı
metinlerinde geçen bilgi yazılır**; bilinmeyen alan hiç konmaz, uygulama da o konuda bir şey söylemez.

```jsonc
"visit": {
  "era": { "year": 1385, "basis": "inscription" },   // ya da { "century": 13, "basis": "built" }
  "hours": { "open": "08:30", "close": "17:30", "lastEntry": "17:10" },
  "closedDays": [1],            // 0 pazar .. 6 cumartesi
  "quietDays": [0],             // açık ama çoğu yer kapalı
  "best": ["morning", "golden"], // morning | midday (yalnızca yazın önerilir) | golden
  "byCar": true, "modestDress": true, "headscarf": true, "shoesOff": true,
  "worship": "mosque",          // mosque | church: namaz ya da ayin sırasında gezilmez
  "askFirst": true,             // kaynaklar saatlerde birbirini tutmuyor: "gitmeden sor" yazar, telefonu verir
  "exteriorOnly": true, "viewFrom": "zinciriye-medresesi", "viewLabel": "Zinciriye terasına git",
  "storyOnly": true             // exteriorOnly ile birlikte, viewFrom olmadan: gidilmez, yalnızca okunur
}
```

> **Güvenlik kuralı:** İçine girilemeyen yerde (`exteriorOnly`) `viewFrom` zorunludur. Yol tarifi
> oranın kapısına değil, göründüğü yere verilir. Mardin Kalesi askerî bölgedir.
>
> Yanına hiç gidilmemesi gereken yer (`storyOnly`) yalnızca okunur: yol tarifi, uzaklık ve paylaşılan konum
> verilmez; rotalara, önerilere ve "Yakındakiler"e girmez. Suriye sınırı mayınlı askerî bölgedir.

### Görseller ve galeri

Her mekanın görselleri `src/data/<sehir>/images.ts` içinde bir **dizi** olarak durur. Dizinin ilk
elemanlı ana görseldir ve künyesi mekanın `imageCredit` / `imageLicense` / `imageSourceUrl`
alanlarından gelir; kalan elemanlar `gallery` dizisiyle **sırayla** eşleşir. Her fotoğrafın künyesi
kendi köşesinde yazar.

Özgürce kullanılabilen fotoğrafı bulunmayan yerin resmi çizilir (`"drawn": true`): Gırnavaz Höyüğü'nünki
`scripts/prints/girnavaz.ts` içindedir, `generate-prints.mjs` ile basılır ve köşesinde "Bu uygulama için çizildi"
yazar. İzinli bir fotoğraf bulununca yerine konur, `drawn` silinir.

`node scripts/validate-data.mjs` paketlenmiş görsel sayısı ile künye sayısının eşit olmasını ve
her galeri kaydında `credit`, `license`, `sourceUrl` bulunmasını zorunlu tutar, böylece yanlış
atıf yapılamaz.

## Yeni rota nasıl eklenir

İlgili şehrin `src/data/<sehir>/routes.json` dosyasına ekle; `poiIds`, aynı şehrin `places.json`
içindeki mevcut `id`'lere referans vermelidir:

```json
{
  "id": "ornek-rota",
  "title": "Örnek Rota",
  "description": "Açıklama",
  "estimatedDuration": "≈ 2 saat",
  "poiIds": ["mor-yakup-kilisesi", "zeynel-abidin-camii"],
  "difficulty": "kolay",
  "recommendedTime": "sabah",
  "highlights": ["Öne çıkan 1"],
  "safetyNotes": ["Nazik ziyaret notu"]
}
```

`recommendedTime` şunlardan biridir: `sabah`, `erken`, `zanaat`, `gunboyu`, `sabah_aksam`. Metinleri üç dilde
`src/i18n` içindeki `routes.when_*` anahtarlarındadır.

`estimatedDuration` içindeki saatler ("≈ 4-5 saat") ayrıştırılıp seçili dilde yazılır ve rotalar buna
göre sıralanır. Duraklarda geçen süreyle yolun toplamından kısa yazılamaz; `npm run validate` bunu denetler.

Adını ve açıklamasını `src/i18n/content.en.json` ve `content.ar.json` içine de yaz, sonra
`node scripts/generate-paths.mjs` ile izini haritaya bas (sokak verisi için önce `generate-map.mjs` çalışmış olmalı).

## Yeni görev nasıl eklenir

İlgili şehrin `tasks.json` dosyasına `id`, `title`, `description`, `relatedPoiId`, `points` ve `category` ile ekle;
başlığını ve açıklamasını `src/i18n/content.en.json` ile `content.ar.json` içine de yaz.

`relatedPoiId` bir mekana bağlıysa o mekanın `id`'si, değilse `null` olur. Bütün görevler Görevler
sayfasında, bir yere bağlı olanlar o yerin sayfasında da görünür. Bağlı görev yapılınca yeri de gezilmiş
sayılır; ilerleme gezilen yer sayısıdır. Görev uygulamanın içinde yapılıyorsa (hikâyeyi okumak gibi) `"opens": "story"`
eklenir, satırın altında sayfanın bağlantısı çıkar.

## Yeni şehir nasıl eklenir

Veri klasörünü oluştur, `CityId` birleşimine ve `src/data/cities.ts` kaydına ekle, resimlerini
`scripts/prints/` altında çiz, `cityNames.ts` ve `story.<sehir>` metinlerini
üç dilde doldur, `scripts/` altındaki betiklerin listelerine ve `src/utils/spots.ts` içindeki `TOWNS` kaydına ekle.

---

## Gerçek koordinatlar nasıl güncellenir

1. Resmî/güvenilir bir harita kaynağından (örn. resmî turizm kaynakları, açık harita verisi)
   doğru enlem/boylamı bul.
2. İlgili mekanda `latitude` ve `longitude` değerlerini gir.
3. `coordinatesVerified` alanını `true` yap.
4. İsteğe bağlı: `approxLatitude` / `approxLongitude` aynı kalabilir (yedek olarak kullanılmaz).
5. Doğrulanmış konumlarda "yaklaşık" notu otomatik kaybolur.

> Kural: Koordinat kesin değilse `latitude`/`longitude` **null** kalmalı; harita yalnızca
> `approx*` değerlerini "yaklaşık" etiketiyle gösterir.

---

## Kaynak doğrulama süreci

1. Her tarihî iddia için en az bir **güvenilir kaynak** (`sources[]`) ekle.
2. Doğrulanmamış içeriği `verificationStatus: "needs_review"` ile işaretle.
3. `docs/research/nusaybin-tourism-research.md` içindeki **TODO** listesini güncel tut.
4. Görseller için lisans ve atıfı dosya sayfasından doğrula; `imageCredit` / `imageLicense` alanlarını kesinleştir.
5. Emin olunmayan tarihler "rivayete göre / kaynaklara göre" çerçevesinde sunulmalı; **uydurma yapılmamalı**.

---

## Gizlilik notları

- Uygulama **ücretsizdir** ve **hesap/giriş istemez**.
- Konum **yalnızca uygulama açıkken** haritada kullanılır.
- Konum **sunucuya gönderilmez**; cihazdan çıkmaz.
- **Kişisel veri toplanmaz.** (Bkz. uygulama içi Gizlilik ekranı.)

---

## Diller

- `tr`, `en` ve `ar` dosyaları **aynı anahtar kümesine** sahiptir; eksik anahtar `tr`'ye düşer.
- Uygulama telefonun diliyle açılır; desteklenmeyen dillerde İngilizce karşılar.
- Arapçada düzen bütünüyle sağdan soladır. Coğrafya aynalanmaz: resim ve harita batıdan doğuya kalır.
- Yer ve rota adları, kısa tanıtımlar, haritadaki yazılar ve güvenlik uyarıları üç dildedir (`content.*.json`).
- **Uzun metinler henüz yalnızca Türkçedir**; başka dilde yer sayfası onları tek bir "Türkçe" bölümünde toplar.

---

## Yayın notu

Yeni native modül eklenmedi, `app.json` ile uygulama simgesi ve açılış ekranı da değişmedi. Arayüzün
tamamı mevcut 1.0.1 derlemelerine OTA ile gidebilir.

**Taşınan görsel:** içeriği mağazadaki Android paketindekiyle aynı olan görsel güncellemeyle yeniden inmez, telefon
onu paketin içinde bugünkü klasör adıyla arar. Klasörü değişen görsel bu yüzden telefonda boş kalır; Expo Go ve
tarayıcı bunu göstermez. `npm run validate` bunu yakalar. Yeni bir mağaza sürümü derlenirken
`node scripts/validate-data.mjs --store` ile o sürümün görselleri `scripts/store-assets.json` içine kaydedilir.

---

## Lisans / içerik notu

Görseller Wikimedia Commons katkıcılarına aittir ve cihazda paketlenir. Her mekan kaydında
`imageCredit`, `imageLicense` ve `imageSourceUrl` alanları bulunur; galerideki her ek görselin
künyesi de `gallery` içinde ayrı durur. Atıf her fotoğrafın köşesinde yazar.

Commons'tan gelen bütün görsellerin lisansı ve yazarı Commons API'sinden okunarak doldurulmuştur
(CC BY 3.0, CC BY-SA 3.0, CC BY-SA 4.0 ve kamu malı). Suriye Sınırı'nın 1911 tarihli iki fotoğrafı Newcastle
Üniversitesi'ndeki Gertrude Bell Arşivi'ndendir (CC BY-SA 4.0). Üç Nusaybin kaydının görselinin izni ise belli
değildir: Kültür İnanç Parkı'nın fotoğrafı Sinan Doğan'a aittir, Kaçakçılar Çarşısı ve Güzel
Züccaciye kayıtlarında ise künye alanı boştur ve bu durumda uygulama künye satırını hiç
göstermez. Bu iki kayda fotoğraf eklenirken künyesinin de girilmesi gerekir.

Nisibis, Nusaybin Turizm İşletmeleri ve Otelciler Derneği'nin (NUSTOD) desteğiyle hazırlanır. Bu destek üç
yerde yazar: açılışta, ilk ekranda haritanın altında ve Ayarlar'da (`src/components/PartnerCredit.tsx`). Amblem
derneğindir (`assets/nustod.webp`), renkleri değiştirilmez.

Harita verisi © OpenStreetMap contributors (ODbL). Süryanice, Ermenice ve Yunanca şehir adlarının
çizgileri Noto Sans'tan alınmıştır (SIL Open Font License 1.1).
