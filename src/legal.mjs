// Denedim yasal sayfaları. Metin değişince GUNCELLEME tarihini de değiştir.
export const GUNCELLEME = '4 Aralık 2026';

export default function legal({ CONTACT, BASE }) {
  const mail = `<a href="mailto:${CONTACT}">${CONTACT}</a>`;
  const L = (p, t) => `<a href="${BASE}${p}/">${t}</a>`;
  return [
    {
      slug: 'kvkk', title: 'KVKK Aydınlatma Metni',
      desc: 'Denedim kişisel verileri hangi amaçla ve nasıl işliyor? 6698 sayılı KVKK kapsamında aydınlatma metni.',
      html: `
<p>Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu'nun ("KVKK") 10. maddesi uyarınca, Denedim internet sitesini ("Site") kullanırken kişisel verilerinin nasıl işlendiğini anlatır.</p>

<h2>1. Veri sorumlusu</h2>
<p>Kişisel verilerin, veri sorumlusu sıfatıyla <b>Denedim</b> tarafından işlenir. Her türlü soru ve başvuru için: ${mail}</p>

<h2>2. Hangi verileri işliyoruz?</h2>
<ul>
<li><b>Kimlik ve iletişim:</b> e-posta adresin.</li>
<li><b>Hesap güvenliği:</b> şifren (geri çevrilemeyen özet olarak saklanır, biz de göremeyiz) ve oturum bilgilerin.</li>
<li><b>Kullanım kayıtları:</b> verdiğin oylar ("yaradı / biraz / yaramadı"), başlattığın takipler, takip cevapların ve süre bilgisi, bıraktığın notlar, yöntem önerilerin ve desteklerin; bunların tarih ve saatleri.</li>
<li><b>Sağlık verisi (özel nitelikli kişisel veri):</b> "Sağlık" kategorisindeki dertlerle ilgili oyların, takiplerin, notların ve önerilerin sağlık durumunla ilgili bilgi içerebilir. Bu kayıtlar <b>yalnızca ayrıca verdiğin açık rızaya dayanarak</b> işlenir (bkz. ${L('acik-riza', 'Açık Rıza Metni')}).</li>
<li><b>Bildirim bilgileri:</b> bildirimlere izin verirsen, cihazına bildirim gönderebilmemiz için tarayıcının oluşturduğu bildirim adresi ve şifreleme anahtarları.</li>
<li><b>İşlem güvenliği:</b> IP adresin, tarayıcı ve cihaz bilgilerin, erişim kayıtların. Bunlar sitenin ve veritabanının barındırıldığı hizmet sağlayıcıların sunucu kayıtlarında oluşur.</li>
</ul>
<p>Adını, telefonunu, adresini veya kimlik numaranı istemiyoruz. Notlarına kendini ya da başkasını tanıtan bilgi yazmamanı rica ederiz.</p>

<h2>3. Hangi amaçlarla işliyoruz?</h2>
<ul>
<li>Üyelik hesabını oluşturmak ve yönetmek, giriş yapmanı sağlamak,</li>
<li>Oy, takip, not ve öneri özelliklerini sunmak; oylarını sonradan görüp değiştirebilmeni sağlamak,</li>
<li>Kimliğinle ilişkilendirilemeyen toplu istatistikler (ör. "%68'i işe yaradı dedi") oluşturup sitede yayımlamak,</li>
<li>Başlattığın takipler için cevap zamanı geldiğinde seni bilgilendirmek,</li>
<li>Sahte oyları, spam'i ve kötüye kullanımı önlemek, bilgi güvenliğini sağlamak,</li>
<li>Başvurularını ve taleplerini yanıtlamak, hukuki yükümlülüklerimizi yerine getirmek.</li>
</ul>

<h2>4. Hukuki sebepler ve toplama yöntemi</h2>
<p>Kişisel verilerin, Site üzerindeki formlar ve etkileşimler aracılığıyla elektronik ortamda, otomatik yollarla toplanır ve şu hukuki sebeplere dayanılarak işlenir:</p>
<ul>
<li>Üyelik ve hizmetin sunulması için <b>bir sözleşmenin kurulması veya ifasıyla doğrudan ilgili olması</b> (KVKK m. 5/2-c),</li>
<li>Kayıtların tutulması gibi <b>hukuki yükümlülüklerin yerine getirilmesi</b> (KVKK m. 5/2-ç),</li>
<li>Güvenlik, kötüye kullanımın önlenmesi ve anonim istatistik gibi, temel hak ve özgürlüklerine zarar vermemek kaydıyla <b>meşru menfaatlerimiz</b> (KVKK m. 5/2-f),</li>
<li>Sağlık kategorisindeki kayıtlar için <b>açık rızan</b> (KVKK m. 6).</li>
</ul>

<h2>5. Kimlere aktarıyoruz?</h2>
<p>Kişisel verilerini satmıyor, reklam amacıyla kimseyle paylaşmıyoruz. Hizmeti sunabilmek için yalnızca şu altyapı sağlayıcılarıyla, veri işleyen sıfatıyla ve gerektiği kadar paylaşılır:</p>
<ul>
<li><b>Supabase</b>: veritabanı ve üyelik/giriş altyapısı. Sunucular Almanya'da (Frankfurt) bulunur.</li>
<li><b>GitHub (GitHub Pages)</b>: sitenin barındırılması. Siteyi ziyaret ettiğinde IP adresin ve tarayıcı bilgilerin sunucu kayıtlarında işlenir. Sunucular Türkiye dışında, ağırlıklı olarak ABD'dedir.</li>
<li><b>E-posta gönderim hizmeti</b>: hesap onayı ve şifre sıfırlama e-postalarının gönderilmesi.</li>
<li><b>Bildirim hizmetleri</b>: bildirimlere izin verdiysen, bildirimler cihazının üreticisinin hizmeti (Apple, Google veya Mozilla) üzerinden iletilir. Sağlık kategorisindeki bildirimlerde hangi dert için ne denediğin yazmaz.</li>
</ul>
<p>Bu sağlayıcıların sunucuları yurt dışında olduğundan verilerin yurt dışına aktarılır; bu aktarım KVKK'nın 9. maddesi çerçevesinde yapılır. Ayrıca, hukuken zorunlu olduğu hallerde yetkili kamu kurum ve kuruluşlarıyla paylaşılabilir.</p>
<p>Bıraktığın notlar ve toplu sonuçlar sitede herkese açık yayımlanır; notların yanında adın veya e-postan değil, yalnızca "Bir kullanıcı" yazar.</p>

<h2>6. Ne kadar süre saklıyoruz?</h2>
<p>Verilerin, hesabın açık olduğu ve hizmeti kullandığın sürece saklanır. Verilerini silmeni istediğinde veya sağlık verileri için rızanı geri çektiğinde ilgili kayıtlar silinir. Kişiyle hiçbir şekilde ilişkilendirilemeyen toplu istatistikler bu sürenin dışındadır. Hizmet sağlayıcıların güvenlik kayıtları ve yedekleri kendi saklama süreleri sonunda silinir.</p>

<h2>7. Hakların</h2>
<p>KVKK'nın 11. maddesi uyarınca; kişisel verilerinin işlenip işlenmediğini öğrenme, işlenmişse bilgi talep etme, işlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme, yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme, eksik veya yanlış işlenmişse düzeltilmesini isteme, KVKK'nın 7. maddesindeki şartlar çerçevesinde silinmesini veya yok edilmesini isteme, düzeltme ve silme işlemlerinin aktarıldığı üçüncü kişilere bildirilmesini isteme, münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhine bir sonuç çıkmasına itiraz etme ve kanuna aykırı işleme nedeniyle zarara uğraman halinde zararın giderilmesini talep etme haklarına sahipsin.</p>

<h2>8. Nasıl başvurabilirsin?</h2>
<p>Başvurunu, kayıtlı olduğun e-posta adresinden ${mail} adresine gönderebilirsin. Başvurun en geç 30 gün içinde ücretsiz olarak sonuçlandırılır.</p>
<p>Ayrıca Site'de giriş yaptıktan sonra sağ üstteki hesap menüsünden <b>Denedim verilerimi sil</b> ve <b>Sağlık rızamı geri çek</b> işlemlerini kendin yapabilirsin.</p>`,
    },
    {
      slug: 'acik-riza', title: 'Açık Rıza Metni (Sağlık Verileri)',
      desc: 'Sağlık kategorisindeki oy, takip ve notların işlenmesi için açık rıza metni.',
      html: `
<p>Denedim'de "Sağlık" kategorisindeki dertlerle (ör. boyun tutulması, baş ağrısı, uykusuzluk) ilgili verdiğin oylar, takip cevapların, notların ve önerilerin; bir sağlık sorunu yaşadığını veya bir yöntemi denediğini gösterebileceği için KVKK'ya göre <b>özel nitelikli kişisel veri</b> sayılır.</p>
<p>Bu nedenle bu kayıtları, ${L('kvkk', 'KVKK Aydınlatma Metni')}'nde anlatılanlara ek olarak, ancak senin açık rızanla işleriz.</p>

<h2>Neye rıza veriyorsun?</h2>
<ul>
<li>Sağlık kategorisindeki oylarının, takiplerinin, takip cevaplarının, notlarının ve önerilerinin <b>hesabınla ilişkilendirilerek saklanmasına</b>,</li>
<li>Bu kayıtların; oylarını sonradan görüp değiştirebilmen, takip sorularının sana sorulabilmesi ve <b>kimliğinle ilişkilendirilemeyen toplu istatistiklerin</b> oluşturulması amacıyla işlenmesine,</li>
<li>Bu kayıtların, veritabanı hizmet sağlayıcımız <b>Supabase</b>'in Almanya'daki (Frankfurt) sunucularında saklanmasına, dolayısıyla yurt dışına aktarılmasına.</li>
</ul>

<h2>Bilmen gerekenler</h2>
<ul>
<li>Rıza vermek tamamen isteğe bağlıdır. Vermezsen Sağlık kategorisinde oy veremezsin, ama diğer tüm kategorileri kullanmaya devam edersin.</li>
<li>Rızanı istediğin zaman, giriş yaptıktan sonra hesap menüsündeki <b>Sağlık rızamı geri çek</b> düğmesiyle ya da ${mail} adresine yazarak geri alabilirsin. Geri aldığında Sağlık kategorisindeki tüm oyların, takiplerin ve notların silinir.</li>
<li>Toplu sonuçlarda ve notlarda adın veya e-postan hiçbir zaman görünmez.</li>
</ul>
<p>Onay, Sağlık kategorisinde ilk kez oy vermek istediğinde ayrı bir pencerede, bu metnin özetiyle birlikte senden istenir.</p>`,
    },
    {
      slug: 'gizlilik', title: 'Gizlilik ve Çerez Politikası',
      desc: 'Denedim reklam ya da takip çerezi kullanmaz. Gizlilik ve çerez politikası.',
      html: `
<p>Kısaca: Denedim'de <b>reklam yok, takip çerezi yok, analiz aracı yok</b>. Kişisel verilerin nasıl işlendiğinin ayrıntısı ${L('kvkk', 'KVKK Aydınlatma Metni')}'nde.</p>

<h2>Çerezler ve tarayıcı depolaması</h2>
<p>Denedim reklam, pazarlama veya ziyaretçi takibi için çerez kullanmaz. Yalnızca giriş yaptığında oturumunun açık kalması için tarayıcının yerel depolama alanına (localStorage) bir oturum anahtarı kaydedilir. Bu, sitenin çalışması için zorunludur; çıkış yaptığında silinir.</p>

<h2>Üçüncü taraflar</h2>
<p>Site yazı tiplerini ve kodlarını kendi sunucusundan yükler; Google Fonts gibi dış kaynaklara bağlanmaz. Sayfalar GitHub Pages üzerinden, veriler Supabase üzerinden sunulur. Bu sağlayıcıların sunucu kayıtlarında IP adresin ve tarayıcı bilgilerin işlenir.</p>

<h2>Herkese açık olanlar</h2>
<p>Toplu oy sonuçları ve bıraktığın notlar herkese açıktır. Notların yanında yalnızca "Bir kullanıcı" yazar. Notlarına kendini veya başkalarını tanıtan bilgi yazma.</p>

<h2>Değişiklikler</h2>
<p>Bu politikayı güncellediğimizde sayfanın altındaki tarih değişir. Sorular için: ${mail}</p>`,
    },
    {
      slug: 'kullanim-sartlari', title: 'Kullanım Şartları',
      desc: 'Denedim kullanım şartları: içerik kuralları, sorumluluk ve üyelik koşulları.',
      html: `
<p>Denedim'e üye olarak veya siteyi kullanarak bu şartları kabul etmiş olursun.</p>

<h2>1. Denedim nedir?</h2>
<p>Denedim, insanların günlük dertlerde denedikleri yöntemlerin işe yarayıp yaramadığını paylaştığı bir platformdur. Sitedeki sonuçlar kullanıcıların kişisel deneyimlerinden oluşur.</p>

<h2>2. Tavsiye değildir</h2>
<p><b>Sitedeki hiçbir içerik tıbbi, veteriner, hukuki ya da teknik tavsiye değildir</b> ve bilimsel bir kanıt sunmaz. Bir yöntemin çok kişide işe yaramış olması senin için güvenli veya etkili olduğu anlamına gelmez. Sağlık şikâyetin sürüyor, ağırlaşıyor ya da seni endişelendiriyorsa bir doktora başvur; ilaç kullanmadan önce doktoruna veya eczacına danış. Acil durumda 112'yi ara. Evcil hayvanların için veterinerine, cihazların için yetkili servise danış.</p>

<h2>3. Üyelik</h2>
<ul>
<li>Üye olmak için 18 yaşını doldurmuş olman gerekir.</li>
<li>Her kişi tek hesap kullanabilir. Hesabının güvenliğinden sen sorumlusun.</li>
<li>Hesabın, ortak giriş altyapısı nedeniyle aynı e-posta ve şifreyle İkilem sitesinde de kullanılabilir.</li>
</ul>

<h2>4. Uyman gereken kurallar</h2>
<ul>
<li>Yalnızca gerçekten denediğin yöntemlere oy ver; dürüst ol.</li>
<li>Sahte oy, birden fazla hesap, bot veya otomatik araç kullanmak yasaktır.</li>
<li>Reklam, marka veya ürün tanıtımı, satış ya da yönlendirme bağlantısı paylaşma.</li>
<li>İlaç dozu önermek, tehlikeli veya yasa dışı yöntemleri teşvik etmek yasaktır.</li>
<li>Hakaret, nefret söylemi, taciz ve müstehcen içerik paylaşma.</li>
<li>Kendinin veya başkalarının adını, telefonunu, adresini ya da başka kişisel bilgisini yazma.</li>
</ul>

<h2>5. İçeriklerin</h2>
<p>Bıraktığın notlar ve önerilerin sana aittir. Bunları paylaşarak, Denedim'in bu içerikleri adın olmadan sitede yayımlamasına, toplu sonuçlarda kullanmasına ve gerektiğinde düzenlemeden kaldırmasına ücretsiz izin vermiş olursun.</p>

<h2>6. Denetim</h2>
<p>Kurallara aykırı olduğunu düşündüğümüz notları, önerileri ve oyları önceden haber vermeden gizleyebilir veya silebilir; kuralları ihlal eden hesapların kullanımını kısıtlayabiliriz.</p>

<h2>7. Sorumluluk</h2>
<p>Sitedeki deneyimler kullanıcılara aittir; doğruluklarını veya eksiksizliklerini garanti etmeyiz. Sitedeki bilgilere dayanarak yaptığın uygulamaların sorumluluğu sana aittir. Siteyi kesintisiz ve hatasız sunmak için çalışırız, ancak bunu garanti etmeyiz.</p>

<h2>8. Değişiklikler ve uygulanacak hukuk</h2>
<p>Bu şartları güncelleyebiliriz; güncel hali her zaman bu sayfadadır. Bu şartlar Türkiye Cumhuriyeti hukukuna tabidir. Sorular için: ${mail}</p>`,
    },
    {
      slug: 'iletisim', title: 'İletişim',
      desc: 'Denedim ile iletişime geç: öneri, hata bildirimi ve KVKK başvuruları.',
      html: `
<p>Öneri, hata bildirimi, uygunsuz içerik şikâyeti veya kişisel verilerinle ilgili başvuruların için bize e-postayla ulaşabilirsin:</p>
<p style="font-size:20px;font-weight:700">${mail}</p>
<h2>Kişisel veri başvuruları</h2>
<p>KVKK kapsamındaki başvurularını, kimliğini doğrulayabilmemiz için sitede kayıtlı olduğun e-posta adresinden gönder. Başvurun en geç 30 gün içinde ücretsiz yanıtlanır. Ayrıntılar ${L('kvkk', 'KVKK Aydınlatma Metni')}'nde.</p>
<h2>Uygunsuz içerik</h2>
<p>Kurallara aykırı bir not veya öneri gördüysen sayfanın bağlantısını ve notun ilk birkaç kelimesini yazman yeterli.</p>`,
    },
  ];
}
