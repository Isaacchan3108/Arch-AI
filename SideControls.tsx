
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */
import {useAtom} from 'jotai';
import {
  BumpSessionAtom,
  DatasetAtom,
  DrawModeAtom,
  ImageSentAtom,
  ImageSrcAtom,
  IsUploadedImageAtom,
  ShowDatasetModalAtom,
  UserUploadedImagesAtom,
} from './atoms';
import {useResetState} from './hooks';
import {ScreenshareButton} from './ScreenshareButton';

export function SideControls() {
  const [, setImageSrc] = useAtom(ImageSrcAtom);
  const [drawMode, setDrawMode] = useAtom(DrawModeAtom);
  const [, setIsUploadedImage] = useAtom(IsUploadedImageAtom);
  const [, setBumpSession] = useAtom(BumpSessionAtom);
  const [, setImageSent] = useAtom(ImageSentAtom);
  const [dataset] = useAtom(DatasetAtom);
  const [, setShowDatasetModal] = useAtom(ShowDatasetModalAtom);
  const [, setUserImages] = useAtom(UserUploadedImagesAtom);
  const resetState = useResetState();

  return (
    <div className="flex flex-col gap-3 w-full pb-4">
      {/* 主要功能組 */}
      <div className="grid grid-cols-1 gap-2">
        <label className="flex items-center button bg-[var(--accent-color)] !text-white !border-none cursor-pointer text-center justify-center h-12 min-h-0 py-0 px-4 text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-[var(--accent-hover)] transition-all rounded-xl">
          <input
            className="hidden"
            type="file"
            accept=".jpg, .jpeg, .png, .webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                  const result = e.target?.result as string;
                  resetState();
                  setImageSrc(result);
                  setIsUploadedImage(true);
                  setImageSent(false);
                  setBumpSession((prev) => prev + 1);
                  setUserImages(prev => {
                    if (prev.includes(result)) return prev;
                    return [...prev, result];
                  });
                };
                reader.readAsDataURL(file);
              }
            }}
          />
          <div className="flex items-center gap-2">
            <span>📤</span>
            <span>Upload Project</span>
          </div>
        </label>
      </div>
      
      {/* 數據與互動工具組 */}
      <div className="grid grid-cols-2 gap-2">
        <button 
          onClick={() => setShowDatasetModal(true)}
          className="flex items-center justify-center gap-2 h-11 min-h-0 py-0 px-2 text-[9px] font-black uppercase tracking-widest bg-[var(--input-color)] border border-[var(--border-color)] relative rounded-xl hover:border-[var(--accent-color)] transition-all"
        >
          <span>📁</span>
          <span>Dataset</span>
          {dataset.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-black shadow-md border-2 border-[var(--bg-color)]">
              {dataset.length}
            </span>
          )}
        </button>

        <button
          className={`button flex gap-2 justify-center items-center h-11 min-h-0 py-0 px-4 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all ${drawMode ? 'bg-[var(--accent-color)] !text-white !border-none shadow-inner' : 'bg-[var(--input-color)]'}`}
          onClick={() => setDrawMode(!drawMode)}
        >
          <div className="flex items-center gap-2">
             <span>{drawMode ? '✏️' : '🎨'}</span>
             <span>Markup</span>
          </div>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2 pt-2 border-t border-[var(--border-color)]">
        <ScreenshareButton />
      </div>
    </div>
  );
}
