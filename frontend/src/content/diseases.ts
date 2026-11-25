import type { ClassKey } from '@/lib/classes';

export interface DiseaseInfo {
  /** One-line hook used on cards */
  short: string;
  summary: string;
  xrayFindings: string[];
  symptoms: string[];
  whatToDo: string;
}

// General health information for an educational project.
// Should be reviewed by the team before submission.
export const DISEASES: Record<ClassKey, DiseaseInfo> = {
  normal: {
    short: 'Akciğer alanları temiz, belirgin bir bulgu yok.',
    summary:
      'Normal bir göğüs röntgeninde akciğer alanları her iki tarafta benzer koyulukta ve temiz görünür. Kalp gölgesi, diyafram ve kaburgalar beklenen konum ve şekildedir. Model bu görüntüde hastalıkla ilişkili bir örüntü bulmamıştır.',
    xrayFindings: [
      'Her iki akciğer alanı eşit ve koyu (hava dolu) görünür',
      'Diyafram kubbeleri ve kostofrenik açılar keskin ve açıktır',
      'Kalp gölgesi normal boyuttadır',
      'Belirgin bir opasite, nodül veya sıvı görülmez',
    ],
    symptoms: [
      'Genellikle solunum yoluyla ilgili belirgin şikâyet yoktur',
      'Normal bir görüntü, erken dönem hastalığı her zaman dışlamaz',
    ],
    whatToDo:
      'Şikâyetiniz yoksa ek bir işlem gerekmez. Öksürük, ateş veya nefes darlığı gibi belirtileriniz sürüyorsa röntgen normal olsa bile bir hekime başvurun.',
  },
  pneumonia: {
    short: 'Akciğer dokusunun iltihabı; çoğunlukla bakteri veya virüs kaynaklı.',
    summary:
      'Zatürre (pnömoni), akciğerdeki hava keseciklerinin (alveoller) iltihaplanıp sıvı veya irinle dolmasıdır. En sık bakteriler ve virüsler neden olur. Her yaşta görülebilir; küçük çocuklarda, yaşlılarda ve bağışıklığı zayıf kişilerde daha ağır seyredebilir.',
    xrayFindings: [
      'Bir lob veya segmentte yoğunlaşma (konsolidasyon) — beyazımsı alan',
      'Hava bronkogramı: beyaz alanın içinde koyu hava yolları',
      'Bazen plevral efüzyon (akciğer zarları arasında sıvı)',
    ],
    symptoms: ['Ateş ve titreme', 'Balgamlı öksürük', 'Nefes darlığı, hızlı solunum', 'Nefes alırken göğüs ağrısı'],
    whatToDo:
      'Zatürre tedavi edilebilir bir hastalıktır ancak tanı ve tedaviye hekim karar verir. Yüksek ateş, nefes darlığı veya göğüs ağrısı varsa vakit kaybetmeden bir sağlık kuruluşuna başvurun.',
  },
  tuberculosis: {
    short: 'Mycobacterium tuberculosis bakterisinin neden olduğu bulaşıcı enfeksiyon.',
    summary:
      'Tüberküloz (verem), Mycobacterium tuberculosis bakterisinin yol açtığı ve çoğunlukla akciğerleri tutan bulaşıcı bir hastalıktır. Hasta kişinin öksürmesi veya hapşırmasıyla havaya yayılan damlacıklarla bulaşır. Uzun süreli ilaç tedavisiyle iyileştirilebilir.',
    xrayFindings: [
      'Özellikle üst loblarda yamalı veya nodüler opasiteler',
      'Kavitasyon: akciğer dokusunda içi hava dolu boşluklar',
      'Hilus (akciğer kökü) lenf bezlerinde büyüme',
      'İyileşmiş hastalıkta fibrozis ve kalsifikasyon izleri',
    ],
    symptoms: [
      '2–3 haftadan uzun süren öksürük',
      'Gece terlemesi',
      'Açıklanamayan kilo kaybı ve iştahsızlık',
      'Halsizlik, hafif ateş; bazen kanlı balgam',
    ],
    whatToDo:
      'Uzun süren öksürük ve gece terlemesi gibi belirtilerde bir göğüs hastalıkları uzmanına başvurun. Tanı balgam testi gibi laboratuvar yöntemleriyle konur; tedavi ve temaslı taraması hekim kontrolünde yapılır.',
  },
  covid19: {
    short: 'SARS-CoV-2 virüsünün neden olduğu solunum yolu hastalığı.',
    summary:
      'COVID-19, SARS-CoV-2 virüsünün neden olduğu bir solunum yolu hastalığıdır. Çoğu kişide hafif geçse de bazı hastalarda akciğerleri tutan viral pnömoniye dönüşebilir. Röntgen bulguları diğer viral pnömonilerle benzerlik gösterebilir; kesin tanı laboratuvar testiyle (PCR vb.) konur.',
    xrayFindings: [
      'Her iki akciğerde, çoğunlukla alt ve dış (periferik) bölgelerde opasiteler',
      'Buzlu cam görünümü: silik, yarı saydam beyazlaşma',
      'İlerlemiş durumda yaygın konsolidasyon',
    ],
    symptoms: ['Ateş', 'Kuru öksürük', 'Yorgunluk, kas ağrısı', 'Tat ve koku kaybı', 'Ağır durumda nefes darlığı'],
    whatToDo:
      'Belirtileriniz varsa test yaptırın ve güncel sağlık önerilerini izleyin. Nefes darlığı, göğüste baskı veya dudaklarda morarma gibi durumlarda acil sağlık hizmetine başvurun.',
  },
};
