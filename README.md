# Ördek Yolu

Aynı renkteki ördek ile havuzu su yoluyla birleştirdiğin bulmaca. 4x4'ten 7x7'ye 20 bölüm.

`index.html` dosyasını tarayıcıda aç, kurulum gerekmez.

## Kurallar

- Ördekten havuza parmağını sürükleyerek yol aç. Yollar kesişmez, yeni yol eskisini keser.
- Bütün bahçe sulanınca ördekler birlikte yola çıkar ve bölüm biter.
- Üç yıldız: bölümü bitir, ipucu alma, hedef sürenin altında kal (4x4: 20 sn, 5x5: 35 sn, 6x6: 1 dk, 7x7: 1 dk 40 sn). Süre sonraki bölümü engellemez.
- Her rengin ayrı bir şekli de var, renk körlüğünde ayırt etmek için.

## Bölüm üretmek

`node gen.js` tek çözümlü bölümler üretip `levels.json` dosyasına yazar. Çıktıyı `index.html` içindeki `LEVELS` dizisine yapıştır. Boyut, renk ve kaya sayısı `gen.js` içindeki `plan` dizisinde.
