
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */
import {atom} from 'jotai';
import {
  colors,
  defaultPromptParts,
  defaultPrompts,
  initialArchitectureSamples,
} from './consts';
import {
  BoundingBox2DType,
  BoundingBoxMaskType,
  DetectTypes,
} from './Types';

export const ImageSrcAtom = atom<string | null>(initialArchitectureSamples[0]);

export const UserUploadedImagesAtom = atom<string[]>([]);

export const ImageSentAtom = atom(false);

export const BoundingBoxes2DAtom = atom<BoundingBox2DType[]>([]);

export const PromptsAtom = atom<Record<DetectTypes, string[]>>({
  '2D bounding boxes': defaultPromptParts['2D bounding boxes'],
  'Segmentation masks': defaultPromptParts['Segmentation masks'],
});

export const CustomPromptsAtom = atom<Record<DetectTypes, string>>({
  '2D bounding boxes': defaultPrompts['2D bounding boxes'],
  'Segmentation masks': defaultPrompts['Segmentation masks'],
});

export const RevealOnHoverModeAtom = atom<boolean>(true);

export const BoundingBoxMasksAtom = atom<BoundingBoxMaskType[]>([]);

export const TemperatureAtom = atom<number>(0.5);

export const ShareStream = atom<MediaStream | null>(null);

export const DrawModeAtom = atom<boolean>(false);

export const DetectTypeAtom = atom<DetectTypes>('2D bounding boxes');

// 模型選擇：'flash' (gemini-3-flash-preview) 或 'pro' (gemini-3-pro-preview)
export const SelectedModelAtom = atom<'flash' | 'pro'>('flash');

export const LinesAtom = atom<[[number, number][], string][]>([]);

export const ActiveColorAtom = atom(colors[6]);

export const HoverEnteredAtom = atom(false);

export const HoveredBoxAtom = atom<number | null>(null);

export const VideoRefAtom = atom<{current: HTMLVideoElement | null}>({
  current: null,
});

export const InitFinishedAtom = atom(true);

export const BumpSessionAtom = atom(0);

export const IsUploadedImageAtom = atom(false);

export const IsLoadingAtom = atom(false);

export type DatasetEntry = {
  id: string;
  image: string; // base64
  prompt: string;
  response: string;
};
export const DatasetAtom = atom<DatasetEntry[]>([]);
export const ShowDatasetModalAtom = atom(false);
export const ShowProjectDocModalAtom = atom(false);

// 報價系統相關 Atoms
export type PriceEntry = {
  label: string;
  unitPrice: number;
  unit: string;
};

export const PriceListAtom = atom<PriceEntry[]>([
  { label: 'Window', unitPrice: 5000, unit: 'pcs' },
  { label: 'Door', unitPrice: 12000, unit: 'pcs' },
  { label: 'Column', unitPrice: 8000, unit: 'pcs' },
  { label: 'Wall', unitPrice: 2000, unit: 'sqm' },
  { label: 'Chair', unitPrice: 1500, unit: 'pcs' },
  { label: 'Table', unitPrice: 4500, unit: 'pcs' },
]);

export const ShowEstimationAtom = atom<boolean>(true);

// 影像識別快取
export type CachedRecognition = {
  boundingBoxes2D: BoundingBox2DType[];
  boundingBoxMasks: BoundingBoxMaskType[];
  detectType: DetectTypes;
};

export const RecognitionCacheAtom = atom<Record<string, CachedRecognition>>({});
