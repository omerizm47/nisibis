import type { PlaceCategory, VerificationStatus } from './category';

/** Bir mekan için kaynak/atıf kaydı. */
export interface PlaceSource {
  title: string;
  url?: string;
}

/** Galerideki ek bir görselin künyesi. Sırası, şehrin images.ts dizisiyle eşleşir. */
export interface PlaceImage {
  credit: string;
  license: string;
  sourceUrl: string;
}

/** Günün, bir mekana en çok yakışan bölümü. */
export type VisitMoment = 'morning' | 'midday' | 'golden';

/** Yapının tarihi. Kaynak yıl vermiyorsa yüzyıl yazılır; ikisi de yoksa alan hiç konmaz. */
export interface PlaceEra {
  year?: number;
  century?: number;
  /** Tarihin dayanağı: kitabe, yapım, kuruluş, tamamlanma ya da kaynaklardaki tarihleme. */
  basis: 'inscription' | 'built' | 'founded' | 'completed' | 'dated';
}

/**
 * Ziyareti planlamaya yarayan yapılandırılmış bilgiler. Hepsi aynı kaydın `history`,
 * `tips` ve `safetyNotes` metinlerinden çıkarılır; metinde olmayan bir şey yazılmaz.
 */
export interface PlaceVisit {
  era?: PlaceEra;
  /** İçine girilemez, yalnızca dışarıdan görülür. */
  exteriorOnly?: boolean;
  /**
   * Gidilmez, yalnızca hikâyesi okunur: yol tarifi ve uzaklık verilmez, rotaya ve "yakındakiler"e girmez.
   * `exteriorOnly` ile birlikte yazılır.
   */
  storyOnly?: boolean;
  /** İçine girilemeyen yerin en iyi göründüğü durak; yol tarifi oraya verilir. */
  viewFrom?: string;
  /** O durağa götüren düğmenin yazısı. */
  viewLabel?: string;
  /** Şehir merkezinden yürünmez, araç gerekir. */
  byCar?: boolean;
  /** Şehir saatiyle, "08:30" biçiminde. */
  hours?: { open: string; close: string; lastEntry?: string };
  /** Saatlerinde kaynaklar birbirini tutmuyor; yola çıkmadan sorulmalı. */
  askFirst?: boolean;
  /** Kapalı olduğu günler: 0 pazar .. 6 cumartesi. */
  closedDays?: number[];
  /** Açık ama çoğu yerin kapalı olduğu günler. */
  quietDays?: number[];
  best?: VisitMoment[];
  modestDress?: boolean;
  /** Kadın ziyaretçilerden başörtüsü beklenir. */
  headscarf?: boolean;
  shoesOff?: boolean;
  /** İbadete açık: namaz ya da ayin sırasında gezilmez. */
  worship?: 'mosque' | 'church';
}

/**
 * Turistik bir nokta (POI).
 *
 * Koordinat politikası:
 * - `latitude` / `longitude`: yalnızca resmî veya güvenilir bir harita kaynağından
 *   DOĞRULANDIĞINDA doldurulur. Aksi halde `null` kalır (KESİN KURAL).
 * - `approxLatitude` / `approxLongitude`: MVP haritasının çalışabilmesi için
 *   YAKLAŞIK konumdur; `coordinatesVerified` false ise arayüzde "yaklaşık" rozeti gösterilir.
 *
 * Not: `safetyNotes` alanı güvenlik tehdidi değil, nazik "Ziyaret Notları"
 * (ziyaret saatleri, ibadet mekânı görgüsü, fotoğraf nezaketi) içindir.
 */
export interface Place {
  id: string;
  name: string;
  slug: string;
  category: PlaceCategory;
  /** Adın altında yazan: ne olduğu, birkaç sözcükle. */
  what: string;
  shortDescription: string;
  longDescription: string;
  history: string;
  activities: string[];
  tips: string[];
  photoTips: string[];
  safetyNotes: string[];
  image: string;
  imageCredit: string;
  imageLicense: string;
  imageSourceUrl: string;
  /** Ana görsel fotoğraf değil, bu uygulama için yapılmış çizimdir. */
  drawn?: boolean;
  /** Ana görselden sonra gelen ek görseller. Boş ya da tanımsız olabilir. */
  gallery?: PlaceImage[];
  latitude: number | null;
  longitude: number | null;
  approxLatitude: number | null;
  approxLongitude: number | null;
  coordinatesVerified: boolean;
  estimatedVisitMinutes: number;
  visit: PlaceVisit;
  tags: string[];
  isFeatured: boolean;
  sources: PlaceSource[];
  verificationStatus: VerificationStatus;
}
