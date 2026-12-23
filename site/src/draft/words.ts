// Throwaway: the front page's words in the four languages its language box offers.
export interface Words { by: string; intro: string; see: string; story: string; color: string; colorText: string; language: string; languageText: string; hello: string; mode: string; modeText: string; system: string; light: string; dark: string; icons: string; iconsText: string; filled: string; outlined: string; round: string; roundText: string; sharp: string; standard: string; soft: string; density: string; densityText: string; compact: string; contrast: string; contrastText: string; high: string; show: string; showText: string; screen: string; width: string; phone: string; tablet: string; desktop: string; foundations: string; foundationsText: string; components: string; componentsText: string; patterns: string; patternsText: string; }
const en: Words = {
  by: 'Serupa, a design system by Diki', intro: '{n} React components that any project can start from, whether it’s a shop, a booking site or a dashboard. The boxes below change this page, so you can see how far they go.', see: 'See the components', story: 'Read the story',
  color: 'Color', colorText: '{n} brand colors. Choose one and the page takes it on, chameleon included.', language: 'Localization', languageText: 'Words, dates and reading direction change together. {n} languages are included.', hello: 'Hello!',
  mode: 'Light and dark', modeText: 'Follows the device until someone chooses.', system: 'System', light: 'Light', dark: 'Dark', icons: 'Icons', iconsText: 'Every icon is drawn both ways.', filled: 'Filled', outlined: 'Outline',
  round: 'Roundness', roundText: 'One setting for every corner.', sharp: 'Sharp', standard: 'Default', soft: 'Round', density: 'Density', densityText: 'More room, or more on the screen.', compact: 'Compact',
  contrast: 'Contrast', contrastText: 'Stronger text, lines and colors.', high: 'High contrast', show: 'Showcase', showText: '{n} example pages. Choose one and see it at three widths.', screen: 'Page', width: 'Width', phone: 'Phone', tablet: 'Tablet', desktop: 'Desktop',
  foundations: 'Foundations', foundationsText: 'Colors, type, spacing and icons.', components: 'Components', componentsText: '{n} parts, each with examples and a guide.', patterns: 'Patterns', patternsText: '{n} whole pages, such as sign in and checkout.',
};
const id: Words = {
  by: 'Serupa, sistem desain buatan Diki', intro: '{n} komponen React untuk memulai proyek apa pun, baik toko, situs pemesanan, maupun dasbor. Kotak-kotak di bawah mengubah halaman ini, jadi Anda bisa melihat sejauh mana komponennya bisa disesuaikan.', see: 'Lihat komponen', story: 'Baca ceritanya',
  color: 'Warna', colorText: '{n} warna merek. Pilih satu, lalu halaman ini ikut berubah, termasuk bunglonnya.', language: 'Pelokalan', languageText: 'Kata, tanggal, dan arah baca berubah bersamaan. Tersedia {n} bahasa.', hello: 'Halo!',
  mode: 'Terang dan gelap', modeText: 'Mengikuti perangkat sampai ada yang memilih.', system: 'Sistem', light: 'Terang', dark: 'Gelap', icons: 'Ikon', iconsText: 'Setiap ikon digambar dalam dua gaya.', filled: 'Penuh', outlined: 'Garis',
  round: 'Kelengkungan', roundText: 'Satu pengaturan untuk semua sudut.', sharp: 'Tajam', standard: 'Bawaan', soft: 'Bulat', density: 'Kerapatan', densityText: 'Lebih lega, atau lebih banyak isi di layar.', compact: 'Rapat',
  contrast: 'Kontras', contrastText: 'Teks, garis, dan warna yang lebih tegas.', high: 'Kontras tinggi', show: 'Contoh halaman', showText: '{n} contoh halaman. Pilih satu dan lihat dalam tiga lebar.', screen: 'Halaman', width: 'Lebar', phone: 'Ponsel', tablet: 'Tablet', desktop: 'Desktop',
  foundations: 'Fondasi', foundationsText: 'Warna, huruf, jarak, dan ikon.', components: 'Komponen', componentsText: '{n} bagian, masing-masing dengan contoh dan panduan.', patterns: 'Pola', patternsText: '{n} halaman utuh, seperti masuk dan pembayaran.',
};
const ja: Words = {
  by: 'Serupa、Dikiが作るデザインシステム', intro: 'ショップ、予約サイト、ダッシュボードなど、どんなプロジェクトもここから始められる{n}個のReactコンポーネントです。下のボックスでこのページそのものを変えて、どこまで変えられるかを確かめられます。', see: 'コンポーネントを見る', story: 'ストーリーを読む',
  color: 'カラー', colorText: '{n}のブランドカラー。選ぶとページ全体が変わります。カメレオンも一緒です。', language: 'ローカライズ', languageText: '言葉、日付、読む方向がまとめて変わります。{n}言語に対応しています。', hello: 'こんにちは！',
  mode: 'ライトとダーク', modeText: '選ぶまでは端末の設定に合わせます。', system: 'システム', light: 'ライト', dark: 'ダーク', icons: 'アイコン', iconsText: 'すべてのアイコンに2つの描き方があります。', filled: '塗り', outlined: '線',
  round: '角の丸み', roundText: 'ひとつの設定ですべての角が変わります。', sharp: '角', standard: '標準', soft: '丸', density: '密度', densityText: 'ゆったり、または一画面に多く。', compact: '狭め',
  contrast: 'コントラスト', contrastText: '文字、線、色をはっきりさせます。', high: '高コントラスト', show: 'ショーケース', showText: '{n}のサンプルページ。ひとつ選んで、3つの幅で見られます。', screen: 'ページ', width: '幅', phone: 'スマホ', tablet: 'タブレット', desktop: 'PC',
  foundations: '基礎', foundationsText: '色、文字、余白、アイコン。', components: 'コンポーネント', componentsText: '例とガイドが付いた{n}個の部品。', patterns: 'パターン', patternsText: 'ログインや購入手続きなど、{n}の完成したページ。',
};
const ar: Words = {
  by: 'Serupa، نظام تصميم من Diki', intro: '{n} مكوّن React يمكن أن يبدأ منها أي مشروع، سواء كان متجرًا أو موقع حجز أو لوحة معلومات. المربعات أدناه تغيّر هذه الصفحة نفسها لترى إلى أي حد يمكن تغييرها.', see: 'عرض المكونات', story: 'اقرأ القصة',
  color: 'اللون', colorText: '{n} لونًا للعلامة. اختر واحدًا فتتلوّن الصفحة به، والحرباء معها.', language: 'التوطين', languageText: 'تتغيّر الكلمات والتواريخ واتجاه القراءة معًا. تتوفر {n} لغة.', hello: 'مرحبًا!',
  mode: 'فاتح وداكن', modeText: 'يتبع إعداد الجهاز حتى يختار المستخدم.', system: 'النظام', light: 'فاتح', dark: 'داكن', icons: 'الأيقونات', iconsText: 'كل أيقونة مرسومة بالطريقتين.', filled: 'ممتلئة', outlined: 'مفرغة',
  round: 'استدارة الزوايا', roundText: 'إعداد واحد لكل الزوايا.', sharp: 'حادة', standard: 'افتراضي', soft: 'دائرية', density: 'الكثافة', densityText: 'مساحة أوسع، أو محتوى أكثر على الشاشة.', compact: 'مدمجة',
  contrast: 'التباين', contrastText: 'نصوص وخطوط وألوان أوضح.', high: 'تباين عالٍ', show: 'معرض الصفحات', showText: '{n} صفحة نموذجية. اختر واحدة وشاهدها بثلاثة أحجام.', screen: 'الصفحة', width: 'العرض', phone: 'هاتف', tablet: 'لوحي', desktop: 'حاسوب',
  foundations: 'الأسس', foundationsText: 'الألوان والخطوط والمسافات والأيقونات.', components: 'المكونات', componentsText: '{n} جزءًا، لكل منها أمثلة ودليل.', patterns: 'الأنماط', patternsText: '{n} صفحة كاملة، مثل تسجيل الدخول والدفع.',
};
export const WORDS: Record<string, Words> = { en, id, ja, ar };
export const fill = (text: string, n: number) => text.replace('{n}', String(n));
