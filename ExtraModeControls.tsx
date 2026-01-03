
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */
import {useAtom} from 'jotai';
import {
  BoundingBoxes2DAtom,
  BoundingBoxMasksAtom,
  DrawModeAtom,
  LinesAtom,
  ShareStream,
} from './atoms';
import {Palette} from './Palette';

export function ExtraModeControls() {
  const [, setBoundingBoxes2D] = useAtom(BoundingBoxes2DAtom);
  const [, setBoundingBoxMasks] = useAtom(BoundingBoxMasksAtom);
  const [stream, setStream] = useAtom(ShareStream);
  const [drawMode, setDrawMode] = useAtom(DrawModeAtom);
  const [, setLines] = useAtom(LinesAtom);

  if (!drawMode && !stream) return null;

  return (
    <div className="flex flex-col w-full pointer-events-none">
      {drawMode && (
        <div className="flex gap-3 px-3 py-3 items-center justify-between border-t bg-black/60 backdrop-blur-md pointer-events-auto">
          <div className="w-10"></div>
          <div className="grow flex justify-center">
            <Palette />
          </div>
          <div className="flex gap-2">
            <button className="h-8 px-3 text-xs secondary !border-white/20 !text-white" onClick={() => setLines([])}>
              🗑️ Clear
            </button>
            <button className="h-8 px-4 text-xs bg-[#3B68FF] !text-white !border-none font-bold" onClick={() => setDrawMode(false)}>
              DONE
            </button>
          </div>
        </div>
      )}
      
      {stream && (
        <div className="flex gap-3 px-3 py-2 border-t items-center justify-center bg-black/40 backdrop-blur-sm pointer-events-auto">
          <button
            className="flex gap-2 text-[10px] items-center h-6 px-3 secondary font-bold uppercase tracking-widest !bg-red-500 !text-white !border-none"
            onClick={() => {
              // Safely stop all tracks of the current stream. 
              // Using a separate variable and checking for the method's existence 
              // to bypass TypeScript narrowing issues where 'stream' might be incorrectly inferred as 'never'.
              const currentStream: any = stream;
              if (currentStream && typeof currentStream.getTracks === 'function') {
                const tracks = currentStream.getTracks();
                if (Array.isArray(tracks)) {
                  tracks.forEach((track: any) => {
                    // Fix: Explicitly cast track and the property access to any to prevent 'never' inference
                    if (track && typeof (track as any).stop === 'function') {
                      (track as any).stop();
                    }
                  });
                }
              }
              // Fix: Cast setStream to any to bypass the "never" type inference issue where it becomes non-callable
              (setStream as any)(null);
              setBoundingBoxes2D([]);
              setBoundingBoxMasks([]);
            }}>
            <span>🔴</span>
            <span>Stop screenshare</span>
          </button>
        </div>
      )}
    </div>
  );
}
