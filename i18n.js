// Metinler. Yeni dil eklemek için aynı anahtarlarla bir nesne ekleyin.
var TEXT={
tr:{subtitle:'Gölet bulmacası',play:'Oyna',daily:'Günlük bulmaca',levels:'Bölümler',settings:'Ayarlar',home:'Ana ekran',back:'Oyuna dön',close:'Kapat',
 undo:'Geri al',hint:'İpucu',reset:'Baştan',hintAgain:'Aynı ipucu',oneHint:'Bu bölümün tek ipucu buydu. Gerisi sende!',next:'Sonraki bölüm',first:'Baştan başla',replay:'Tekrar oyna',share:'Paylaş',copied:'Kopyalandı',
 pick:'Bölüm seç',level:(a,b)=>`Bölüm ${a} / ${b}`,day:d=>`Günlük · ${d}`,green:p=>`Bahçe %${p} yeşil`,
 start:'Ördeği aynı renk ve işaretli havuza sürükle.',more:n=>`Güzel! ${n} ördek daha yol bekliyor.`,dry:n=>`Az kaldı! ${n} kare hâlâ kuru. Yolları dolaştır.`,
 won:'Bahçe yemyeşil! Ördekler yola çıktı.',arrived:'Ördekler havuzda!',great:'Harika!',good:'Çok iyi!',ok:'Gölet hazır!',
 allIn:'Tüm ördekler havuzda',noHint:'İpucu kullanmadın',usedHint:'İpucu kullanıldı',target:(g,t)=>`Hedef ${g} · Süren ${t}`,
 time:(a,b)=>`Süre ${a}, hedef ${b}`,stars:n=>`${n} / 3 yıldız`,streak:n=>`${n} gün seri`,done:'bitti',
 sound:'Ses',music:'Müzik',vib:'Titreşim',lang:'Dil',on:'Açık',off:'Kapalı',wipe:'İlerlemeyi sil',sure:'Emin misin? Tekrar dokun',wiped:'İlerleme silindi',
 worlds:['Çayır','Dere','Göl','Bataklık','Şelale'],
 shareText:(d,s,t)=>`Duckstream günlük ${d}\n${s} ${t}`},
en:{subtitle:'A pond puzzle',play:'Play',daily:'Daily puzzle',levels:'Levels',settings:'Settings',home:'Home',back:'Back to game',close:'Close',
 undo:'Undo',hint:'Hint',reset:'Restart',hintAgain:'Same hint',oneHint:'That was the only hint for this level. Your turn!',next:'Next level',first:'Start over',replay:'Play again',share:'Share',copied:'Copied',
 pick:'Pick a level',level:(a,b)=>`Level ${a} / ${b}`,day:d=>`Daily · ${d}`,green:p=>`Garden ${p}% green`,
 start:'Drag each duck to the pool with its colour and symbol.',more:n=>n===1?'Nice! 1 duck still needs a path.':`Nice! ${n} ducks still need a path.`,dry:n=>n===1?'Almost! 1 tile is still dry. Bend the paths.':`Almost! ${n} tiles are still dry. Bend the paths.`,
 won:'The garden is green! Off they go.',arrived:'All ducks are home!',great:'Superb!',good:'Very good!',ok:'Pond complete!',
 allIn:'All ducks reached the pool',noHint:'No hints used',usedHint:'A hint was used',target:(g,t)=>`Target ${g} · You ${t}`,
 time:(a,b)=>`Time ${a}, target ${b}`,stars:n=>`${n} / 3 stars`,streak:n=>`${n} day streak`,done:'done',
 sound:'Sound',music:'Music',vib:'Vibration',lang:'Language',on:'On',off:'Off',wipe:'Erase progress',sure:'Sure? Tap again',wiped:'Progress erased',
 worlds:['Meadow','Creek','Lake','Marsh','Waterfall'],
 shareText:(d,s,t)=>`Duckstream daily ${d}\n${s} ${t}`}
};
