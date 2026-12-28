// Gallery cases. Images live in public/img/gallery/<id>-<n>.<format> (1-based).
// kind 'pair'  = before / after slider (2 photos)
// kind 'steps' = a sequence of photos of one case (3+ photos)
export type CaseCat = 'hygiene' | 'caries' | 'restoration';
export type GalleryPoint = [number, number];
// Calibrate in the displayed aspect ratio; points must be unchanged landmarks in the same order.
export interface GalleryLandmarks { ratio: string; before: GalleryPoint[]; after: GalleryPoint[]; reviewed: true }
export interface CaseDef { id: string; cat: CaseCat; kind: 'pair' | 'steps'; n: number; text: string; ratio: string; format?: 'webp' | 'jpeg'; alignmentLandmarks?: GalleryLandmarks; beforeAlignment?: { scale: number; x: number; y: number; rotation: number } }

export const cases: CaseDef[] = [
  { id: 'h-lower-1', cat: 'hygiene', kind: 'pair', n: 2, text: 'hygieneLower', ratio: '3/2', alignmentLandmarks: {"ratio":"3/2","before":[[0.254386,0.368421],[0.381579,0.292763],[0.510965,0.276316],[0.642544,0.3125],[0.758772,0.384868],[0.857456,0.506579]],"after":[[0.256579,0.302632],[0.394737,0.223684],[0.52193,0.197368],[0.644737,0.233553],[0.774123,0.305921],[0.868421,0.444079]],"reviewed":true} },
  { id: 'h-front-1', cat: 'hygiene', kind: 'pair', n: 2, text: 'hygieneFront', ratio: '3/2', alignmentLandmarks: {"ratio":"3/2","before":[[0.205797,0.504445],[0.686529,0.572548],[0.58105,0.608555]],"after":[[0.175439,0.523332],[0.650346,0.611612],[0.545608,0.639824]],"reviewed":true} },
  { id: 'caries-dam', cat: 'caries', kind: 'steps', n: 3, text: 'cariesDam', ratio: '3/2' },
  { id: 'h-lower-2', cat: 'hygiene', kind: 'pair', n: 2, text: 'hygieneLower', ratio: '3/2' },
  { id: 'old-1', cat: 'caries', kind: 'pair', n: 2, text: 'oldCaries', ratio: '1/1' },
  { id: 'h-front-2', cat: 'hygiene', kind: 'pair', n: 2, text: 'hygieneFront', ratio: '3/2', alignmentLandmarks: {"ratio":"3/2","before":[[0.228145,0.453306],[0.732535,0.42236],[0.290042,0.553644],[0.3173,0.432534]],"after":[[0.248223,0.468865],[0.733721,0.452567],[0.307471,0.569099],[0.332791,0.456572]],"reviewed":true} },
  { id: 'old-3', cat: 'hygiene', kind: 'pair', n: 2, text: 'calculus', ratio: '1/1' },
  { id: 'restore-steps', cat: 'restoration', kind: 'steps', n: 4, text: 'restoreSteps', ratio: '3/4' },
  { id: 'h-lower-3', cat: 'hygiene', kind: 'pair', n: 2, text: 'hygieneLower', ratio: '3/2' },
  { id: 'old-4', cat: 'hygiene', kind: 'pair', n: 2, text: 'hygieneJaw', ratio: '3/2' },
  { id: 'h-front-3', cat: 'hygiene', kind: 'pair', n: 2, text: 'hygieneFront', ratio: '3/2', alignmentLandmarks: {"ratio":"3/2","before":[[0.163128,0.334639],[0.617577,0.375496],[0.285088,0.499725],[0.519586,0.486641],[0.496693,0.364796]],"after":[[0.099785,0.34591],[0.641005,0.358389],[0.254528,0.53526],[0.529729,0.4971],[0.499233,0.358696]],"reviewed":true} },
  { id: 'h-lower-4', cat: 'hygiene', kind: 'pair', n: 2, text: 'hygieneLower', ratio: '3/2', alignmentLandmarks: {"ratio":"3/2","before":[[0.217105,0.302632],[0.375,0.217105],[0.517544,0.207237],[0.666667,0.266447],[0.804825,0.427632]],"after":[[0.225877,0.348684],[0.381579,0.256579],[0.528509,0.236842],[0.675439,0.315789],[0.804825,0.473684]],"reviewed":true} },
  { id: 'old-5', cat: 'hygiene', kind: 'pair', n: 2, text: 'plaque', ratio: '4/3' },
  { id: 'h-front-4', cat: 'hygiene', kind: 'pair', n: 2, text: 'hygieneFront', ratio: '3/2', alignmentLandmarks: {"ratio":"3/2","before":[[0.356409,0.422856],[0.409366,0.610037],[0.26346,0.69472],[0.573333,0.545]],"after":[[0.392568,0.440455],[0.440384,0.587479],[0.322734,0.663759],[0.573333,0.5375]],"reviewed":true} },
  // Align the molar landmarks in the display; keep both source photos unchanged.
  { id: 'ortho-braces', cat: 'hygiene', kind: 'pair', n: 2, text: 'hygieneAfterBraces', ratio: '16/9', format: 'jpeg', beforeAlignment: { scale: 1.16, x: 0, y: 6, rotation: 1 } },
  { id: 'hygiene-protocol', cat: 'hygiene', kind: 'steps', n: 3, text: 'hygieneProtocol', ratio: '3/2', format: 'jpeg' },
];
