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

Stiller `assets/game.css` dosyasında. Profesyonel minyatür oyuncak görünümü için tek bir özgün Blender ördek modeli, yedi kil malzemesi ve aynı ışık düzeni kullanılır. `assets/clay-ducks.webp` 7×256 piksel kare içeren şeffaf atlas, `assets/clay-pond.webp` ise aynı 3B modelden hazırlanan giriş sahnesidir. Renk paleti render edilen orta tonları esas alır; ördek, havuz, kanal ve eşleşme etiketleri aynı renk ailesindedir. Renk körlüğü için yüksek kontrastlı eşleşme sembolleri ördeğin dışında korunur. Görseller yüklenemezse önceki canvas çizimleri ile devam edilir. İlerleme kayıtları ve bulmaca kuralları korunmuştur.

Render kaynağı `tools/render_art.py` dosyasındadır. Blender 4.x (Cycles CPU) ve ImageMagick ile tekrar üretilebilir:

```sh
blender -b -t 6 --python tools/render_art.py -- /tmp/duckstream-art
magick /tmp/duckstream-art/duck[0-6].png -crop 288x288+16+16 +repage -resize 256x256 +append -quality 88 assets/clay-ducks.webp
magick /tmp/duckstream-art/cover.png -trim +repage -resize 610x610 -gravity center -background none -extent 640x640 -quality 89 assets/clay-pond.webp
```

Önceki görseller depoda arşiv olarak korunur. Yeni atlas ve sahne birlikte yaklaşık 46 KB boyutundadır; oyun sırasında 3B motor çalıştırılmaz.

## Test

`node --test tests/game.test.cjs` ile 20 bölümün çözümünü, ipuçlarını, dokunma ve yol çakışmalarını, geri alma, süre ve kayıt durumunu denetle.
