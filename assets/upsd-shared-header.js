const headerStyles = new URL("upsd-shared-header.css?v=25", document.currentScript.src).href;

document.addEventListener("DOMContentLoaded",()=>{
  const host = document.querySelector("upsd-site-header");
  if (!host) return;

  const root = host.attachShadow({mode: "open"});
  root.innerHTML = `<link rel="stylesheet" href="${headerStyles}">
<div class="upsd-header-shell" hidden>
  <aside class="side-rail" aria-label="Quick access">
    <div class="rail-top" aria-hidden="true">
    </div>
    <div class="rail-actions">
      <div class="rail-language">
        <button class="rail-action rail-language-toggle" type="button" aria-label="Change language" aria-expanded="false"><svg class="rail-language-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"></circle><path d="M3.5 12h17M12 3.5c2.4 2.35 3.65 5.18 3.65 8.5S14.4 18.15 12 20.5C9.6 18.15 8.35 15.32 8.35 12S9.6 5.85 12 3.5"></path></svg><span class="rail-language-code">EN</span></button>
        <div class="rail-language-menu" role="menu" aria-label="Language options">
          <button type="button" data-language="en" role="menuitem">EN</button>
          <button type="button" data-language="tr" role="menuitem">TR</button>
          <button type="button" data-language="ar" role="menuitem">AR</button>
        </div>
      </div>
      <button class="rail-action rail-search-toggle" type="button" aria-label="Search the site"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="5.8"></circle><path d="m15.2 15.2 5 5"></path></svg></button>
    </div>
    <div class="rail-bottom">
      <a href="#ana" aria-label="Back to top"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6.5 10.5 12 5l5.5 5.5"></path></svg></a>
    </div>
    <div class="rail-search-panel" aria-hidden="true">
      <form class="rail-search-form">
        <label for="upsd-site-search">Search</label>
        <div>
          <input id="upsd-site-search" type="search" placeholder="Search UPSD"><button type="submit" aria-label="Search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="5.8"></circle><path d="m15.2 15.2 5 5"></path></svg></button>
        </div>
      </form>
    </div>
  </aside>
  <header class="header">
    <div class="head-inner">
      <nav class="header-left" aria-label="Sol menü">
        <div class="menu-item">
          <button class="menu-trigger">Kurumsal <span class="caret">⌄</span></button>
          <div class="mega cols-3">
            <div class="mega-column">
              <a href="kurumsal.html">Kuruluş Öykümüz</a>
              <a href="kurumsal.html#hikayemiz" data-content-url="hikayemiz.html">Hikâyemiz</a>
              <a href="kurumsal.html#etik-degerler" data-content-url="etik-degerler.html">Etik Değerler</a>
            </div>
            <div class="mega-column">
              <a href="neler-yapiyoruz.html">Neler Yapıyoruz?</a>
              <a href="neler-yapabilirsiniz.html">Neler Yapabilirsiniz?</a>
              <a href="rakamlarla-upsd.html">Rakamlarla Upsd</a>
            </div>
            <div class="mega-column">
              <a href="kurumsal.html#yonetim" data-content-url="yonetim-kurulu.html">Yönetim Kurulu</a>
              <a href="faaliyet-raporu.html">Faaliyet Raporu</a>
              <a href="kurumsal-kimlik.html">Kurumsal Kimlik Kılavuzu</a>
              <a href="sikca-sorulan-sorular.html">Sıkça Sorulan Sorular?</a>
            </div>
          </div>
        </div>
        <div class="menu-item">
          <button class="menu-trigger">Organizasyon <span class="caret">⌄</span></button>
          <div class="mega cols-2">
            <div class="mega-column">
              <a href="onursal-baskanlar.html">Onursal Başkanlarımız</a>
              <a href="mutevelli-heyet.html">Mütevelli Heyet</a>
              <a href="kurumsal.html#yonetim" data-content-url="yonetim-kurulu.html">Yönetim Kurulu</a>
              <a href="bilim-kurulu.html">Bilim Kurulu</a>
              <a href="genel-merkez-ekibi.html">Genel Merkez Ekibi</a>
            </div>
            <div class="mega-column">
              <a href="temsilcilikler.html">Temsilciliklerimiz</a>
              <a href="is-ortaklari.html">İş Ortaklarımız</a>
              <a href="sponsorlar.html">Sponsorlarımız</a>
            </div>
          </div>
        </div>
        <div class="menu-item">
          <button class="menu-trigger">Projeler <span class="caret">⌄</span></button>
          <div class="mega cols-2 projects-menu">
            <div class="mega-column">
              <h3 class="mega-title"><a href="sanat-markalari.html">Sanat Markalarımız</a></h3>
              <a href="nova-sanat.html">Nova Sanat</a>
              <a href="zumrudu-ankara-muzikali.html">Zümrüdü Ankara Müzikali</a>
              <a href="the-colors-of-turkiye.html">The Colors of Türkiye</a>
              <a href="mektebim-yildizlari.html">Mektebim Yıldızları</a>
              <span class="mega-image art"></span>
            </div>
            <div class="mega-column">
              <h3 class="mega-title"><a href="spor-markalari.html">Spor Markalarımız</a></h3>
              <a href="basketbol-gelisim-merkezi.html">Basketbol Gelişim Merkezi</a>
              <a href="voleybol-gelisim-merkezi.html">Voleybol Gelişim Merkezi</a>
              <a href="futsal-gelisim-merkezi.html">Futsal Gelişim Merkezi</a>
              <span class="mega-image sport"></span>
            </div>
          </div>
        </div>
        <div class="menu-item">
          <button class="menu-trigger">Faaliyetlerimiz <span class="caret">⌄</span></button>
          <div class="mega cols-1">
            <div class="mega-column">
              <a href="upsd-calistaylari.html">Upsd Çalıştayları</a>
              <a href="enstitu.html">Enstitü</a>
              <a href="sempozyumlar.html">Sempozyumlar</a>
              <a href="konferanslar.html">Konferanslar</a>
              <a href="odul-toreni.html">Ödül Töreni</a>
              <a href="panel-ve-seminerler.html">Panel ve Seminerler</a>
            </div>
          </div>
        </div>
      </nav>
      <a class="header-logo" href="index.html" aria-label="UPSD ana sayfa"><img src="assets/upsd-yatay-header-trim.png?v=1" alt="UPSD logosu"></a>
      <nav class="header-right" aria-label="Sağ menü">
        <div class="menu-item">
          <button class="menu-trigger">Kütüphane <span class="caret">⌄</span></button>
          <div class="mega cols-2 library-menu">
            <div class="mega-column">
              <h3 class="mega-title"><a href="ulusal-yayinlar.html">Ulusal Yayınlar</a></h3>
              <a href="ulusal-sanat-yayinlari.html">Sanat Yayınları</a>
              <a href="ulusal-spor-yayinlari.html">Spor Yayınları</a>
            </div>
            <div class="mega-column">
              <h3 class="mega-title"><a href="uluslararasi-yayinlar.html">Uluslararası Yayınlar</a></h3>
              <a href="uluslararasi-sanat-yayinlari.html">Sanat Yayınları</a>
              <a href="uluslararasi-spor-yayinlari.html">Spor Yayınları</a>
            </div>
          </div>
        </div>
        <div class="menu-item">
          <button class="menu-trigger">Duyurular <span class="caret">⌄</span></button>
          <div class="mega cols-1">
            <div class="mega-column">
              <a href="haberler-ve-duyurular.html">Haberler ve Duyurular</a>
              <a href="galeri.html">Galeri</a>
              <a href="basinda-biz.html">Basında Biz</a>
            </div>
          </div>
        </div>
        <a href="iletisim.html">İletişim</a>
        <a class="btn volunteer" href="index.html?gonullu=1">Gönüllü Ol</a>
      </nav>
      <button class="hamb" aria-label="Menüyü aç">☰</button>
      <nav class="nav" id="upsd-mobile-nav" inert aria-label="Mobil menü"></nav>
    </div>
  </header>
</div>`;

  const header = root.querySelector(".header");
  const rail = root.querySelector(".side-rail");
  const nav = header.querySelector(".nav");

  // Use the shared desktop navigation as the source for the mobile sections.
  for (const item of header.querySelectorAll(".header-left > *, .header-right > *")) {
    if (item.matches("a")) {
      nav.append(item.cloneNode(true));
      continue;
    }

    const section = document.createElement("details");
    section.className = "mobile-menu-section";
    const summary = document.createElement("summary");
    const label = item.querySelector(".menu-trigger").cloneNode(true);
    label.querySelector(".caret")?.remove();
    summary.textContent = label.textContent.trim();
    const links = document.createElement("div");
    links.className = "mobile-menu-links";
    for (const entry of item.querySelectorAll(".mega-column > h3, .mega-column > a")) {
      const linkOrTitle = entry.cloneNode(true);
      linkOrTitle.classList.remove("mega-title");
      links.append(linkOrTitle);
    }
    section.append(summary, links);
    nav.append(section);
  }

  const page = location.pathname.split("/").pop() || "index.html";
  if (page !== "index.html") {
    header.querySelectorAll('a[href^="#"]').forEach(link => {
      link.setAttribute("href", "index.html" + link.getAttribute("href"));
    });
    rail.querySelector(".rail-bottom a").setAttribute("href", "#");
    header.querySelectorAll(`a[href="${CSS.escape(page)}"]`).forEach(link => {
      link.setAttribute("aria-current", "page");
    });
  }

  const translations={
    en:{
      "Kurumsal":"Corporate","Kuruluş Öykümüz":"Our Story","Hikâyemiz":"Our Journey","Rakamlarla Upsd":"UPSD in Numbers","Rakamlarla UPSD":"UPSD in Numbers","Neler Yapıyoruz?":"What We Do","Neler Yapabilirsiniz?":"How You Can Contribute","Etik Değerler":"Ethical Values","Etik Değerlerimiz":"Our Ethical Values","Faaliyet Raporu":"Annual Activity Report","Kurumsal Kimlik Kılavuzu":"Corporate Identity Guide","Sıkça Sorulan Sorular?":"Frequently Asked Questions","Sıkça Sorulan Sorular":"Frequently Asked Questions","Organizasyon":"Organisation","Onursal Başkanlarımız":"Our Honorary Presidents","Mütevelli Heyet":"Board of Trustees","Yönetim Kurulu":"Board of Directors","Bilim Kurulu":"Scientific Board","Genel Merkez Ekibi":"Head Office Team","Temsilciliklerimiz":"Our Representatives","İş Ortaklarımız":"Our Partners","Sponsorlarımız":"Our Sponsors","Projeler":"Projects","Sanat Markalarımız":"Our Arts Brands","Spor Markalarımız":"Our Sports Brands","Faaliyetlerimiz":"Our Activities","Upsd Çalıştayları":"UPSD Workshops","Enstitü":"Institute","Sempozyumlar":"Symposiums","Konferanslar":"Conferences","Ödül Töreni":"Awards Ceremony","Panel ve Seminerler":"Panels & Seminars","Kütüphane":"Library","Yayınlarımız":"Our Publications","Ulusal Yayınlar":"National Publications","Sanat Yayınları":"Arts Publications","Spor Yayınları":"Sports Publications","Uluslararası Yayınlar":"International Publications","Duyurular":"Announcements","Haberler ve Duyurular":"News and Announcements","Haberler":"News","Galeri":"Gallery","Basında Biz":"In the Press","İletişim":"Contact","Gönüllü Ol":"Volunteer","Yetenekleri Keşfediyoruz.":"Discovering Talent.","AŞAĞI KAYDIR":"SCROLL DOWN","ŞUBELERİMİZ":"OUR BRANCHES","Türkiye’de gelişim noktası":"development hubs across Türkiye","FAALİYET ALANLARI":"FIELDS OF ACTIVITY","Eğitim, sanat, spor ve sosyal etki programları":"Education, arts, sport and social impact programmes","GÖNÜLLÜ GÜCÜ":"VOLUNTEER POWER","Gençlere ve topluma değer katan gönüllü ağımız":"Our volunteer network creating value for young people and society","TEMEL DİSİPLİN":"CORE DISCIPLINES","Eğitim · Sanat · Spor":"Education · Arts · Sport","ORTAK HEDEF":"SHARED GOAL","Geleceğe daha güçlü nesiller hazırlamak":"Preparing stronger generations for the future","Türkiye’nin her noktasında yeteneğin yanındayız.":"Supporting talent across every corner of Türkiye.","İstanbul Şubesi":"Istanbul Branch","Ankara Şubesi":"Ankara Branch","İzmir Şubesi":"Izmir Branch","50 şehirde UPSD ağı":"UPSD network in 50 cities","Haberler ve duyurular.":"News and announcements.","Tüm Haberler →":"All News →","Yeni dönem performans programları başlıyor":"New performance programmes are starting","Sporcular ve genç yetenekler için disiplinler arası gelişim programları hazırlanıyor.":"Interdisciplinary development programmes are being prepared for athletes and young talents.","Sanat ve spor aynı sahnede buluşuyor":"Arts and sport meet on the same stage","Farklı branşlardan katılımcıları bir araya getiren yeni etkinlik takvimi oluşturuluyor.":"A new calendar of events bringing participants from different disciplines together is being created.","Herkes için erişilebilir spor çalışmaları":"Accessible sport programmes for everyone","Yerel buluşmalar ve kapsayıcı eğitimler için hazırlıklar devam ediyor.":"Preparations for local gatherings and inclusive training continue.","Potansiyeli fırsata dönüştürüyoruz.":"We turn potential into opportunity.","Kurumsal Yapımız":"Our Corporate Structure","DEĞERLERİMİZ":"OUR VALUES","Birlikte gelişimin":"The strong foundation of","güçlü zemini.":"growing together.","UPSD; sanatın, sporun ve ortak üretimin dönüştürücü gücüne inanır.":"UPSD believes in the transformative power of art, sport and co-creation.","Vizyon":"Vision","Gelişim":"Growth","Dayanışma":"Solidarity","01 · ORTAK UFUK":"01 · SHARED HORIZON","02 · SÜREKLİ İLERLEME":"02 · CONTINUOUS PROGRESS","03 · BİRLİKTE GÜÇLÜ":"03 · STRONGER TOGETHER","Yerelden evrensele uzanan iş birlikleriyle gençlerin yeteneğini kalıcı başarı hikâyelerine dönüştürüyoruz.":"Through collaborations from local to global, we turn young people's talent into lasting success stories.","Bilimsel, disiplinli ve yaratıcı programlarla her katılımcının kendi potansiyelini güçlendiriyoruz.":"With scientific, disciplined and creative programmes, we empower every participant to develop their potential.","Farklı kültürleri, disiplinleri ve yetenekleri ortak değerler etrafında buluşturuyoruz.":"We bring together different cultures, disciplines and talents around shared values.","Detaylı İncele":"Explore in Detail","FAALİYETLERİMİZ":"OUR ACTIVITIES","01 / GELİŞİM":"01 / DEVELOPMENT","Eğitim ve Yetenek Geliştirme":"Education & Talent Development","02 / SANAT":"02 / ARTS","Performans Sanatları":"Performing Arts","03 / SPOR":"03 / SPORT","Spor":"Sport","04 / SAĞLIK":"04 / WELLBEING","Sağlık, Ritim ve Sanat Terapileri":"Health, Rhythm & Arts Therapies","05 / ARAŞTIRMA":"05 / RESEARCH","Araştırma ve Enstitü Çalışmaları":"Research & Institute Studies","06 / AĞ":"06 / NETWORK","Ulusal ve Uluslararası Faaliyetler":"National & International Activities","Bilim, disiplin ve yeteneği aynı noktada buluşturuyoruz.":"We unite science, discipline and talent in one place.","Spor, sahne sanatları ve kişisel gelişim programlarıyla gençlerin çok yönlü potansiyeline eşlik ediyoruz.":"We support young people's multidimensional potential through sport, performing arts and personal development programmes.","Akademiyi İncele":"Explore the Academy","Projelerimiz":"Our Projects","GENÇLİK VE GELİŞİM":"YOUTH & DEVELOPMENT","Performans Akademisi":"Performance Academy","Genç yetenekler için bilimsel ve sahaya dokunan bütüncül gelişim programı.":"A holistic development programme that is both scientific and rooted in practice for young talents.","İncele →":"Explore →","ULUSLARARASI PROGRAM":"INTERNATIONAL PROGRAMME","Kültürlerarası Sahne":"Intercultural Stage","Farklı ülkelerden katılımcıları ortak üretim ve sahne deneyiminde buluşturuyoruz.":"We bring participants from different countries together through co-creation and stage experience.","TOPLUMSAL ETKİ":"SOCIAL IMPACT","Herkes İçin Spor":"Sport for Everyone","Her yaş ve kesim için erişilebilir spor kültürünü yaygınlaştırıyoruz.":"We expand an accessible sport culture for every age and community.","KURUMSAL":"CORPORATE","ORGANİZASYON":"ORGANISATION","KEŞFEDİN":"EXPLORE","İLETİŞİM":"CONTACT","YASAL":"LEGAL","Çerez Politikası":"Cookie Policy","Gizlilik Politikası":"Privacy Policy","Aydınlatma Metni":"Privacy Notice","Açık Rıza Metni":"Explicit Consent Text","HIZLI ERİŞİM":"QUICK ACCESS","Bize Ulaşın":"Contact Us","Birlikte harekete geçelim.":"Let’s take action together.","Bilgilerinizi bırakın, en kısa sürede size ulaşalım.":"Leave your details and we will contact you shortly.","Şehir seçin":"Select city","İlgi alanınız":"Your area of interest","Eğitim":"Education","Sanat":"Arts","Sosyal projeler":"Social projects","Başvuruyu Gönder":"Submit Application","Anasayfa  ›  Kurumsal":"Home  ›  Corporate","Biz Kimiz":"Who We Are","Geleceğin eğitim sistemi yeniden şekilleniyor.":"The education system of the future is being reshaped.","İşte Uluslararası Performans Sanatları ve Spor Derneği, tam da bu dönüşümün merkezinde doğmuştur.":"The International Performance Arts and Sports Association was born at the heart of this transformation.","Ancak hedefimiz yalnızca yetenek keşfetmek değildir.":"Yet our aim is not only to discover talent.","Güven, adalet ve saygıyla değer üretiyoruz.":"We create value with trust, fairness and respect.","Her çalışmamızda insan onurunu, fırsat eşitliğini ve toplumsal faydayı merkeze alıyoruz.":"In every effort, we place human dignity, equal opportunity and public benefit at the centre.","UPSD, bütün faaliyetlerini açık, adil ve sorumlu bir anlayışla yürütür.":"UPSD carries out all of its activities with an open, fair and responsible approach.","Çocukların ve gençlerin gelişim yolculuğunda güvenli, kapsayıcı ve saygılı bir alan oluşturmayı temel sorumluluğumuz kabul ederiz.":"We regard creating a safe, inclusive and respectful space for children and young people as a core responsibility.","İnsan onuruna ve farklılıklara saygı":"Respect for human dignity and diversity","yaklaşımımızın temelidir. Dil, din, kültür, cinsiyet, yetenek ve sosyal koşullardan bağımsız olarak herkesin eşit imkânlara erişmesini önemseriz.":"is fundamental to our approach. We value equal access to opportunity for everyone regardless of language, religion, culture, gender, ability or social circumstances.","Şeffaflık ve hesap verebilirlik":"Transparency and accountability","Bilimsel yaklaşım ve güvenilirlik":"Scientific approach and reliability","için çalışmalarımızı uzmanlık, doğrulanabilir bilgi ve ölçülebilir etki temelinde geliştiririz.":"guide us in developing our work through expertise, verifiable knowledge and measurable impact.","Dayanışma ve toplumsal fayda":"Solidarity and social benefit","anlayışıyla sanat, spor ve eğitimin dönüştürücü gücünü herkes için erişilebilir kılmayı hedefleriz.":"lead us to make the transformative power of art, sport and education accessible to everyone.","UPSD’nin hikâyesi, hayalleri ortak bir hedefe dönüştüren adımların hikâyesidir. Bir yıla tıklayarak bu yolculuktaki dönüm noktalarını keşfedebilirsiniz.":"The UPSD story is the story of steps that turn dreams into a shared goal. Click a year to discover the milestones of this journey.","UPSD’nin hedeflerini ortak vizyonla hayata geçiren yönetim ekibimizi yakından tanıyın.":"Meet the management team that brings UPSD's goals to life through a shared vision.","Yönetim Kurulu Başkanı":"Chair of the Board","Genel Sekreter":"Secretary General","Onursal Başkan ve Uluslararası Projeler Koordinatörü":"Honorary Chair & International Projects Coordinator","Ar-Ge Başkanı":"Head of R&D","Müzik ve Performans Sanatları Koordinatörü":"Music & Performing Arts Coordinator","Uluslararası Projeler Başkanı":"Head of International Projects","UPSD · BİRLİKTE GELİŞİM":"UPSD · GROWING TOGETHER","UPSD ile Neler Yapabilirsiniz?":"How Can You Contribute with UPSD?","Bilginizi, deneyiminizi ve enerjinizi geleceğin sanatçıları, sporcuları ve gençleri için değer üreten bir harekete dönüştürebilirsiniz.":"You can turn your knowledge, experience and energy into a movement creating value for the artists, athletes and young people of the future.","Katkınız, bir gencin geleceğinde iz bırakabilir.":"Your contribution can leave a lasting mark on a young person's future.","UPSD çatısı altında sanat, spor, eğitim, gençlik ve sosyal sorumluluk alanlarında bilgi, deneyim ve iş birliklerinizle sürdürülebilir bir etki oluşturabilirsiniz.":"Under UPSD, you can create sustainable impact through your knowledge, experience and collaborations in arts, sport, education, youth and social responsibility.","Yeteneklerin Keşfine":"Discovering Talent","Katkı Sağlayın":"Contribute","Bilginizi ve":"Your Knowledge &","Uzmanlığınızı Paylaşın":"Share Your Expertise","Sanat ve Kültür Projelerinde":"In Arts & Culture Projects","Yer Alın":"Take Part","Sporun Gelişimine":"To the Development of Sport","Destek Olun":"Give Support","Araştırma ve Fikir":"Research & Ideas","Üretimine Katılın":"Contribute","Sağlık ve Gelişim Programlarına":"Health & Development Programmes","Destek Verin":"Support","Gençlik ve Sosyal Sorumluluk":"Youth & Social Responsibility","Çalışmalarına Katılın":"Join the Initiatives","Yeni İş Birlikleri Geliştirmemize":"Building New Partnerships","Yardımcı Olun":"Help Us","Uluslararası Çalışmalarda":"In International Work","Bizi Destekleyin":"Support Us","Kurumsal Gelişime":"To Corporate Development","Katkı Sunun":"Contribute","Geleceğin sanatçıları, sporcuları ve gençleri için birlikte değer üretelim.":"Let us create value together for the artists, athletes and young people of the future.","UPSD çatısı altında bize katılın, katkı sağlayın ve ortak hedefler için harekete geçin.":"Join UPSD, contribute and take action for shared goals.","Bize Katılın →":"Join Us →","Adres":"Address","Telefon":"Phone","Bilgi ve iş birlikleri için":"For information and collaboration","bizimle iletişime geçin.":"get in touch with us.","Ad Soyad":"Full Name","Konu":"Subject","Konu seçiniz":"Select subject","İş birliği":"Collaboration","Gönüllülük":"Volunteering","Genel bilgi":"General information","Mesajınız":"Your Message","Kişisel verilerimin KVKK kapsamında işlenmesine onay veriyorum.":"I consent to the processing of my personal data under the Turkish data-protection law.","Gönder":"Send","UPSD Genel Merkez · Next Level, Çankaya":"UPSD Headquarters · Next Level, Çankaya","Search":"Search"
    },
    ar:{
      "Kurumsal":"المؤسسة","Kuruluş Öykümüz":"قصتنا","Hikâyemiz":"رحلتنا","Rakamlarla Upsd":"UPSD بالأرقام","Rakamlarla UPSD":"UPSD بالأرقام","Neler Yapıyoruz?":"ماذا نفعل؟","Neler Yapabilirsiniz?":"كيف يمكنك المساهمة؟","Etik Değerler":"القيم الأخلاقية","Etik Değerlerimiz":"قيمنا الأخلاقية","Faaliyet Raporu":"تقرير الأنشطة","Kurumsal Kimlik Kılavuzu":"دليل الهوية المؤسسية","Sıkça Sorulan Sorular?":"الأسئلة الشائعة","Sıkça Sorulan Sorular":"الأسئلة الشائعة","Organizasyon":"المنظمة","Onursal Başkanlarımız":"رؤساؤنا الفخريون","Mütevelli Heyet":"مجلس الأمناء","Yönetim Kurulu":"مجلس الإدارة","Bilim Kurulu":"المجلس العلمي","Genel Merkez Ekibi":"فريق المقر الرئيسي","Temsilciliklerimiz":"مكاتبنا التمثيلية","İş Ortaklarımız":"شركاؤنا","Sponsorlarımız":"رعاتنا","Projeler":"المشاريع","Sanat Markalarımız":"علاماتنا الفنية","Spor Markalarımız":"علاماتنا الرياضية","Faaliyetlerimiz":"أنشطتنا","Upsd Çalıştayları":"ورش UPSD","Enstitü":"المعهد","Sempozyumlar":"ندوات علمية","Konferanslar":"مؤتمرات","Ödül Töreni":"حفل الجوائز","Panel ve Seminerler":"ندوات وحلقات نقاش","Kütüphane":"المكتبة","Yayınlarımız":"منشوراتنا","Ulusal Yayınlar":"منشورات وطنية","Sanat Yayınları":"منشورات فنية","Spor Yayınları":"منشورات رياضية","Uluslararası Yayınlar":"منشورات دولية","Duyurular":"إعلانات","Haberler ve Duyurular":"الأخبار والإعلانات","Haberler":"أخبار","Galeri":"معرض الصور","Basında Biz":"في الصحافة","İletişim":"اتصل بنا","Gönüllü Ol":"تطوّع","Yetenekleri Keşfediyoruz.":"نكتشف المواهب.","AŞAĞI KAYDIR":"مرّر للأسفل","ŞUBELERİMİZ":"فروعنا","Türkiye’de gelişim noktası":"مراكز تطوير في تركيا","FAALİYET ALANLARI":"مجالات النشاط","Eğitim, sanat, spor ve sosyal etki programları":"برامج التعليم والفنون والرياضة والأثر الاجتماعي","GÖNÜLLÜ GÜCÜ":"قوة المتطوعين","Gençlere ve topluma değer katan gönüllü ağımız":"شبكتنا التطوعية التي تضيف قيمة للشباب والمجتمع","TEMEL DİSİPLİN":"المجالات الأساسية","Eğitim · Sanat · Spor":"التعليم · الفنون · الرياضة","ORTAK HEDEF":"الهدف المشترك","Geleceğe daha güçlü nesiller hazırlamak":"إعداد أجيال أقوى للمستقبل","Türkiye’nin her noktasında yeteneğin yanındayız.":"ندعم المواهب في كل أنحاء تركيا.","İstanbul Şubesi":"فرع إسطنبول","Ankara Şubesi":"فرع أنقرة","İzmir Şubesi":"فرع إزمير","50 şehirde UPSD ağı":"شبكة UPSD في 50 مدينة","Haberler ve duyurular.":"الأخبار والإعلانات.","Tüm Haberler →":"كل الأخبار ←","Yeni dönem performans programları başlıyor":"انطلاق برامج الأداء للفترة الجديدة","Sporcular ve genç yetenekler için disiplinler arası gelişim programları hazırlanıyor.":"يجري إعداد برامج تطوير متعددة التخصصات للرياضيين والمواهب الشابة.","Sanat ve spor aynı sahnede buluşuyor":"الفنون والرياضة تلتقيان على منصة واحدة","Farklı branşlardan katılımcıları bir araya getiren yeni etkinlik takvimi oluşturuluyor.":"يجري إعداد برنامج فعاليات جديد يجمع مشاركين من تخصصات مختلفة.","Herkes için erişilebilir spor çalışmaları":"برامج رياضية متاحة للجميع","Yerel buluşmalar ve kapsayıcı eğitimler için hazırlıklar devam ediyor.":"تتواصل الاستعدادات للقاءات المحلية والتدريبات الشاملة.","Potansiyeli fırsata dönüştürüyoruz.":"نحوّل الإمكانات إلى فرص.","Kurumsal Yapımız":"هيكلنا المؤسسي","DEĞERLERİMİZ":"قيمنا","Birlikte gelişimin":"أساس","güçlü zemini.":"النمو معًا.","UPSD; sanatın, sporun ve ortak üretimin dönüştürücü gücüne inanır.":"تؤمن UPSD بالقوة التحويلية للفن والرياضة والعمل المشترك.","Vizyon":"الرؤية","Gelişim":"التطوير","Dayanışma":"التضامن","01 · ORTAK UFUK":"01 · أفق مشترك","02 · SÜREKLİ İLERLEME":"02 · تقدم مستمر","03 · BİRLİKTE GÜÇLÜ":"03 · أقوى معًا","Detaylı İncele":"اكتشف التفاصيل","FAALİYETLERİMİZ":"أنشطتنا","Eğitim ve Yetenek Geliştirme":"التعليم وتطوير المواهب","Performans Sanatları":"فنون الأداء","Spor":"الرياضة","Araştırma ve Enstitü Çalışmaları":"أبحاث ودراسات المعهد","Ulusal ve Uluslararası Faaliyetler":"أنشطة وطنية ودولية","Akademiyi İncele":"اكتشف الأكاديمية","Projelerimiz":"مشاريعنا","Performans Akademisi":"أكاديمية الأداء","İncele →":"اكتشف ←","Kültürlerarası Sahne":"المنصة العابرة للثقافات","Herkes İçin Spor":"الرياضة للجميع","KURUMSAL":"المؤسسة","ORGANİZASYON":"المنظمة","KEŞFEDİN":"اكتشف","İLETİŞİM":"اتصل بنا","YASAL":"قانوني","Çerez Politikası":"سياسة ملفات الارتباط","Gizlilik Politikası":"سياسة الخصوصية","Aydınlatma Metni":"إشعار الخصوصية","Açık Rıza Metni":"نص الموافقة الصريحة","HIZLI ERİŞİM":"وصول سريع","Bize Ulaşın":"تواصل معنا","Birlikte harekete geçelim.":"لنبدأ معًا.","Bilgilerinizi bırakın, en kısa sürede size ulaşalım.":"اترك بياناتك وسنتواصل معك قريبًا.","Şehir seçin":"اختر المدينة","İlgi alanınız":"مجال اهتمامك","Eğitim":"التعليم","Sanat":"الفنون","Sosyal projeler":"مشاريع اجتماعية","Başvuruyu Gönder":"إرسال الطلب","Anasayfa  ›  Kurumsal":"الرئيسية  ›  المؤسسة","Biz Kimiz":"من نحن","Geleceğin eğitim sistemi yeniden şekilleniyor.":"يتشكل نظام التعليم المستقبلي من جديد.","Ancak hedefimiz yalnızca yetenek keşfetmek değildir.":"لكن هدفنا لا يقتصر على اكتشاف المواهب.","Güven, adalet ve saygıyla değer üretiyoruz.":"نصنع قيمة بالثقة والعدالة والاحترام.","Her çalışmamızda insan onurunu, fırsat eşitliğini ve toplumsal faydayı merkeze alıyoruz.":"نضع كرامة الإنسان وتكافؤ الفرص والمنفعة الاجتماعية في قلب كل عمل.","Yönetim Kurulu Başkanı":"رئيس مجلس الإدارة","Genel Sekreter":"الأمين العام","Adres":"العنوان","Telefon":"الهاتف","Bilgi ve iş birlikleri için":"للمعلومات والتعاون","bizimle iletişime geçin.":"تواصل معنا.","Ad Soyad":"الاسم الكامل","Konu":"الموضوع","Konu seçiniz":"اختر الموضوع","İş birliği":"تعاون","Gönüllülük":"تطوع","Genel bilgi":"معلومات عامة","Mesajınız":"رسالتك","Kişisel verilerimin KVKK kapsamında işlenmesine onay veriyorum.":"أوافق على معالجة بياناتي الشخصية وفق قانون حماية البيانات.","Gönder":"إرسال","Search":"بحث"
    },
    tr:{"Search":"Ara"}
  };
  Object.assign(translations.en,{
    "Yetenekleri":"Discovering","Keşfediyoruz.":"Talent.","Türkiye’de":"in Türkiye","gelişim noktası":"development hubs","Eğitim, sanat, spor":"Education, arts and sport","ve sosyal etki programları":"and social impact programmes","Gençlere ve topluma":"For young people and society","değer katan gönüllü ağımız":"a volunteer network that creates value","Geleceğe daha güçlü":"Stronger generations","nesiller hazırlamak":"for the future","İstanbul Şubesi · Kadıköy / İstanbul":"Istanbul Branch · Kadıköy / Istanbul","Şube Sorumlusu: Selin Demir · +90 (216) 000 00 00":"Branch Coordinator: Selin Demir · +90 (216) 000 00 00","22 EYLÜL 2026":"22 SEPTEMBER 2026","18 EYLÜL 2026":"18 SEPTEMBER 2026","12 EYLÜL 2026":"12 SEPTEMBER 2026","PROGRAM":"PROGRAMME","ETKİNLİK":"EVENT","SOSYAL ETKİ":"SOCIAL IMPACT","UPSD; sporcuları, sanatçıları, eğitmenleri ve gençleri nitelikli eğitim, ortak üretim ve uluslararası gelişim platformunda bir araya getirir.":"UPSD brings athletes, artists, educators and young people together on a platform of quality education, co-creation and international development.","UPSD tanıtım videosu":"UPSD introduction video","UPSD sayılarla":"UPSD in numbers","Türkiye şehir ağı haritası":"Türkiye city network map","Birlikte üreten genç katılımcılar":"Young participants creating together","Hareket ve sporla gelişen gençler":"Young people growing through movement and sport","Atölyede birlikte öğrenen gençler":"Young people learning together in a workshop","Eğitim atölyesi":"Education workshop","Sahne performansı":"Stage performance","Ritim terapisi":"Rhythm therapy","Araştırma":"Research","Uluslararası etkinlik":"International event","Performans Akademisi eğitimi":"Performance Academy training","© 2026 UPSD – Uluslararası Performans Sanatları ve Spor Derneği. Tüm hakları saklıdır.":"© 2026 UPSD – International Performance Arts and Sports Association. All rights reserved.","KVKK · Çerez Politikası · Gizlilik Politikası · Aydınlatma Metni · Açık Rıza Metni":"Data Protection · Cookie Policy · Privacy Policy · Privacy Notice · Explicit Consent Text",
    "Uluslararası Performans Sanatları ve Spor Derneği":"International Performance Arts and Sports Association"
  });
  Object.assign(translations.ar,{
    "Yetenekleri":"نكتشف","Keşfediyoruz.":"المواهب.","Türkiye’de":"في تركيا","gelişim noktası":"مراكز تطوير","Eğitim, sanat, spor":"التعليم والفنون والرياضة","ve sosyal etki programları":"وبرامج الأثر الاجتماعي","Gençlere ve topluma":"للشباب والمجتمع","değer katan gönüllü ağımız":"شبكة تطوعية تضيف قيمة","Geleceğe daha güçlü":"أجيال أقوى","nesiller hazırlamak":"للمستقبل","İstanbul Şubesi · Kadıköy / İstanbul":"فرع إسطنبول · كاديكوي / إسطنبول","Şube Sorumlusu: Selin Demir · +90 (216) 000 00 00":"مسؤولة الفرع: سيلين دمير · +90 (216) 000 00 00","22 EYLÜL 2026":"22 سبتمبر 2026","18 EYLÜL 2026":"18 سبتمبر 2026","12 EYLÜL 2026":"12 سبتمبر 2026","PROGRAM":"برنامج","ETKİNLİK":"فعالية","SOSYAL ETKİ":"أثر اجتماعي","UPSD; sporcuları, sanatçıları, eğitmenleri ve gençleri nitelikli eğitim, ortak üretim ve uluslararası gelişim platformunda bir araya getirir.":"تجمع UPSD الرياضيين والفنانين والمدربين والشباب في منصة للتعليم النوعي والعمل المشترك والتطوير الدولي.","UPSD tanıtım videosu":"فيديو تعريفي بـ UPSD","UPSD sayılarla":"UPSD بالأرقام","Türkiye şehir ağı haritası":"خريطة شبكة مدن تركيا","Birlikte üreten genç katılımcılar":"شباب يبتكرون معًا","Hareket ve sporla gelişen gençler":"شباب ينمون بالحركة والرياضة","Atölyede birlikte öğrenen gençler":"شباب يتعلمون معًا في ورشة","Eğitim atölyesi":"ورشة تعليمية","Sahne performansı":"أداء مسرحي","Ritim terapisi":"علاج بالإيقاع","Araştırma":"بحث","Uluslararası etkinlik":"فعالية دولية","Performans Akademisi eğitimi":"تدريب أكاديمية الأداء","© 2026 UPSD – Uluslararası Performans Sanatları ve Spor Derneği. Tüm hakları saklıdır.":"© 2026 UPSD – الجمعية الدولية لفنون الأداء والرياضة. جميع الحقوق محفوظة.","KVKK · Çerez Politikası · Gizlilik Politikası · Aydınlatma Metni · Açık Rıza Metni":"حماية البيانات · سياسة ملفات الارتباط · سياسة الخصوصية · إشعار الخصوصية · نص الموافقة الصريحة",
    "Uluslararası Performans Sanatları ve Spor Derneği":"الجمعية الدولية لفنون الأداء والرياضة"
  });

  /* complete locale coverage */
  Object.assign(translations.en,{
    "Sesi aç":"Sound on","Sesi kapat":"Sound off","UPSD tanıtım videosu":"UPSD introduction video",
    "18 EYLÜL 2026":"18 SEPTEMBER 2026","12 EYLÜL 2026":"12 SEPTEMBER 2026",
    "PROGRAM":"PROGRAMME","ETKİNLİK":"EVENT","SOSYAL ETKİ":"SOCIAL IMPACT",
    "Yerelden evrensele uzanan iş birlikleriyle gençlerin yeteneğini kalıcı başarı hikâyelerine dönüştürüyoruz.":"Through collaborations from local to global, we turn young people's talent into lasting success stories.",
    "Bilimsel, disiplinli ve yaratıcı programlarla her katılımcının kendi potansiyelini güçlendiriyoruz.":"With scientific, disciplined and creative programmes, we empower every participant to develop their potential.",
    "Farklı kültürleri, disiplinleri ve yetenekleri ortak değerler etrafında buluşturuyoruz.":"We bring together different cultures, disciplines and talents around shared values.",
    "Bilim, disiplin ve yeteneği aynı noktada buluşturuyoruz.":"We unite science, discipline and talent in one place.",
    "Spor, sahne sanatları ve kişisel gelişim programlarıyla gençlerin çok yönlü potansiyeline eşlik ediyoruz.":"We support young people's multidimensional potential through sport, performing arts and personal development programmes.",
    "Genç yetenekler için bilimsel ve sahaya dokunan bütüncül gelişim programı.":"A holistic development programme that is both scientific and rooted in practice for young talents.",
    "Farklı ülkelerden katılımcıları ortak üretim ve sahne deneyiminde buluşturuyoruz.":"We bring participants from different countries together through co-creation and stage experience.",
    "Her yaş ve kesim için erişilebilir spor kültürünü yaygınlaştırıyoruz.":"We expand an accessible sport culture for every age and community."
  });
  Object.assign(translations.ar,{
    "Sesi aç":"تشغيل الصوت","Sesi kapat":"إيقاف الصوت","UPSD tanıtım videosu":"فيديو تعريفي عن UPSD",
    "22 EYLÜL 2026":"22 سبتمبر 2026","18 EYLÜL 2026":"18 سبتمبر 2026","12 EYLÜL 2026":"12 سبتمبر 2026",
    "PROGRAM":"برنامج","ETKİNLİK":"فعالية","SOSYAL ETKİ":"أثر اجتماعي",
    "Yerelden evrensele uzanan iş birlikleriyle gençlerin yeteneğini kalıcı başarı hikâyelerine dönüştürüyoruz.":"نحوّل مواهب الشباب إلى قصص نجاح مستدامة عبر شراكات تمتد من المحلي إلى العالمي.",
    "Bilimsel, disiplinli ve yaratıcı programlarla her katılımcının kendi potansiyelini güçlendiriyoruz.":"نعزز إمكانات كل مشارك ببرامج علمية ومنضبطة وإبداعية.",
    "Farklı kültürleri, disiplinleri ve yetenekleri ortak değerler etrafında buluşturuyoruz.":"نجمع الثقافات والتخصصات والمواهب المختلفة حول قيم مشتركة.",
    "01 / GELİŞİM":"01 / التطوير","02 / SANAT":"02 / الفنون","03 / SPOR":"03 / الرياضة","04 / SAĞLIK":"04 / الصحة","05 / ARAŞTIRMA":"05 / البحث","06 / AĞ":"06 / الشبكة",
    "Sağlık, Ritim ve Sanat Terapileri":"العلاج بالصحة والإيقاع والفنون",
    "Bilim, disiplin ve yeteneği aynı noktada buluşturuyoruz.":"نجمع العلم والانضباط والموهبة في مكان واحد.",
    "Spor, sahne sanatları ve kişisel gelişim programlarıyla gençlerin çok yönlü potansiyeline eşlik ediyoruz.":"ندعم إمكانات الشباب المتعددة الأبعاد من خلال الرياضة والفنون الأدائية وبرامج التطوير الشخصي.",
    "Genç yetenekler için bilimsel ve sahaya dokunan bütüncül gelişim programı.":"برنامج تنموي شامل للمواهب الشابة يجمع بين المنهج العلمي والتطبيق العملي.",
    "Farklı ülkelerden katılımcıları ortak üretim ve sahne deneyiminde buluşturuyoruz.":"نجمع مشاركين من بلدان مختلفة في تجربة للإنتاج المشترك والأداء على المسرح.",
    "Her yaş ve kesim için erişilebilir spor kültürünü yaygınlaştırıyoruz.":"نعزز ثقافة رياضية متاحة لجميع الأعمار والفئات."
  });
  const localeState={text:[],attrs:[]};
  const normalized=value=>String(value||"").replace(/\s+/g," ").trim();
  const localize=(locale)=>{
    if(!localeState.text.length){
      for (const scope of [document.body, header]) {
        const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
        let node;
        while (node = walker.nextNode()) {
          const parent = node.parentElement;
          if (!parent || parent.closest("script,style,svg,main.entry")) continue;
          const key = normalized(node.nodeValue);
          if (key) localeState.text.push([node, key, node.nodeValue]);
        }
        scope.querySelectorAll("[placeholder],[title],[alt]").forEach(element => {
          for (const attribute of ["placeholder", "title", "alt"]) {
            const key = normalized(element.getAttribute(attribute));
            if (key) localeState.attrs.push([element, attribute, key]);
          }
        });
      }
    }
    const dictionary=translations[locale]||{};
    localeState.text.forEach(([node,key,raw])=>{
      const translated=locale==="tr"?(translations.tr[key]||key):(dictionary[key]||key);
      const lead=(raw.match(/^\s*/)||[""])[0],tail=(raw.match(/\s*$/)||[""])[0];
      node.nodeValue=lead+translated+tail;
    });
    localeState.attrs.forEach(([element,attribute,key])=>element.setAttribute(attribute,locale==="tr"?(translations.tr[key]||key):(dictionary[key]||key)));
    const titleKey=normalized(document.title);if(locale!=="tr"&&dictionary[titleKey])document.title=dictionary[titleKey];
  };
  window.upsdLocalize=localize;
  for (const trigger of header.querySelectorAll(".menu-trigger")) {
    trigger.type = "button";
    const item = trigger.closest(".menu-item");
    const reopen = () => item.classList.remove("fragment-selected");
    item.addEventListener("pointerleave", reopen);
    trigger.addEventListener("focus", reopen);
    trigger.addEventListener("click", () => {
      reopen();
      trigger.focus();
    });
    item.addEventListener("click", event => {
      const link = event.target.closest("a");
      if (link?.hash && link.pathname === location.pathname) {
        item.classList.add("fragment-selected");
        link.blur();
      }
    });
  }
  const hamb = header.querySelector(".hamb");
  hamb.setAttribute("aria-expanded", "false");
  hamb.setAttribute("aria-controls", "upsd-mobile-nav");
  const setMobileMenuOpen = open => {
    nav.classList.toggle("open", open);
    nav.inert = !open;
    hamb.setAttribute("aria-expanded", String(open));
  };
  hamb.addEventListener("click", () => setMobileMenuOpen(!nav.classList.contains("open")));
  nav.addEventListener("click", event => {
    if (event.target.closest("a")) setMobileMenuOpen(false);
  });
  header.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      setMobileMenuOpen(false);
      hamb.focus();
    }
  });
  header.querySelectorAll(".mega").forEach(mega=>{
    const cols=[...mega.querySelectorAll(".mega-column")],titles=cols.flatMap(col=>[...col.querySelectorAll(".mega-title")]),linkLists=cols.map(col=>[...col.querySelectorAll("a")]);
    let sequence=[...titles];
    for(let row=0;row<Math.max(0,...linkLists.map(list=>list.length));row++)linkLists.forEach(list=>{if(list[row])sequence.push(list[row])});
    sequence.forEach((el,index)=>el.style.setProperty("--reveal-index",String(index)));
  });

  {
    const desktopLanguage = rail.querySelector(".rail-language");
    const mobileLanguage = desktopLanguage.cloneNode(true);
    mobileLanguage.classList.add("mobile-language");
    hamb.before(mobileLanguage);
    const names = { tr: "Türkçe", en: "English", ar: "العربية" };
    const mobileOptions = mobileLanguage.querySelector(".rail-language-menu");
    mobileOptions.id = "upsd-mobile-languages";
    mobileOptions.removeAttribute("role");
    mobileLanguage.querySelector(".rail-language-toggle").setAttribute("aria-controls", mobileOptions.id);
    mobileOptions.querySelectorAll("[data-language]").forEach(button => {
      button.removeAttribute("role");
      button.lang = button.dataset.language;
      button.textContent = names[button.dataset.language];
    });
    const languageControls = [desktopLanguage, mobileLanguage];
    const setLanguageMenu = (control, open) => {
      control.querySelector(".rail-language-menu").classList.toggle("open", open);
      control.querySelector(".rail-language-toggle").setAttribute("aria-expanded", String(open));
    };
    const searchToggle=rail.querySelector(".rail-search-toggle"), searchPanel=rail.querySelector(".rail-search-panel"), searchInput=rail.querySelector("#upsd-site-search");
    const labels={en:{search:"Search UPSD",change:"Change language"},tr:{search:"UPSD'de ara",change:"Dil değiştir"},ar:{search:"ابحث في UPSD",change:"تغيير اللغة"}};
    let language=localStorage.getItem("upsd-language")||"en";
    if (!Object.hasOwn(labels, language)) language = "en";
    const applyLanguage=(value)=>{
      language=value; localStorage.setItem("upsd-language",value);
      document.documentElement.lang=value; document.documentElement.dir=value==="ar"?"rtl":"ltr"; localize(value);
      for (const control of languageControls) {
        control.querySelector(".rail-language-code").textContent = value.toUpperCase();
        control.querySelector(".rail-language-toggle").setAttribute("aria-label", labels[value].change + " · " + names[value]);
        control.querySelectorAll("[data-language]").forEach(button => {
          const active = button.dataset.language === value;
          button.classList.toggle("active", active);
          if (control === mobileLanguage) button.setAttribute("aria-pressed", String(active));
        });
      }
      searchToggle.setAttribute("aria-label",labels[value].search);
      searchInput.placeholder=labels[value].search; const searchLabel=rail.querySelector(".rail-search-form label");if(searchLabel)searchLabel.textContent=labels[value].search;
    };
    applyLanguage(language);
    for (const control of languageControls) {
      const toggle = control.querySelector(".rail-language-toggle");
      toggle.addEventListener("click", () => {
        if (control === mobileLanguage) setMobileMenuOpen(false);
        setLanguageMenu(control, toggle.getAttribute("aria-expanded") !== "true");
      });
      control.querySelectorAll("[data-language]").forEach(button => button.addEventListener("click", () => {
        applyLanguage(button.dataset.language);
        setLanguageMenu(control, false);
        toggle.focus();
      }));
      control.addEventListener("keydown", event => {
        if (event.key === "Escape") {
          setLanguageMenu(control, false);
          toggle.focus();
        }
      });
    }
    hamb.addEventListener("click", () => setLanguageMenu(mobileLanguage, false));
    document.addEventListener("click", event => {
      if (!event.composedPath().includes(mobileLanguage)) setLanguageMenu(mobileLanguage, false);
    });
    searchToggle.addEventListener("click",()=>{const open=searchPanel.classList.toggle("open");searchPanel.setAttribute("aria-hidden",String(!open));if(open)searchInput.focus();});
    rail.querySelector(".rail-search-form").addEventListener("submit",event=>{event.preventDefault();const query=searchInput.value.trim().toLocaleLowerCase();if(!query)return;const match=[...document.querySelectorAll("main h1,main h2,main h3,main p,main a")].find(el=>el.textContent.toLocaleLowerCase().includes(query));if(match){match.scrollIntoView({behavior:"smooth",block:"center"});match.classList.add("upsd-search-hit");setTimeout(()=>match.classList.remove("upsd-search-hit"),1800);}});
  }
  const hero=document.querySelector("main#ana > .hero");
  if(!hero)return;
  const videoStyles=document.createElement("style");
  videoStyles.textContent=`.hero.hero-video{isolation:isolate;overflow:hidden;background:#071e3b!important}.hero-video-media{position:absolute;inset:0;z-index:-3;width:100%;height:100%;object-fit:cover}.hero-video-shade{position:absolute;inset:0;z-index:-2;background:linear-gradient(90deg,#031630cc 0%,#071e3b7a 48%,#071e3b28 100%)}.hero-video .hero-content,.hero-video .scroll{position:relative;z-index:1}.hero-sound-toggle{position:absolute;right:max(34px,calc((100% - 1280px)/2));bottom:28px;z-index:2;display:inline-flex;align-items:center;gap:8px;border:1px solid #ffffff8c;background:#071e3ba8;color:#fff;padding:10px 13px;font:500 12px/1 Poppins,Arial,sans-serif;cursor:pointer;transition:background .2s,transform .2s}.hero-sound-toggle:hover{background:#0057b8;transform:translateY(-2px)}.hero-sound-toggle em{font-style:normal}@media(max-width:850px){.hero-sound-toggle{right:22px;bottom:22px;padding:9px 11px}.hero-sound-toggle em{display:none}}`;
  document.head.appendChild(videoStyles);
  hero.classList.add("hero-video");
  hero.insertAdjacentHTML("afterbegin",'<video class="hero-video-media" autoplay muted loop playsinline preload="metadata" aria-label="UPSD tanıtım videosu"><source src="assets/upsd-video2.mp4" type="video/mp4"></video><span class="hero-video-shade" aria-hidden="true"></span>');
  const heroLocale=document.documentElement.lang||"en";
      const soundOn=heroLocale==="ar"?"تشغيل الصوت":heroLocale==="tr"?"Sesi aç":"Sound on";
      hero.insertAdjacentHTML("beforeend",`<button class="hero-sound-toggle" type="button" aria-label="${soundOn}" aria-pressed="false"><span aria-hidden="true">🔇</span><em>${soundOn}</em></button>`);
  const video=hero.querySelector(".hero-video-media"),toggle=hero.querySelector(".hero-sound-toggle");
  video.muted=true;
  toggle.addEventListener("click",()=>{
    video.muted=!video.muted;
    const muted=video.muted;
    const activeLocale=document.documentElement.lang||"en";
        const labelsByLocale={en:["Sound on","Sound off"],tr:["Sesi aç","Sesi kapat"],ar:["تشغيل الصوت","إيقاف الصوت"]};
        const activeLabels=labelsByLocale[activeLocale]||labelsByLocale.en;
        toggle.setAttribute("aria-label",muted?activeLabels[0]:activeLabels[1]);
    toggle.setAttribute("aria-pressed",String(!muted));
    toggle.querySelector("span").textContent=muted?"🔇":"🔊";
    toggle.querySelector("em").textContent=muted?activeLabels[0]:activeLabels[1];
  });
});