# Duckstream — Gölet Bulmacası

Aynı renkteki ördek ile havuzu su yoluyla birleştirdiğin bulmaca. 4x4'ten 7x7'ye, beş dünyada 140 bölüm ve her gün yeni bir bulmaca. Türkçe ve İngilizce.

Oynamak için klasörü bir web sunucusundan aç (örnek: `python3 -m http.server`) ya da GitHub Pages'i etkinleştir. `index.html` dosyasını doğrudan açmak da çalışır; yalnızca telefona kurma ve çevrimdışı kullanım `https` ister.

## Özellikler

- Dünyalar: Çayır, Dere, Göl, Bataklık, Şelale
- Günlük bulmaca (300 tahtalık havuz), gün serisi ve paylaşma
- Ayarlar: ses, müzik, titreşim, dil, ilerlemeyi silme
- Telefona ana ekran uygulaması olarak kurulur, çevrimdışı çalışır (`sw.js`)

## Kurallar

- Ördekten havuza parmağını sürükleyerek yol aç. Yollar kesişmez, yeni yol eskisini keser.
- Bütün bahçe sulanınca ördekler birlikte yola çıkar ve bölüm biter.
- Üç yıldız: bölümü bitir, ipucu alma, hedef sürenin altında kal (4x4: 10 sn, 5x5: 20 sn, 6x6: 35 sn, 7x7: 1 dk). Süre sonraki bölümü engellemez.
- Her rengin ayrı bir şekli de var, renk körlüğünde ayırt etmek için.

## Bölüm üretmek

```
g++ -O3 -march=native -o gen tools/gen.cpp
./gen <kenar> <renk> <kaya> <adet> <tohum>
```

Her satırda çözücünün gezdiği düğüm sayısı (zorluk ölçüsü) ve tek çözümlü bölüm yazar. Bölümleri `levels.js` sonuna ekle; kayıtlar sıraya bağlıdır. Yeni bölüm eklersen `WORLDS` dizisini de güncelle.

## Dosyalar

`game.js` oyun ve ekranlar, `levels.js` bölümler, `i18n.js` metinler, `fx.js` ses ve konfeti, `assets/game.css` stiller.

## Görsel tasarım

Stiller `assets/game.css`, giriş illüstrasyonu `assets/pond-cover.webp` dosyasında. Yedi renkli şeffaf, 256×256 kareli orijinal tüylü ördek atlası `assets/ducks.webp` olarak kullanılır. Seçili ördek, çizim esnasında ve kısa dokunuşta ayrı önden görünüm atlasını (assets/ducks-front.webp) kullanır. Ördek tonlarına uygun palet havuz çerçevesi, kanal ve yüksek kontrastlı eşleşme etiketleri arasında paylaşılır. Semboller karakter gövdesine değil hücre köşelerine yerleştirilir. Atlas yüklenemezse canvas çizimi kullanılır. Deneme amaçlı Blender modeli ve renderları arşiv olarak korunur (`tools/render_art.py`, `assets/clay-*.webp`). Oyun kuralları, bölümler ve ilerleme kayıtları değişmedi.

## Test

`node --test tests/game.test.cjs` ile 20 bölümün çözümünü, ipuçlarını, dokunma ve yol çakışmalarını, geri alma, süre ve kayıt durumunu denetle.
