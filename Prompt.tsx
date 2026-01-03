
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */
import {GoogleGenAI} from '@google/genai';
import {useAtom} from 'jotai';
import getStroke from 'perfect-freehand';
import {useEffect, useState} from 'react';
import {
  BoundingBoxMasksAtom,
  BoundingBoxes2DAtom,
  DetectTypeAtom,
  HoverEnteredAtom,
  ImageSrcAtom,
  IsLoadingAtom,
  LinesAtom,
  PromptsAtom,
  ShareStream,
  TemperatureAtom,
  VideoRefAtom,
  DatasetAtom,
  RecognitionCacheAtom,
  SelectedModelAtom,
} from './atoms';
import {lineOptions} from './consts';
import {DetectTypes} from './Types';
import {getSvgPathFromStroke, loadImage} from './utils';

export function Prompt() {
  const [temperature] = useAtom(TemperatureAtom);
  const [, setBoundingBoxes2D] = useAtom(BoundingBoxes2DAtom);
  const [, setBoundingBoxMasks] = useAtom(BoundingBoxMasksAtom);
  const [stream] = useAtom(ShareStream);
  const [detectType] = useAtom(DetectTypeAtom);
  const [, setHoverEntered] = useAtom(HoverEnteredAtom);
  const [lines] = useAtom(LinesAtom);
  const [videoRef] = useAtom(VideoRefAtom);
  const [imageSrc] = useAtom(ImageSrcAtom);
  const [selectedModel, setSelectedModel] = useAtom(SelectedModelAtom);
  const [showRawPrompt, setShowRawPrompt] = useState(false);

  const [targetPrompt, setTargetPrompt] = useState('architectural elements');
  const [labelPrompt, setLabelPrompt] = useState('');
  const [segmentationLanguage, setSegmentationLanguage] = useState('English');
  
  const [prompts, setPrompts] = useAtom(PromptsAtom);
  const [isLoading, setIsLoading] = useAtom(IsLoadingAtom);
  const [, setDataset] = useAtom(DatasetAtom);
  const [, setRecognitionCache] = useAtom(RecognitionCacheAtom);

  const [lastGenerated, setLastGenerated] = useState<{
    image: string;
    prompt: string;
    response: string;
  } | null>(null);

  // 當切換任務類型或模型時，清除「存入數據集」的暫存狀態，確保 UI 專注於新任務
  useEffect(() => {
    setLastGenerated(null);
  }, [detectType, selectedModel]);

  const is2d = detectType === '2D bounding boxes';

  const get2dPrompt = () =>
    `Analyze the drawing and identify ${targetPrompt}. For each identified element, provide its 2D bounding box and a clear label. If ${labelPrompt} is specified, use it for metadata. Output as a JSON array of objects with keys "box_2d" [ymin, xmin, ymax, xmax] and "label". Max 30 items.`;

  const getSegmentationPrompt = () => {
    const promptParts = prompts['Segmentation masks'];
    const prefix = promptParts[0];
    const items = promptParts[1];
    let suffix = promptParts[2];
    
    let languageInstruction = '';
    if (segmentationLanguage && segmentationLanguage.trim().toLowerCase() !== 'english') {
      languageInstruction = ` IMPORTANT: All labels MUST be in ${segmentationLanguage}.`;
    }

    return `${prefix} ${items}${suffix}${languageInstruction} Output a JSON list where each entry has "box_2d", "mask", and "label".`;
  };

  async function handleSend() {
    if (isLoading) return;
    setIsLoading(true);
    setLastGenerated(null); // 執行新分析前，先重置存檔按鈕
    try {
      const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
      let activeDataURL;
      const maxSize = 1024; 
      const copyCanvas = document.createElement('canvas');
      const ctx = copyCanvas.getContext('2d')!;

      if (stream) {
        const video = videoRef.current!;
        const scale = Math.min(maxSize / video.videoWidth, maxSize / video.videoHeight);
        copyCanvas.width = video.videoWidth * scale;
        copyCanvas.height = video.videoHeight * scale;
        ctx.drawImage(video, 0, 0, copyCanvas.width, copyCanvas.height);
      } else if (imageSrc) {
        const image = await loadImage(imageSrc);
        const scale = Math.min(maxSize / image.width, maxSize / image.height);
        copyCanvas.width = image.width * scale;
        copyCanvas.height = image.height * scale;
        ctx.drawImage(image, 0, 0, copyCanvas.width, copyCanvas.height);
      }
      
      if (lines.length > 0) {
        for (const line of lines) {
          const p = new Path2D(getSvgPathFromStroke(getStroke(line[0].map(([x, y]) => [x * copyCanvas.width, y * copyCanvas.height, 0.5]), lineOptions)));
          ctx.fillStyle = line[1];
          ctx.fill(p);
        }
      }
      
      activeDataURL = copyCanvas.toDataURL('image/png');

      setHoverEntered(false);
      // 根據選擇的模型來執行
      const modelName = selectedModel === 'pro' ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview';
      
      const config: any = { 
        temperature,
        responseMimeType: 'application/json' 
      };

      const textPromptToSend = is2d ? get2dPrompt() : getSegmentationPrompt();

      const responseObj = await ai.models.generateContent({
        model: modelName,
        contents: {
          parts: [
            {
              inlineData: {
                data: activeDataURL.replace('data:image/png;base64,', ''),
                mimeType: 'image/png',
              },
            },
            {text: textPromptToSend},
          ],
        },
        config,
      });

      const responseText = responseObj.text;
      if (!responseText) {
        throw new Error('API returned empty response');
      }

      const rawResponse = responseText;
      let cleanedJson = responseText.trim();
      if (cleanedJson.includes('```')) {
        const match = cleanedJson.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (match && match[1]) {
          cleanedJson = match[1].trim();
        }
      }
      
      const parsedResponse = JSON.parse(cleanedJson);
      
      setLastGenerated({
        image: activeDataURL.replace('data:image/png;base64,', ''),
        prompt: textPromptToSend,
        response: rawResponse
      });

      let finalBoxes2D: any[] = [];
      let finalMasks: any[] = [];

      if (detectType === '2D bounding boxes') {
        finalBoxes2D = parsedResponse.map((box: any) => {
          const [ymin, xmin, ymax, xmax] = box.box_2d;
          return { x: xmin / 1000, y: ymin / 1000, width: (xmax - xmin) / 1000, height: (ymax - ymin) / 1000, label: box.label };
        });
        setBoundingBoxes2D(finalBoxes2D);
        setBoundingBoxMasks([]);
      } else if (detectType === 'Segmentation masks') {
        finalMasks = parsedResponse.map((box: any) => {
          const [ymin, xmin, ymax, xmax] = box.box_2d;
          return { x: xmin / 1000, y: ymin / 1000, width: (xmax - xmin) / 1000, height: (ymax - ymin) / 1000, label: box.label, imageData: box.mask };
        });
        const sortedMasks = finalMasks.sort((a: any, b: any) => b.width * b.height - a.width * a.height);
        setBoundingBoxMasks(sortedMasks);
        setBoundingBoxes2D([]);
        finalMasks = sortedMasks;
      }

      if (imageSrc) {
        setRecognitionCache(prev => ({
          ...prev,
          [imageSrc]: {
            boundingBoxes2D: finalBoxes2D,
            boundingBoxMasks: finalMasks,
            detectType: detectType
          }
        }));
      }

    } catch (err) {
      console.error("Generation failed", err);
      alert(`Recognition Failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  }

  const handleSaveToDataset = () => {
    if (lastGenerated) {
      setDataset(prev => [...prev, { ...lastGenerated, id: Math.random().toString(36).substr(2, 9) }]);
      setLastGenerated(null);
    }
  };

  return (
    <div className={`flex grow flex-col gap-4 min-w-0 glass-panel p-5 rounded-2xl ${isLoading ? 'loading-border' : ''}`}>
      <div className="flex justify-between items-center h-5 shrink-0">
        <div className="flex items-center gap-4">
           <div className="text-[10px] uppercase font-black tracking-[0.2em] text-[var(--accent-color)]">Analysis Engine</div>
           {/* 新增：模型選擇器 */}
           <div className="flex bg-black/5 p-0.5 rounded-full border border-[var(--border-color)]">
              <button 
                onClick={() => setSelectedModel('flash')}
                className={`px-3 py-1 rounded-full text-[8px] font-black uppercase transition-all ${selectedModel === 'flash' ? 'bg-[var(--accent-color)] text-white shadow-sm' : 'text-[var(--text-color-secondary)] opacity-50 hover:opacity-100'}`}
              >
                Flash
              </button>
              <button 
                onClick={() => setSelectedModel('pro')}
                className={`px-3 py-1 rounded-full text-[8px] font-black uppercase transition-all ${selectedModel === 'pro' ? 'bg-[var(--accent-color)] text-white shadow-sm' : 'text-[var(--text-color-secondary)] opacity-50 hover:opacity-100'}`}
              >
                Pro
              </button>
           </div>
        </div>
        <button 
          onClick={() => setShowRawPrompt(!showRawPrompt)}
          className="text-[9px] uppercase font-bold tracking-widest text-[var(--text-color-secondary)] hover:text-[var(--accent-color)] transition-colors border-none bg-transparent p-0"
        >
          {showRawPrompt ? 'Close Debug' : 'View Prompt'}
        </button>
      </div>
      
      <div className="grow flex flex-col min-h-0 relative">
        {showRawPrompt ? (
          <div className="text-[10px] text-[var(--text-color-secondary)] bg-black/5 p-4 rounded-xl border border-[var(--border-color)] font-mono overflow-auto h-full">
            {is2d ? get2dPrompt() : getSegmentationPrompt()}
          </div>
        ) : (
          <div className="flex flex-col gap-4 h-full">
            <div className="flex flex-col gap-2 grow">
              <label className="text-[9px] font-black uppercase tracking-widest opacity-50">Target Elements</label>
              <textarea
                className="w-full bg-[var(--input-color)] rounded-xl resize-none p-4 text-sm flex-grow font-sans border border-[var(--border-color)] shadow-sm focus:border-[var(--accent-color)] focus:ring-1 focus:ring-[var(--accent-color)]/20 transition-all outline-none"
                placeholder={is2d ? "e.g., Walls, Windows, Structural Columns..." : "e.g., Floor zones, Wall finishes..."}
                value={is2d ? targetPrompt : prompts[detectType][1]}
                onChange={(e) => {
                  if (is2d) setTargetPrompt(e.target.value);
                  else {
                    const newPromptsState = {...prompts};
                    newPromptsState[detectType][1] = e.target.value;
                    setPrompts(newPromptsState);
                  }
                  setLastGenerated(null); // 修改參數時，隱藏之前的存檔按鈕
                }}
                disabled={isLoading}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-black uppercase tracking-widest opacity-50">Label Language</label>
                <input
                  className="bg-[var(--input-color)] rounded-xl p-3 text-xs border border-[var(--border-color)] shadow-sm focus:border-[var(--accent-color)] outline-none"
                  placeholder="e.g. Traditional Chinese"
                  value={segmentationLanguage}
                  onChange={(e) => setSegmentationLanguage(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-black uppercase tracking-widest opacity-50">Metadata Format</label>
                <input
                  className="bg-[var(--input-color)] rounded-xl p-3 text-xs border border-[var(--border-color)] shadow-sm focus:border-[var(--accent-color)] outline-none"
                  placeholder="e.g. Element ID"
                  value={labelPrompt}
                  onChange={(e) => setLabelPrompt(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 shrink-0">
        <button
          className={`w-full bg-[var(--accent-color)] h-12 flex items-center justify-center !text-white !border-none font-black uppercase tracking-[0.2em] text-[11px] rounded-xl shadow-[0_8px_20px_-5px_rgba(79,70,229,0.5)] active:scale-95 transition-all ${isLoading ? 'opacity-50 cursor-wait' : 'hover:bg-[var(--accent-hover)] hover:shadow-[0_12px_25px_-5px_rgba(79,70,229,0.6)]'}`}
          onClick={handleSend}
          disabled={isLoading}>
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              <span>Analyzing with {selectedModel.toUpperCase()}...</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span>⚡</span>
              <span>Run Analysis</span>
            </div>
          )}
        </button>
        
        {lastGenerated && !isLoading && (
          <button 
            onClick={handleSaveToDataset}
            className="w-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 h-10 flex items-center justify-center gap-2 hover:bg-emerald-500 hover:text-white transition-all rounded-xl text-[9px] font-black uppercase tracking-widest animate-in"
          >
            <span>📥</span>
            Optional: Append to Dataset
          </button>
        )}
      </div>
    </div>
  );
}
