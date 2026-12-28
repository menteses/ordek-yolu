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

Stiller `assets/game.css`, giriş illüstrasyonu `assets/pond-cover.webp` dosyasında; oyun içi karakter illüstrasyonu `assets/duck.webp` dosyasında. Yedi renkli, şeffaf 256×256 kareli sprite atlası `assets/ducks.webp` olarak oyuna yüklenir. Her ördek ve havuzun bulunduğu hücrede aynı küçük, yüksek kontrastlı eşleşme etiketi vardır; karakterin üzerinde sembol bulunmaz. Atlas yüklenemezse canvas çizimi kullanılır. Eski ilerleme kayıtlarının anahtarı değiştirilmedi; yarım kalan bölümdeki yollar, süre ve ipucu durumu da kaydedilir.

## Test

`node --test tests/game.test.cjs` ile 20 bölümün çözümünü, ipuçlarını, dokunma ve yol çakışmalarını, geri alma, süre ve kayıt durumunu denetle.
