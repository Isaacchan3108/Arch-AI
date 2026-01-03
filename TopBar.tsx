
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */
import {useAtom} from 'jotai';
import {
  DetectTypeAtom, 
  HoverEnteredAtom, 
  RevealOnHoverModeAtom, 
  ShowEstimationAtom,
  ShowProjectDocModalAtom
} from './atoms';
import {useResetState} from './hooks';

export function TopBar() {
  const resetState = useResetState();
  const [revealOnHover, setRevealOnHoverMode] = useAtom(RevealOnHoverModeAtom);
  const [detectType] = useAtom(DetectTypeAtom);
  const [, setHoverEntered] = useAtom(HoverEnteredAtom);
  const [showEstimation, setShowEstimation] = useAtom(ShowEstimationAtom);
  const [, setShowProjectDocModal] = useAtom(ShowProjectDocModalAtom);

  return (
    <div className="flex w-full items-center px-8 py-4 border-b justify-between bg-[var(--input-color)] backdrop-blur-md z-50">
      <div className="flex gap-6 items-center">
        <div className="flex flex-col">
          <h1 className="text-base font-black tracking-tighter uppercase text-[var(--accent-color)] leading-none">Arch AI</h1>
          <span className="text-[9px] uppercase tracking-[0.2em] font-bold text-[var(--text-color-secondary)] opacity-80">AI-Powered Analysis</span>
        </div>
        <div className="h-6 w-[1px] bg-[var(--border-color)] mx-2"></div>
        <button
          onClick={() => {
            resetState();
          }}
          className="nav-link text-[10px] font-bold uppercase tracking-widest text-[var(--text-color-secondary)] hover:text-[var(--text-color-primary)] transition-colors border-none bg-transparent"
          style={{ minHeight: '0', background: 'none', border: 'none' }}>
          Clear Session
        </button>
      </div>

      <div className="flex gap-6 items-center">
        {/* NotebookLM Export Button - Now in TopBar */}
        <button 
          onClick={() => setShowProjectDocModal(true)}
          className="flex items-center gap-2 h-8 px-4 text-[10px] font-black uppercase tracking-widest bg-emerald-500/10 border border-emerald-500/30 rounded-full hover:bg-emerald-500 hover:text-white transition-all text-emerald-600 dark:text-emerald-400"
        >
          <span>📄</span>
          <span>Export for NotebookLM</span>
        </button>

        <div className="h-4 w-[1px] bg-[var(--border-color)]"></div>

        <label className="flex items-center gap-3 select-none cursor-pointer group">
          <div className="relative flex items-center">
            <input
              type="checkbox"
              className="peer sr-only"
              checked={showEstimation}
              onChange={(e) => setShowEstimation(e.target.checked)}
            />
            <div className="w-8 h-4 bg-[var(--border-color)] rounded-full peer peer-checked:bg-[var(--accent-color)] transition-colors"></div>
            <div className="absolute left-0.5 w-3 h-3 bg-white rounded-full transition-transform peer-checked:translate-x-4"></div>
          </div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-color-secondary)] group-hover:text-[var(--text-color-primary)] transition-colors">
            Estimation
          </div>
        </label>

        {(detectType === '2D bounding boxes' || detectType === 'Segmentation masks') && (
          <label className="flex items-center gap-3 select-none cursor-pointer group">
            <div className="relative flex items-center">
              <input
                type="checkbox"
                className="peer sr-only"
                checked={revealOnHover}
                onChange={(e) => {
                  if (e.target.checked) setHoverEntered(false);
                  setRevealOnHoverMode(e.target.checked);
                }}
              />
              <div className="w-8 h-4 bg-[var(--border-color)] rounded-full peer peer-checked:bg-[var(--accent-color)] transition-colors"></div>
              <div className="absolute left-0.5 w-3 h-3 bg-white rounded-full transition-transform peer-checked:translate-x-4"></div>
            </div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-color-secondary)] group-hover:text-[var(--text-color-primary)] transition-colors">
              Hover Labels
            </div>
          </label>
        )}
      </div>
    </div>
  );
}
