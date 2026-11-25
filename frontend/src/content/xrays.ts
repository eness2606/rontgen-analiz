import type { ClassKey } from '@/lib/classes';

/** A hotspot of the illustrative heatmap, in fractions of the image (x, y) and of its width (r). */
export interface Hotspot {
  x: number;
  y: number;
  r: number;
}

export interface SampleXray {
  key: ClassKey;
  src: string;
  width: number;
  height: number;
  /** Illustrative "where the model looks" spots, for the home page demos only. */
  hotspots: Hotspot[];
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
    hotspots: [
      { x: 0.34, y: 0.5, r: 0.17 },
      { x: 0.66, y: 0.46, r: 0.15 },
    ],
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
    hotspots: [{ x: 0.67, y: 0.33, r: 0.14 }],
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
    hotspots: [
      { x: 0.27, y: 0.62, r: 0.16 },
      { x: 0.74, y: 0.58, r: 0.15 },
    ],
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
    hotspots: [{ x: 0.5, y: 0.42, r: 0.08 }],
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
