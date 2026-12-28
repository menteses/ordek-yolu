# Duckstream — Gölet Bulmacası

Aynı renkteki ördek ile havuzu su yoluyla birleştirdiğin bulmaca. 4x4'ten 7x7'ye 20 bölüm.

`index.html` dosyasını tarayıcıda aç, kurulum gerekmez.

## Kurallar

- Ördekten havuza parmağını sürükleyerek yol aç. Yollar kesişmez, yeni yol eskisini keser.
- Bütün bahçe sulanınca ördekler birlikte yola çıkar ve bölüm biter.
- Üç yıldız: bölümü bitir, ipucu alma, hedef sürenin altında kal (4x4: 10 sn, 5x5: 20 sn, 6x6: 35 sn, 7x7: 1 dk). Süre sonraki bölümü engellemez.
- Her rengin ayrı bir şekli de var, renk körlüğünde ayırt etmek için.

## Bölüm üretmek

`node gen.js` tek çözümlü bölümler üretip `levels.json` dosyasına yazar. Çıktıyı `game.js` içindeki `LEVELS` dizisine yapıştır. Boyut, renk ve kaya sayısı `gen.js` içindeki `plan` dizisinde.

## Görsel tasarım

Stiller `assets/game.css`, giriş illüstrasyonu `assets/pond-cover.webp` dosyasında. Yedi renkli şeffaf, 256×256 kareli orijinal tüylü ördek atlası `assets/ducks.webp` olarak kullanılır. Seçili ördek, çizim esnasında ve kısa dokunuşta ayrı önden görünüm atlasını (assets/ducks-front.webp) kullanır. Ördek tonlarına uygun palet havuz çerçevesi, kanal ve yüksek kontrastlı eşleşme etiketleri arasında paylaşılır. Semboller karakter gövdesine değil hücre köşelerine yerleştirilir. Atlas yüklenemezse canvas çizimi kullanılır. Deneme amaçlı Blender modeli ve renderları arşiv olarak korunur (`tools/render_art.py`, `assets/clay-*.webp`). Oyun kuralları, bölümler ve ilerleme kayıtları değişmedi.

## Test

`node --test tests/game.test.cjs` ile 20 bölümün çözümünü, ipuçlarını, dokunma ve yol çakışmalarını, geri alma, süre ve kayıt durumunu denetle.
