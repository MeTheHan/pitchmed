import type { InjuryProfile } from '../types/injury';

export const INJURIES: InjuryProfile[] = [
  {
    id: 'acl-tear',
    name: {
      tr: 'Ön Çapraz Bağ (ACL) Yırtığı',
      en: 'Anterior Cruciate Ligament (ACL) Tear',
    },
    medicalTerm: 'ACL Rupture / Reconstruction',
    bodyZone: 'knee',
    severity: 'critical',
    minWeeks: 28,
    maxWeeks: 40,
    recurrenceRisk: 62,
    summary: {
      tr: 'Diz ekleminin ortasında bulunan ve dizin öne doğru kaymasını ile ani dönüşlerde sabit kalmasını sağlayan ana bağın kopmasıdır. Futbolcuların sahalardan en uzun süre uzak kalmasına yol açan sakatlıklardan biridir; neredeyse her zaman cerrahi onarım gerektirir.',
      en: 'A complete or near-complete rupture of the central stabilizing ligament inside the knee. Essential for sudden pivots and deceleration, an ACL tear almost always requires surgical reconstruction in professional football.',
    },
    howItHappens: {
      tr: 'Genellikle darbesiz (temassız) bir pozisyonda; ayak zemine sabitken vücudun aniden yön değiştirmesi, sert bir frenleme veya sıçrama sonrası dengesiz iniş sırasında dizin içe dönmesiyle oluşur.',
      en: 'Most often a non-contact injury occurring when a player plants their boot and cuts sharply, decelerates suddenly, or lands awkwardly from an aerial duel.',
    },
    watchouts: {
      tr: 'Ameliyat sonrası erken dönüş (7 aydan önce) ikinci bir yırtık riskini ciddi oranda artırır. Ayrıca bacak kas dengesi (%90+ simetri) sağlanmadan temasa girilmemelidir.',
      en: 'Returning before 7–9 months significantly increases re-rupture risk. Players must pass strict quad/hamstring symmetry tests (>90%) before contact training.',
    },
    phases: [
      {
        name: { tr: 'Ameliyat & Şişlik Kontrolü', en: 'Surgery & Swelling Control' },
        durationLabel: { tr: '0 – 6. Hafta', en: 'Weeks 0–6' },
        percentOfTotal: 20,
        description: {
          tr: 'Ödemin azaltılması, dizin tam açılması (ekstansiyon) ve temel kas aktivasyonu.',
          en: 'Reducing joint swelling, restoring full knee extension, and early quad activation.',
        },
      },
      {
        name: { tr: 'Kuvvet & Denge Fizyoterapisi', en: 'Strength & Balance Rehab' },
        durationLabel: { tr: '6 – 16. Hafta', en: 'Weeks 6–16' },
        percentOfTotal: 30,
        description: {
          tr: 'Salon ağırlık çalışmaları, propriyosepsiyon (denge) ve düz koşulara geçiş.',
          en: 'Gym strength building, balance retraining, and progression to straight-line jogging.',
        },
      },
      {
        name: { tr: 'Bireysel Saha & Yön Değiştirme', en: 'Pitch Rehab & Cutting' },
        durationLabel: { tr: '16 – 28. Hafta', en: 'Weeks 16–28' },
        percentOfTotal: 32,
        description: {
          tr: 'Topla bireysel çalışmalar, sprint testleri ve kontrollü yön değiştirme drilleri.',
          en: 'Individual ball work, high-speed sprints, and controlled change-of-direction drills.',
        },
      },
      {
        name: { tr: 'Takımla Antrenman & Maç Ritmi', en: 'Full Squad & Match Fitness' },
        durationLabel: { tr: '28 – 36+ Hafta', en: 'Weeks 28–36+' },
        percentOfTotal: 18,
        description: {
          tr: 'İkili mücadelelere katılım, hazırlık dakikaları ve kademeli ilk 11 dönüşü.',
          en: 'Full-contact team sessions, substitute cameos, and gradual return to starting XI.',
        },
      },
    ],
    keywords: [
      'acl',
      'ön çapraz',
      'on capraz',
      'çapraz bağ',
      'capraz bag',
      'anterior cruciate',
      'cruciate',
      'kopma',
    ],
  },
  {
    id: 'hamstring-strain',
    name: {
      tr: 'Arka Adale (Hamstring) Yırtığı / Zorlanması',
      en: 'Hamstring Strain / Tear',
    },
    medicalTerm: 'Biceps Femoris / Semitendinosus Injury',
    bodyZone: 'hamstring',
    severity: 'moderate',
    minWeeks: 3,
    maxWeeks: 6,
    recurrenceRisk: 78,
    gradeMultipliers: {
      grade1: [1, 3],
      grade2: [3, 6],
      grade3: [8, 14],
    },
    summary: {
      tr: 'Uyluğun arka kısmındaki koşu kas liflerinin aşırı gerilmesi veya yırtılmasıdır. Modern futbolda en sık görülen kas sakatlığıdır. 1. derece hafif gerilme, 2. derece kısmi yırtık, 3. derece ise tam yırtıktır.',
      en: 'Overstretching or tearing of the muscle fibers at the back of the thigh. The single most common injury in modern football, graded from Grade 1 (mild pull) to Grade 3 (complete rupture).',
    },
    howItHappens: {
      tr: 'Maksimum hızda sprint atarken, yorgunluk anında uzun bir adıma uzanırken veya sıkışık fikstürde kas yeterince toparlanmadan yüksek şiddetli koşu yaparken ani bir "batma" hissiyle ortaya çıkar.',
      en: 'Typically hits during high-speed sprinting, overstriding to reach a loose ball, or late in matches when neuromuscular fatigue peaks.',
    },
    watchouts: {
      tr: 'Nüks (tekrarlama) oranı en yüksek futbol sakatlığıdır. Oyuncu ağrısı geçtiğini hissetse bile maksimum sprint hızına (Top Speed %95+) çıkmadan maça dönmesi sık sık aynı yerden tekrar yırtılmaya yol açar.',
      en: 'Highest re-injury rate in football. Even when pain disappears, returning without hitting 95%+ max sprint velocity in training often triggers a setback.',
    },
    phases: [
      {
        name: { tr: 'Akut Dinlenme & Ödem Kontrolü', en: 'Acute Rest & Inflammation' },
        durationLabel: { tr: '1 – 5. Gün', en: 'Days 1–5' },
        percentOfTotal: 20,
        description: {
          tr: 'Buz, kompresyon, ağrısız hareket aralığı ve hafif izometrik yüklemeler.',
          en: 'Ice, compression, pain-free mobility, and gentle isometric contractions.',
        },
      },
      {
        name: { tr: 'Eksantrik Güçlendirme', en: 'Eccentric Strengthening' },
        durationLabel: { tr: '1 – 3. Hafta', en: 'Weeks 1–3' },
        percentOfTotal: 35,
        description: {
          tr: 'Nordic hamstring benzeri kas uzatarak güçlendirme ve hafif tempolu koşular.',
          en: 'Progressive eccentric loading (e.g., Nordics) and low-intensity jogging.',
        },
      },
      {
        name: { tr: 'Yüksek Hızlı Sprint Testi', en: 'High-Speed Sprint Progression' },
        durationLabel: { tr: '3 – 5. Hafta', en: 'Weeks 3–5' },
        percentOfTotal: 28,
        description: {
          tr: 'GPS takibiyle kademeli olarak %80 → %95+ maksimum hıza çıkma ve şut çalışmaları.',
          en: 'GPS-monitored progression from 80% to 95%+ top speed plus striking drills.',
        },
      },
      {
        name: { tr: 'Takıma Dönüş', en: 'Return to Squad' },
        durationLabel: { tr: 'Son Hafta', en: 'Final Week' },
        percentOfTotal: 17,
        description: {
          tr: 'Tam tempolu takım antrenmanı ve kontrollü maç dakikaları.',
          en: 'Full team sessions followed by managed match minutes.',
        },
      },
    ],
    keywords: [
      'hamstring',
      'arka adale',
      'arka uyluk',
      'biceps femoris',
      'uyluk arka',
      'kas yırtığı',
      'kas yirtigi',
      'adale',
      'muscle strain',
      'thigh',
    ],
  },
  {
    id: 'meniscus-tear',
    name: {
      tr: 'Menisküs Yırtığı',
      en: 'Meniscus Tear',
    },
    medicalTerm: 'Medial / Lateral Meniscal Tear',
    bodyZone: 'knee',
    severity: 'high',
    minWeeks: 6,
    maxWeeks: 14,
    recurrenceRisk: 48,
    summary: {
      tr: 'Diz ekleminde kemikler arasında amortisör görevi gören C şeklindeki kıkırdak yastıkçığın yırtılmasıdır. Küçük yırtıklarda tıraşlama (menisektomi) ile 4-6 haftada dönülebilirken, dikişle onarımda süreç 3-4 aya uzar.',
      en: 'A tear in the C-shaped shock-absorbing cartilage inside the knee. A surgical trim (meniscectomy) allows a faster 4–6 week return, whereas a full repair takes 3–4 months to protect long-term knee health.',
    },
    howItHappens: {
      tr: 'Diz bükülü haldeyken ayak üzerinde dönme hareketi, sert bir ikili mücadelede dize gelen yan darbe veya ani çömelme/kalkma pozisyonlarında meydana gelir.',
      en: 'Occurs during forceful twisting on a flexed knee, awkward landings, or direct lateral contact in a tackle.',
    },
    watchouts: {
      tr: 'Dizde kilitlenme veya sıvı toplanması (ödem) yüklenmenin erken olduğunu gösterir. Kısa vadeli dönüş için dikiş yerine tıraşlama seçilmesi ilerleyen yaşlarda kıkırdak aşınmasını hızlandırabilir.',
      en: 'Joint locking or recurring swelling signals overload. Rushing back after a meniscal repair risks tearing the sutures.',
    },
    phases: [
      {
        name: { tr: 'Koruma & Hareket Açıklığı', en: 'Protection & Range of Motion' },
        durationLabel: { tr: '1 – 2. Hafta', en: 'Weeks 1–2' },
        percentOfTotal: 22,
        description: {
          tr: 'Şişliğin indirilmesi, koltuk değneği (onarımsa) ve ağrısız bükme egzersizleri.',
          en: 'Swelling control, protected weight-bearing (if repaired), and gentle flexion.',
        },
      },
      {
        name: { tr: 'Diz Çevresi Kuvvetlendirme', en: 'Knee Stability & Strength' },
        durationLabel: { tr: '3 – 6. Hafta', en: 'Weeks 3–6' },
        percentOfTotal: 33,
        description: {
          tr: 'Bisiklet, havuz içi koşu ve uyluk kaslarının yeniden güçlendirilmesi.',
          en: 'Stationary cycling, hydrotherapy, and rebuilding quad and glute strength.',
        },
      },
      {
        name: { tr: 'Saha Koşuları & Topla Çalışma', en: 'Pitch Running & Ball Work' },
        durationLabel: { tr: '6 – 10. Hafta', en: 'Weeks 6–10' },
        percentOfTotal: 27,
        description: {
          tr: 'Çim zeminde koşu, pas çalışmaları ve hafif yön değişiklikleri.',
          en: 'Grass running, passing drills, and controlled directional changes.',
        },
      },
      {
        name: { tr: 'Tam Temas & Maç Kadrosu', en: 'Full Contact & Selection' },
        durationLabel: { tr: 'Son 2 Hafta', en: 'Final 2 Weeks' },
        percentOfTotal: 18,
        description: {
          tr: 'Takımla çift kale antrenmanları ve maç kadrosuna dönüş.',
          en: 'Full-contact team training and return to matchday squad.',
        },
      },
    ],
    keywords: [
      'menisküs',
      'meniskus',
      'meniscus',
      'meniscal',
      'kıkırdak',
      'kikirdak',
      'cartilage',
    ],
  },
  {
    id: 'mcl-sprain',
    name: {
      tr: 'Diz İç Yan Bağ (MCL) Zorlanması',
      en: 'Medial Collateral Ligament (MCL) Sprain',
    },
    medicalTerm: 'MCL Grade I–III Sprain',
    bodyZone: 'knee',
    severity: 'moderate',
    minWeeks: 3,
    maxWeeks: 8,
    recurrenceRisk: 35,
    gradeMultipliers: {
      grade1: [2, 3],
      grade2: [4, 7],
      grade3: [8, 12],
    },
    summary: {
      tr: 'Dizin iç tarafında bulunan ve dizin içe doğru esnemesini engelleyen bağın gerilmesi veya kısmen yırtılmasıdır. Ön çapraz bağın aksine kanlanması iyidir; çoğu vakada ameliyat gerekmeden iyileşir.',
      en: 'Stretching or tearing of the ligament on the inner side of the knee. Unlike the ACL, the MCL has a strong blood supply and usually heals well without surgery.',
    },
    howItHappens: {
      tr: 'Dizin dış tarafına alınan sert bir darbe sonucu dizin içe doğru zorlanmasıyla veya pas/şut sırasında ayak dışa açıkken ters baskı oluşmasıyla gerçekleşir.',
      en: 'Typically caused by a direct impact to the outside of the knee forcing it inward, or catching studs in the turf during a tackle.',
    },
    watchouts: {
      tr: 'Ayak içi sert paslar (iç yan bağa direkt yük bindirir) rehabilitasyonun son aşamasına kadar ağrı yapabilir; bu hareket tam ağrısız olmadan maç temposuna dönülmemelidir.',
      en: 'Crisp inside-of-the-foot passing directly stresses the MCL and is often the final milestone before full clearance.',
    },
    phases: [
      {
        name: { tr: 'Dizlik & Ödem Azaltma', en: 'Bracing & Swelling Reduction' },
        durationLabel: { tr: '1. Hafta', en: 'Week 1' },
        percentOfTotal: 20,
        description: {
          tr: 'Gerekirse menteşeli dizlik ile bağın korunması ve buz uygulaması.',
          en: 'Hinged knee brace if needed, ice therapy, and protecting the inner joint.',
        },
      },
      {
        name: { tr: 'Kuvvet & Düz Koşu', en: 'Strength & Linear Running' },
        durationLabel: { tr: '2 – 4. Hafta', en: 'Weeks 2–4' },
        percentOfTotal: 35,
        description: {
          tr: 'Dizi sabitleyen kasların güçlendirilmesi ve düz hat koşuları.',
          en: 'Strengthening surrounding muscles and returning to straight-line running.',
        },
      },
      {
        name: { tr: 'Yan Hareketler & Pas Testi', en: 'Lateral Agility & Passing' },
        durationLabel: { tr: '4 – 6. Hafta', en: 'Weeks 4–6' },
        percentOfTotal: 28,
        description: {
          tr: 'Yana kayma, keskin dönüşler ve kademeli sert ayak içi pas denemeleri.',
          en: 'Lateral shuffles, cutting drills, and progressive firm inside-foot passes.',
        },
      },
      {
        name: { tr: 'Takımla Çalışma', en: 'Full Squad Integration' },
        durationLabel: { tr: 'Son Hafta', en: 'Final Week' },
        percentOfTotal: 17,
        description: {
          tr: 'İkili mücadele onayı ve maç kondisyonu.',
          en: 'Contact clearance and match readiness.',
        },
      },
    ],
    keywords: ['mcl', 'iç yan bağ', 'ic yan bag', 'yan bağ', 'yan bag', 'medial collateral'],
  },
  {
    id: 'achilles-rupture',
    name: {
      tr: 'Aşil Tendonu Kopması / Tendinit',
      en: 'Achilles Tendon Rupture',
    },
    medicalTerm: 'Achilles Tendon Rupture',
    bodyZone: 'calf',
    severity: 'critical',
    minWeeks: 24,
    maxWeeks: 36,
    recurrenceRisk: 52,
    summary: {
      tr: 'Baldır kasını topuk kemiğine bağlayan, vücudun en güçlü tendonunun kopmasıdır. Patlayıcı koşu ve sıçrama gücü için kritik olduğundan ameliyat ve uzun, sabırlı bir rehabilitasyon gerektirir.',
      en: 'A tear of the thick tendon connecting the calf muscles to the heel bone. Vital for explosive acceleration and jumping, a full rupture requires surgery and a long rehab.',
    },
    howItHappens: {
      tr: 'Genellikle oyuncu durduğu yerden aniden depar atmaya kalktığında sanki "arkadan biri tekme atmış gibi" bir his ve sesle temassız olarak gerçekleşir.',
      en: 'Often happens with zero contact when pushing off forcefully into a sprint—players frequently describe feeling like they were kicked in the back of the heel.',
    },
    watchouts: {
      tr: 'Tendonun aşırı uzamadan (elongasyon) iyileşmesi çok önemlidir. Dönüş sonrası ilk sezonda patlayıcı ilk adım hızında geçici düşüş görülebilir.',
      en: 'Preventing tendon elongation during early rehab is critical. Explosive first-step acceleration can take up to a full year to return to peak levels.',
    },
    phases: [
      {
        name: { tr: 'Cerrahi & Özel Bot Dönemi', en: 'Surgery & Protective Boot' },
        durationLabel: { tr: '0 – 8. Hafta', en: 'Weeks 0–8' },
        percentOfTotal: 25,
        description: {
          tr: 'Tendonu koruyan açılı ortopedik bot ve kademeli topuk açısı düşürme.',
          en: 'Immobilization in a wedge boot with gradual ankle angle progression.',
        },
      },
      {
        name: { tr: 'Yürüme & Baldır Kuvveti', en: 'Walking & Calf Loading' },
        durationLabel: { tr: '8 – 16. Hafta', en: 'Weeks 8–16' },
        percentOfTotal: 30,
        description: {
          tr: 'Normal yürüyüşe geçiş, tek ayak parmak ucu yükselmeleri ve güçlenme.',
          en: 'Normal gait restoration, progressive calf raises, and strength recovery.',
        },
      },
      {
        name: { tr: 'Koşu & Pliometrik Zıplama', en: 'Running & Plyometrics' },
        durationLabel: { tr: '16 – 26. Hafta', en: 'Weeks 16–26' },
        percentOfTotal: 28,
        description: {
          tr: 'Koşu bandından çime geçiş, sıçrama ve yön değiştirme drilleri.',
          en: 'Return to jogging, reactive hopping, and high-tempo pitch drills.',
        },
      },
      {
        name: { tr: 'Takımla Antrenman', en: 'Squad Training & Return' },
        durationLabel: { tr: '26 – 34. Hafta', en: 'Weeks 26–34' },
        percentOfTotal: 17,
        description: {
          tr: 'Tam tempolu antrenmanlar ve kademeli maç dönüşü.',
          en: 'Full training load and progressive match reintroduction.',
        },
      },
    ],
    keywords: ['aşil', 'asil', 'achilles', 'tendon kopma', 'topuk tendonu'],
  },
  {
    id: 'groin-pubalgia',
    name: {
      tr: 'Kasık / Adduktor Zorlanması (Pubalgia)',
      en: 'Groin / Adductor Strain (Sports Hernia)',
    },
    medicalTerm: 'Adductor Tendinopathy / Athletic Pubalgia',
    bodyZone: 'groin',
    severity: 'moderate',
    minWeeks: 2,
    maxWeeks: 6,
    recurrenceRisk: 68,
    gradeMultipliers: {
      grade1: [1, 2],
      grade2: [3, 6],
      grade3: [8, 12],
    },
    summary: {
      tr: 'İç uyluk (adduktor) kaslarının veya kasık bölgesindeki karın-bacak bağlantı noktalarının zorlanmasıdır. Kronikleşirse "sporcu fıtığı / pubalgia" adını alır ve maç ritmini ciddi şekilde bozar.',
      en: 'Injury to the inner thigh (adductor) muscles or lower abdominal-pelvic junction. If it becomes chronic (athletic pubalgia), it causes nagging pain during shooting and turning.',
    },
    howItHappens: {
      tr: 'Sert şut çekerken, kayarak müdahale sırasında bacak aşırı açıldığında veya çok sık yön değiştirilen maçlarda biriken yüklenmeyle ortaya çıkar.',
      en: 'Triggered by powerful kicking, over-stretching in a sliding tackle, or cumulative overload from rapid lateral cutting.',
    },
    watchouts: {
      tr: 'Ağrı kesiciyle oynamaya devam etmek basit bir kasık zorlanmasını aylarca süren kronik pubalgiaya çevirebilir. Karın (core) ve kalça stabilitesi birlikte çalışılmalıdır.',
      en: 'Playing through pain with injections can turn a 2-week strain into chronic pubalgia requiring surgery. Core and pelvic stability are essential.',
    },
    phases: [
      {
        name: { tr: 'Yük Azaltma & Rahatlama', en: 'Deloading & Pain Control' },
        durationLabel: { tr: '1 – 5. Gün', en: 'Days 1–5' },
        percentOfTotal: 22,
        description: {
          tr: 'Şut ve ani dönüşlerin kesilmesi, hafif izometrik sıkıştırma egzersizleri.',
          en: 'Stopping kicking/cutting, light isometric adductor squeezes.',
        },
      },
      {
        name: { tr: 'Core & Adduktor Güçlendirme', en: 'Core & Adductor Rehab' },
        durationLabel: { tr: '1 – 3. Hafta', en: 'Weeks 1–3' },
        percentOfTotal: 35,
        description: {
          tr: 'Copenhagen plank benzeri iç bacak kuvvetlendirme ve düz koşular.',
          en: 'Copenhagen adductor exercises, pelvic stability, and straight running.',
        },
      },
      {
        name: { tr: 'Topla Pas & Şut Yüklemesi', en: 'Passing & Kicking Load' },
        durationLabel: { tr: '3 – 5. Hafta', en: 'Weeks 3–5' },
        percentOfTotal: 25,
        description: {
          tr: 'Kısa pastan uzun top ve sert şuta kademeli geçiş.',
          en: 'Graduated progression from short passing to long balls and full shooting.',
        },
      },
      {
        name: { tr: 'Takıma Dönüş', en: 'Full Squad Return' },
        durationLabel: { tr: 'Son Hafta', en: 'Final Week' },
        percentOfTotal: 18,
        description: {
          tr: 'Ağrısız tam antrenman ve maç kadrosuna katılım.',
          en: 'Pain-free full sessions and matchday clearance.',
        },
      },
    ],
    keywords: [
      'kasık',
      'kasik',
      'groin',
      'adduktor',
      'adductor',
      'pubalgia',
      'pubis',
      'fıtık',
      'fitik',
      'osteitis',
    ],
  },
  {
    id: 'ankle-sprain',
    name: {
      tr: 'Ayak Bileği Burkulması (Bağ Hasarı)',
      en: 'Ankle Ligament Sprain',
    },
    medicalTerm: 'Lateral / High Ankle (Syndesmosis) Sprain',
    bodyZone: 'ankle',
    severity: 'low',
    minWeeks: 2,
    maxWeeks: 6,
    recurrenceRisk: 55,
    gradeMultipliers: {
      grade1: [1, 2],
      grade2: [3, 5],
      grade3: [6, 10],
    },
    summary: {
      tr: 'Ayak bileğinin içe veya dışa ters dönmesi sonucu bileği tutan bağların esnemesi ya da kısmen yırtılmasıdır. Basit yan bağ burkulmaları hızlı iyileşirken, "yüksek bilek (sindesmoz)" burkulması daha uzun sürer.',
      en: 'Stretching or tearing of the stabilizing ligaments around the ankle joint. Standard lateral sprains heal quickly, whereas high ankle (syndesmosis) sprains take significantly longer.',
    },
    howItHappens: {
      tr: 'Hava topundan inerken başka bir oyuncunun ayağına basma, bozuk çim zeminde bileğin dönmesi veya geç gelen bir kayarak müdahale sonrası oluşur.',
      en: 'Landing on an opponent’s foot after a header, rolling the ankle on uneven turf, or taking a heavy late tackle.',
    },
    watchouts: {
      tr: 'Şişlik indikten sonra bilekteki denge reseptörleri (propriyosepsiyon) zayıflar; denge çalışması yapılmadan dönülürse bilek tekrar kolayca burkulur.',
      en: 'Balance receptors weaken after a sprain—skipping proprioception rehab leads to chronic ankle instability and repeat sprains.',
    },
    phases: [
      {
        name: { tr: 'Şişlik & Koruma', en: 'Swelling & Protection' },
        durationLabel: { tr: '1 – 4. Gün', en: 'Days 1–4' },
        percentOfTotal: 22,
        description: {
          tr: 'Buz, yükseltme, elastik bandaj ve ağrısız yürüme.',
          en: 'Ice, elevation, compression, and restoring pain-free walking.',
        },
      },
      {
        name: { tr: 'Hareket & Denge Çalışması', en: 'Mobility & Balance' },
        durationLabel: { tr: '1 – 2. Hafta', en: 'Weeks 1–2' },
        percentOfTotal: 33,
        description: {
          tr: 'Bilek mobilitesi, direnç lastiği kuvvetlendirme ve tek ayak denge tahtası.',
          en: 'Ankle range-of-motion, resistance band work, and single-leg balance.',
        },
      },
      {
        name: { tr: 'Saha Çeviklik & Bantlama', en: 'Pitch Agility & Taping' },
        durationLabel: { tr: '2 – 4. Hafta', en: 'Weeks 2–4' },
        percentOfTotal: 27,
        description: {
          tr: 'Koruyucu bantlama ile zikzak koşular, ani duruşlar ve top kontrolü.',
          en: 'Taped zig-zag runs, sharp stops, and ball mastery drills.',
        },
      },
      {
        name: { tr: 'Takımla Antrenman', en: 'Return to Squad' },
        durationLabel: { tr: 'Son Hafta', en: 'Final Week' },
        percentOfTotal: 18,
        description: {
          tr: 'İkili mücadele testleri ve maç kadrosuna dönüş.',
          en: 'Contact drills and match availability.',
        },
      },
    ],
    keywords: [
      'ayak bileği',
      'ayak bilegi',
      'bilek',
      'burkulma',
      'ankle',
      'sprain',
      'sindesmoz',
      'syndesmosis',
    ],
  },
  {
    id: 'metatarsal-fracture',
    name: {
      tr: 'Ayak Tarak Kemiği (Metatars) Kırığı',
      en: 'Metatarsal Fracture',
    },
    medicalTerm: '5th Metatarsal / Jones Fracture',
    bodyZone: 'ankle',
    severity: 'high',
    minWeeks: 8,
    maxWeeks: 14,
    recurrenceRisk: 45,
    summary: {
      tr: 'Ayak tarak kemiklerinden birinde (futbolda en sık 5. tarak kemiğinde) oluşan stres kırığı veya darbe kırığıdır. Kemik kaynamasının röntgen/BT ile doğrulanması şarttır.',
      en: 'A stress or impact fracture in one of the long bones of the forefoot—most famously the 5th metatarsal (Jones fracture). Complete bone union must be confirmed on imaging.',
    },
    howItHappens: {
      tr: 'Rakip kramponun ayağın üstüne sertçe basması veya aşırı maç yükü altında kemiğin dış kenarına binen tekrarlayıcı stres sonucu oluşur.',
      en: 'Caused either by an opponent stamping directly on the foot or repetitive high-load stress on the outer edge of the boot.',
    },
    watchouts: {
      tr: '5. metatars bölgesinin kan dolaşımı zayıftır; tam kaynama olmadan sahaya dönmek kemiğin yeniden kırılmasına (non-union) yol açabilir.',
      en: 'Blood supply to the 5th metatarsal is limited; returning before complete bone healing carries a notable risk of refracture.',
    },
    phases: [
      {
        name: { tr: 'Sabitleme & Kemik Kaynaması', en: 'Immobilization & Bone Healing' },
        durationLabel: { tr: '0 – 4. Hafta', en: 'Weeks 0–4' },
        percentOfTotal: 32,
        description: {
          tr: 'Koruyucu bot veya cerrahi vida sonrası ayağa yük vermeden dinlenme.',
          en: 'Protective boot or surgical screw fixation with non-weight-bearing rest.',
        },
      },
      {
        name: { tr: 'Kademeli Yük & Bisiklet', en: 'Weight-Bearing & Cycling' },
        durationLabel: { tr: '4 – 8. Hafta', en: 'Weeks 4–8' },
        percentOfTotal: 28,
        description: {
          tr: 'Kontrol röntgeni sonrası yürüme, havuz ve darbesiz kondisyon.',
          en: 'Post-scan walking progression, swimming, and zero-impact cardio.',
        },
      },
      {
        name: { tr: 'Koşu & Krampon Uyumu', en: 'Running & Boot Adaptation' },
        durationLabel: { tr: '8 – 11. Hafta', en: 'Weeks 8–11' },
        percentOfTotal: 24,
        description: {
          tr: 'Özel tabanlıkla düz koşular, hafif pas ve yön değiştirme.',
          en: 'Custom insoles, grass running, passing, and controlled turning.',
        },
      },
      {
        name: { tr: 'Takıma Dönüş', en: 'Full Training & Match' },
        durationLabel: { tr: '11 – 14. Hafta', en: 'Weeks 11–14' },
        percentOfTotal: 16,
        description: {
          tr: 'Sert şut ve ikili mücadele onayı sonrası maç kadrosu.',
          en: 'Full striking load and return to competitive matches.',
        },
      },
    ],
    keywords: [
      'tarak kemiği',
      'tarak kemigi',
      'metatars',
      'metatarsal',
      'ayak kırığı',
      'ayak kirigi',
      'kırık',
      'kirik',
      'fracture',
      'jones',
    ],
  },
  {
    id: 'calf-strain',
    name: {
      tr: 'Baldır (Kalf / Soleus) Kas Zorlanması',
      en: 'Calf (Gastrocnemius / Soleus) Strain',
    },
    medicalTerm: 'Calf Muscle Strain',
    bodyZone: 'calf',
    severity: 'moderate',
    minWeeks: 2,
    maxWeeks: 5,
    recurrenceRisk: 64,
    gradeMultipliers: {
      grade1: [1, 2],
      grade2: [3, 5],
      grade3: [6, 10],
    },
    summary: {
      tr: 'Alt bacağın arkasındaki baldır kaslarında (gastroknemius veya daha derindeki soleus) oluşan lif zorlanması veya yırtığıdır. Özellikle 28+ yaş futbolcularda sık görülür.',
      en: 'A strain or tear in the lower-leg calf muscles (gastrocnemius or deeper soleus). Particularly common in experienced players and congested schedules.',
    },
    howItHappens: {
      tr: 'Durgun halden ani hızlanma, sıçrama anı veya sert zeminlerde uzun süreli yüksek tempo sonrası baldırda sertleşme ve ani ağrıyla oluşur.',
      en: 'Happens during explosive push-offs, jumping, or cumulative fatigue on firm pitches.',
    },
    watchouts: {
      tr: 'Soleus (derin baldır) sakatlıkları sinsi ilerler; düz koşuda ağrı yapmayıp maçta aniden tekrarlayabilir.',
      en: 'Deep soleus strains are notoriously deceptive—feeling fine in light jogging but flaring up under match sprint demands.',
    },
    phases: [
      {
        name: { tr: 'Dinlenme & Yük Azaltma', en: 'Rest & Offloading' },
        durationLabel: { tr: '1 – 4. Gün', en: 'Days 1–4' },
        percentOfTotal: 22,
        description: {
          tr: 'Topuk destekli ayakkabı, buz ve hafif esneme.',
          en: 'Heel lifts, ice, and gentle pain-free mobility.',
        },
      },
      {
        name: { tr: 'Baldır Kuvvetlendirme', en: 'Calf Strengthening' },
        durationLabel: { tr: '1 – 2. Hafta', en: 'Weeks 1–2' },
        percentOfTotal: 34,
        description: {
          tr: 'Düz ve bükülü dizle baldır yükselmeleri (calf raises).',
          en: 'Straight-knee and bent-knee calf raises to target both muscles.',
        },
      },
      {
        name: { tr: 'Koşu & Sprint Yüklemesi', en: 'Running & Acceleration' },
        durationLabel: { tr: '2 – 4. Hafta', en: 'Weeks 2–4' },
        percentOfTotal: 26,
        description: {
          tr: 'Tempolu koşu, ani kalkışlar ve topla yön değiştirme.',
          en: 'Tempo running, accelerations, and ball drills.',
        },
      },
      {
        name: { tr: 'Takıma Dönüş', en: 'Squad Clearance' },
        durationLabel: { tr: 'Son Hafta', en: 'Final Week' },
        percentOfTotal: 18,
        description: {
          tr: 'Tam takım antrenmanı ve maç temposu.',
          en: 'Full squad sessions and matchday readiness.',
        },
      },
    ],
    keywords: ['baldır', 'baldir', 'kalf', 'calf', 'soleus', 'gastroknemius', 'alt bacak'],
  },
  {
    id: 'quadriceps-strain',
    name: {
      tr: 'Ön Uyluk (Kuadriseps) Zorlanması',
      en: 'Quadriceps Strain / Tear',
    },
    medicalTerm: 'Rectus Femoris Injury',
    bodyZone: 'quadriceps',
    severity: 'moderate',
    minWeeks: 3,
    maxWeeks: 6,
    recurrenceRisk: 54,
    gradeMultipliers: {
      grade1: [1, 2],
      grade2: [3, 6],
      grade3: [8, 12],
    },
    summary: {
      tr: 'Uyluğun ön tarafındaki şut çekme kasının (özellikle rektus femoris) gerilmesi veya yırtılmasıdır. Şut ve uzun pas gücünü doğrudan etkiler.',
      en: 'A strain or tear of the front thigh kicking muscles (most often rectus femoris). Directly affects striking power and deceleration.',
    },
    howItHappens: {
      tr: 'Sert bir şut veya degaj esnasında, özellikle kas tam ısınmadan ya da ani frenleme sırasında oluşur.',
      en: 'Most commonly occurs during a forceful strike, goal kick, or sudden hard braking from a sprint.',
    },
    watchouts: {
      tr: 'Koşular ağrısız olsa bile maksimum güçte şut denemeleri en son aşamaya bırakılmalıdır.',
      en: 'Even when running feels 100%, full-power shooting puts peak tension on the quad and must be reintroduced gradually.',
    },
    phases: [
      {
        name: { tr: 'Akut Kontrol', en: 'Acute Control' },
        durationLabel: { tr: '1 – 5. Gün', en: 'Days 1–5' },
        percentOfTotal: 20,
        description: {
          tr: 'Buz, kompresyon ve ağrısız diz bükme.',
          en: 'Ice, compression, and gentle pain-free knee bending.',
        },
      },
      {
        name: { tr: 'Kuvvet & İzometrik Yük', en: 'Strength Rebuilding' },
        durationLabel: { tr: '1 – 3. Hafta', en: 'Weeks 1–3' },
        percentOfTotal: 35,
        description: {
          tr: 'Salon kuvvetlendirme ve düz hat koşularına başlangıç.',
          en: 'Gym loading and return to straight-line jogging.',
        },
      },
      {
        name: { tr: 'Kademeli Şut & Sprint', en: 'Progressive Kicking & Sprints' },
        durationLabel: { tr: '3 – 5. Hafta', en: 'Weeks 3–5' },
        percentOfTotal: 28,
        description: {
          tr: 'Kısa pastan sert şut ve ani duruş testlerine geçiş.',
          en: 'Graduated passing to full-power shooting and hard braking.',
        },
      },
      {
        name: { tr: 'Takıma Dönüş', en: 'Full Squad Return' },
        durationLabel: { tr: 'Son Hafta', en: 'Final Week' },
        percentOfTotal: 17,
        description: {
          tr: 'Tam tempolu antrenman ve maç kadrosu.',
          en: 'Full training load and match selection.',
        },
      },
    ],
    keywords: [
      'kuadriseps',
      'quadriceps',
      'quad',
      'ön uyluk',
      'on uyluk',
      'ön adale',
      'on adale',
      'rectus femoris',
    ],
  },
  {
    id: 'shoulder-dislocation',
    name: {
      tr: 'Omuz Çıkığı / AC Eklem Hasarı',
      en: 'Shoulder Dislocation / AC Joint Injury',
    },
    medicalTerm: 'Glenohumeral Dislocation / AC Separation',
    bodyZone: 'shoulder',
    severity: 'moderate',
    minWeeks: 3,
    maxWeeks: 8,
    recurrenceRisk: 58,
    summary: {
      tr: 'Omuz ekleminin yerinden çıkması veya köprücük kemiği bağlantısındaki (AC eklem) bağların zorlanmasıdır. Kalecilerde dönüş süresi saha oyuncularına göre biraz daha uzun olur.',
      en: 'Displacement of the shoulder joint or sprain of the collarbone (AC) joint. Outfield players often return faster with strapping, while goalkeepers need extra diving stability.',
    },
    howItHappens: {
      tr: 'Hava topu sonrası kontrolsüz şekilde omuz veya açık kol üzerine düşme ya da kalecilerin sert kurtarış anında zemine çarpmasıyla gerçekleşir.',
      en: 'Landing heavily on an outstretched arm or directly onto the point of the shoulder after an aerial challenge or diving save.',
    },
    watchouts: {
      tr: 'İlk çıkıktan sonra kapsül gevşediği için sezon içi tekrar çıkma riski vardır; birçok oyuncu sezonu özel omuz bandajıyla tamamlayıp yazın ameliyat olmayı tercih eder.',
      en: 'High risk of repeat subluxation in contact duels; many players manage with specialized shoulder harnesses until off-season surgery.',
    },
    phases: [
      {
        name: { tr: 'Askı & Dinlenme', en: 'Sling & Protection' },
        durationLabel: { tr: '1 – 2. Hafta', en: 'Weeks 1–2' },
        percentOfTotal: 25,
        description: {
          tr: 'Omuz askısı ile dokuların sakinleşmesi; bacak kondisyonu bisikletle korunur.',
          en: 'Sling immobilization while maintaining leg fitness on a stationary bike.',
        },
      },
      {
        name: { tr: 'Rotator Manşet Kuvveti', en: 'Rotator Cuff Rehab' },
        durationLabel: { tr: '2 – 4. Hafta', en: 'Weeks 2–4' },
        percentOfTotal: 32,
        description: {
          tr: 'Omuz çevresi stabilizatör kasların güçlendirilmesi ve temassız saha koşuları.',
          en: 'Stabilizer strengthening and non-contact pitch running.',
        },
      },
      {
        name: { tr: 'Düşme & Temas Hazırlığı', en: 'Contact & Fall Prep' },
        durationLabel: { tr: '4 – 6. Hafta', en: 'Weeks 4–6' },
        percentOfTotal: 25,
        description: {
          tr: 'Koruyucu omuz bandajı ile ikili mücadele ve omuz omuza testler.',
          en: 'Taped shoulder-to-shoulder duels and controlled contact drills.',
        },
      },
      {
        name: { tr: 'Maç Kadrosu', en: 'Match Clearance' },
        durationLabel: { tr: 'Son Hafta', en: 'Final Week' },
        percentOfTotal: 18,
        description: {
          tr: 'Tam temas onayı ve maçlara dönüş.',
          en: 'Full contact clearance and competitive return.',
        },
      },
    ],
    keywords: [
      'omuz',
      'shoulder',
      'çıkık',
      'cikik',
      'dislocation',
      'köprücük',
      'koprucuk',
      'clavicle',
      'collarbone',
    ],
  },
  {
    id: 'concussion',
    name: {
      tr: 'Beyin Sarsıntısı (Kafa Travması)',
      en: 'Concussion (Head Trauma)',
    },
    medicalTerm: 'Sport-Related Concussion (SRC)',
    bodyZone: 'head',
    severity: 'high',
    minWeeks: 1,
    maxWeeks: 3,
    recurrenceRisk: 40,
    summary: {
      tr: 'Başa alınan darbe sonucu beyin fonksiyonlarında geçici sarsıntı oluşmasıdır. FIFA ve UEFA’nın zorunlu "Kademeli Dönüş Protokolü" uygulanır; semptomlar tamamen geçmeden oyuncu sahaya çıkamaz.',
      en: 'A temporary disturbance in brain function caused by impact. Governed by strict FIFA/UEFA graduated return-to-play protocols—players cannot return until completely symptom-free.',
    },
    howItHappens: {
      tr: 'Hava topu mücadelesinde kafa kafaya çarpışma, dirsek darbesi veya yakın mesafeden sert şutun başa isabet etmesiyle meydana gelir.',
      en: 'Head-to-head collisions in aerial duels, elbow impacts, or taking a high-velocity ball directly to the head.',
    },
    watchouts: {
      tr: 'İlk sarsıntı tam iyileşmeden ikinci bir darbe almak ciddi nörolojik risk taşır. Baş ağrısı, ışık hassasiyeti veya baş dönmesi geri gelirse protokol bir adım geriye alınır.',
      en: 'Second impact before full recovery carries severe neurological risk. Any return of headache, dizziness, or light sensitivity resets the protocol step.',
    },
    phases: [
      {
        name: { tr: 'Tam Fiziksel & Bilişsel Dinlenme', en: 'Complete Rest' },
        durationLabel: { tr: '24 – 48 Saat', en: '24–48 Hours' },
        percentOfTotal: 25,
        description: {
          tr: 'Ekran ve yüksek ışıktan uzak, semptom takibi altında tam dinlenme.',
          en: 'Relative physical and cognitive rest with symptom monitoring.',
        },
      },
      {
        name: { tr: 'Hafif Aerobik Aktivite', en: 'Light Aerobic Exercise' },
        durationLabel: { tr: '3 – 4. Gün', en: 'Days 3–4' },
        percentOfTotal: 25,
        description: {
          tr: 'Düşük nabızda yürüyüş veya sabit bisiklet (semptom yoksa ilerlenir).',
          en: 'Low-intensity walking or stationary cycling if symptom-free.',
        },
      },
      {
        name: { tr: 'Temassız Saha & Kafa Topsuz Çalışma', en: 'Non-Contact Pitch Drills' },
        durationLabel: { tr: '5 – 6. Gün', en: 'Days 5–6' },
        percentOfTotal: 25,
        description: {
          tr: 'Koşu ve pas drilleri; kafa topu ve ikili mücadele kesinlikle yasaktır.',
          en: 'Running and passing drills with zero heading or body contact.',
        },
      },
      {
        name: { tr: 'Nörolojik Onay & Maç', en: 'Medical Clearance & Play' },
        durationLabel: { tr: '7+ Gün', en: 'Day 7+' },
        percentOfTotal: 25,
        description: {
          tr: 'Bağımsız doktor değerlendirmesi sonrası tam antrenman ve maç onayı.',
          en: 'Independent physician sign-off before full contact and match play.',
        },
      },
    ],
    keywords: [
      'beyin sarsıntısı',
      'beyin sarsintisi',
      'sarsıntı',
      'sarsinti',
      'kafa',
      'concussion',
      'head injury',
      'travma',
    ],
  },
];
