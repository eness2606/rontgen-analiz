import type { ClassKey } from '@/lib/classes';

export interface SampleXray {
  key: ClassKey;
  src: string;
  width: number;
  height: number;
  /** Demo confidence shown on the home page (illustrative, not a model output). */
  demoConfidence: number;
  credit: { by: string; licence: string; licenceUrl: string; page: string };
}

// Wikimedia Commons radiographs, converted to greyscale for this site.
export const SAMPLE_XRAYS: SampleXray[] = [
  {
    key: 'pneumonia',
    src: '/xray/pneumonia.jpg',
    width: 960,
    height: 1172,
    demoConfidence: 0.91,
    credit: {
      by: 'Samir',
      licence: 'CC BY-SA 3.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
      page: 'https://commons.wikimedia.org/wiki/File:PCP_CAP_CXR.jpg',
    },
  },
  {
    key: 'tuberculosis',
    src: '/xray/tuberculosis.jpg',
    width: 960,
    height: 992,
    demoConfidence: 0.87,
    credit: {
      by: 'ErikH',
      licence: 'CC BY-SA 3.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
      page: 'https://commons.wikimedia.org/wiki/File:TBC-links-PA.jpg',
    },
  },
  {
    key: 'covid19',
    src: '/xray/covid19.jpg',
    width: 945,
    height: 801,
    demoConfidence: 0.84,
    credit: {
      by: 'Hellerhoff',
      licence: 'CC BY-SA 3.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
      page: 'https://commons.wikimedia.org/wiki/File:COVID-19_Pneumonie_-_82m_Roe_Thorax_ap_-_001.jpg',
    },
  },
  {
    key: 'normal',
    src: '/xray/normal.jpg',
    width: 960,
    height: 1098,
    demoConfidence: 0.95,
    credit: {
      by: 'Mikael Häggström',
      licence: 'CC0',
      licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      page: 'https://commons.wikimedia.org/wiki/File:Normal_posteroanterior_(PA)_chest_radiograph_(X-ray).jpg',
    },
  },
];

export const XRAY_BY_CLASS = Object.fromEntries(SAMPLE_XRAYS.map((s) => [s.key, s])) as Record<ClassKey, SampleXray>;
