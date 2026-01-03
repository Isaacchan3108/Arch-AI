
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */
import {useAtom} from 'jotai';
import {useEffect} from 'react';
import {Content} from './Content';
import {DetectTypeSelector} from './DetectTypeSelector';
import {ExampleImages} from './ExampleImages';
import {ExtraModeControls} from './ExtraModeControls';
import {Prompt} from './Prompt';
import {SideControls} from './SideControls';
import {TopBar} from './TopBar';
import {DetectTypes} from './Types';
import {DatasetModal} from './DatasetModal';
import {ProjectDocModal} from './ProjectDocModal';
import {EstimationPanel} from './EstimationPanel';
import {
  DetectTypeAtom,
  InitFinishedAtom,
} from './atoms';
import {hash} from './utils';

function App() {
  const [initFinished] = useAtom(InitFinishedAtom);
  const [, setDetectType] = useAtom(DetectTypeAtom);

  useEffect(() => {
    if (!window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.classList.remove('dark');
    }
    const params = hash();
    const taskParam = params.task;

    if (taskParam) {
      let newDetectType: DetectTypes | null = null;
      switch (taskParam) {
        case '2d-bounding-boxes':
          newDetectType = '2D bounding boxes';
          break;
        case 'segmentation-masks':
          newDetectType = 'Segmentation masks';
          break;
        default:
          console.warn(`Unknown task parameter: ${taskParam}`);
      }
      if (newDetectType) setDetectType(newDetectType);
    }
  }, [setDetectType]);

  return (
    <div className="flex flex-col h-[100dvh] overflow-hidden bg-[var(--bg-color)]">
      <TopBar />
      
      {/* 圖片展示區 */}
      <div className="flex-[1.1] min-h-0 relative bg-black/10 dark:bg-black/30 border-b">
        {initFinished ? <Content /> : null}
        <div className="absolute bottom-0 left-0 right-0 z-20">
          <ExtraModeControls />
        </div>
      </div>

      {/* 下方控制區 */}
      <div className="flex-1 min-h-0 w-full overflow-hidden flex flex-row py-4 px-6 gap-6 bg-[var(--bg-color)] shadow-up z-30">
        {/* 左側邊欄：範例圖片與核心控制 */}
        <div className="flex flex-col gap-4 items-center border-r pr-6 shrink-0 overflow-y-auto custom-scrollbar w-[220px]">
          <ExampleImages />
          <SideControls />
        </div>
        
        {/* 右側主要內容區 */}
        <div className="flex grow min-w-0 gap-6">
          <div className="flex flex-col gap-8 w-1/4 shrink-0 overflow-y-auto custom-scrollbar">
             <DetectTypeSelector />
          </div>
          <div className="flex grow min-w-0">
             <Prompt />
          </div>
          <div className="w-1/3 shrink-0 flex flex-col gap-4">
             <EstimationPanel />
          </div>
        </div>
      </div>

      {/* 全域彈窗 */}
      <DatasetModal />
      <ProjectDocModal />
    </div>
  );
}

export default App;
