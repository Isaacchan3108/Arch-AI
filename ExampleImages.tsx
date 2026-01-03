
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */
import {useAtom} from 'jotai';
import {
  BoundingBoxes2DAtom,
  BoundingBoxMasksAtom,
  DetectTypeAtom,
  ImageSrcAtom,
  IsUploadedImageAtom,
  RecognitionCacheAtom,
  UserUploadedImagesAtom
} from './atoms';
import {initialArchitectureSamples} from './consts';
import {useResetState} from './hooks';

export function ExampleImages() {
  const [imageSrc, setImageSrc] = useAtom(ImageSrcAtom);
  const [, setIsUploadedImage] = useAtom(IsUploadedImageAtom);
  const [userImages, setUserImages] = useAtom(UserUploadedImagesAtom);
  const [recognitionCache, setRecognitionCache] = useAtom(RecognitionCacheAtom);
  const [, setBoundingBoxes2D] = useAtom(BoundingBoxes2DAtom);
  const [, setBoundingBoxMasks] = useAtom(BoundingBoxMasksAtom);
  const [, setDetectType] = useAtom(DetectTypeAtom);
  const resetState = useResetState();
  
  const allImages = [...initialArchitectureSamples, ...userImages];

  const handleDelete = (e: React.MouseEvent, img: string) => {
    e.stopPropagation();
    const newImages = userImages.filter(i => i !== img);
    setUserImages(newImages);
    
    // Remove from cache as well
    const newCache = { ...recognitionCache };
    delete newCache[img];
    setRecognitionCache(newCache);

    if (imageSrc === img) {
      setImageSrc(initialArchitectureSamples[0]);
      setIsUploadedImage(false);
      resetState();
    }
  };

  const handleSelectImage = (image: string, isUserImage: boolean) => {
    setIsUploadedImage(isUserImage);
    setImageSrc(image);
    resetState();

    // Restore from cache if available
    const cached = recognitionCache[image];
    if (cached) {
      setBoundingBoxes2D(cached.boundingBoxes2D);
      setBoundingBoxMasks(cached.boundingBoxMasks);
      setDetectType(cached.detectType);
    }
  };

  return (
    <div className="flex flex-wrap items-start gap-2 shrink-0 w-[190px] max-h-[140px] overflow-y-auto pr-1 custom-scrollbar">
      {allImages.map((image, idx) => {
        const isUserImage = userImages.includes(image);
        const isAnalyzed = !!recognitionCache[image];
        
        return (
          <button
            key={idx}
            className={`p-0 w-[54px] h-[54px] relative overflow-hidden rounded-md border transition-colors group ${image === imageSrc ? 'border-[#3B68FF] ring-2 ring-[#3B68FF]/20' : 'border-[var(--border-color)] hover:border-[#3B68FF]'}`}
            onClick={() => handleSelectImage(image, isUserImage)}>
            <img
              src={image}
              crossOrigin="anonymous"
              className="absolute left-0 top-0 w-full h-full object-cover"
            />
            {/* Analyzed indicator */}
            {isAnalyzed && (
              <div className="absolute bottom-0 right-0 bg-[#3B68FF] text-white w-3 h-3 flex items-center justify-center rounded-tl-md shadow-sm z-10">
                <span className="text-[8px]">✓</span>
              </div>
            )}
            
            {isUserImage && (
              <>
                <div className="absolute top-0 left-0 bg-[#3B68FF] text-white text-[8px] px-1 font-bold">UP</div>
                <div 
                  className="absolute top-0 right-0 bg-red-500 text-white w-4 h-4 flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                  onClick={(e) => handleDelete(e, image)}
                >
                  ✕
                </div>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
