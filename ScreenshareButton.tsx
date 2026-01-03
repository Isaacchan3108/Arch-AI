
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */
import {useAtom} from 'jotai';
import {ShareStream} from './atoms';
import {useResetState} from './hooks';

export function ScreenshareButton() {
  const [, setStream] = useAtom(ShareStream);
  const resetState = useResetState();

  return (
    <button
      className="button flex gap-2 justify-center items-center h-10 min-h-0 py-0 px-4 text-xs font-bold uppercase tracking-wider whitespace-nowrap"
      onClick={() => {
        resetState();
        // Use a safer way to access getDisplayMedia to avoid "never" type errors 
        // caused by potential missing browser API definitions or incorrect narrowing in the environment.
        const mediaDevices = navigator.mediaDevices as any;
        if (mediaDevices && typeof mediaDevices.getDisplayMedia === 'function') {
          // Fix: Explicitly cast the getDisplayMedia call to any to bypass potential 'never' type narrowing
          (mediaDevices.getDisplayMedia as any)({video: true}).then((stream: any) => {
            // Fix: Cast setStream to any to bypass the "never" type inference issue where it becomes non-callable
            (setStream as any)(stream);
          }).catch((err: any) => {
            console.error("Failed to start screenshare:", err);
          });
        } else {
          console.warn("getDisplayMedia is not available in this browser context.");
        }
      }}>
      <div>🖥️ Share</div>
    </button>
  );
}
