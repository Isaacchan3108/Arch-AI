
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */
import {useAtom} from 'jotai';
import {DatasetAtom, ShowDatasetModalAtom} from './atoms';

export function DatasetModal() {
  const [show, setShow] = useAtom(ShowDatasetModalAtom);
  const [dataset, setDataset] = useAtom(DatasetAtom);

  if (!show) return null;

  const handleExportJSONL = () => {
    if (dataset.length === 0) return;
    
    const jsonl = dataset.map(entry => JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            { inline_data: { mime_type: "image/png", data: entry.image } },
            { text: entry.prompt }
          ]
        },
        {
          role: "model",
          parts: [
            { text: entry.response }
          ]
        }
      ]
    })).join('\n');

    const blob = new Blob([jsonl], { type: 'application/x-jsonlines' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gemini-spatial-dataset-${new Date().getTime()}.jsonl`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const removeEntry = (id: string) => {
    setDataset(prev => prev.filter(e => e.id !== id));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 lg:p-10">
      <div className="bg-[var(--bg-color)] w-full max-w-5xl h-full max-h-[90vh] rounded-2xl flex flex-col overflow-hidden border border-[var(--border-color)] shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b flex justify-between items-center bg-[var(--input-color)]">
          <div>
            <h2 className="text-xl font-bold">Data Collector for Fine-Tuning</h2>
            <p className="text-sm text-[var(--text-color-secondary)]">
              {dataset.length} samples collected for Gemini 1.5/2.0/3.0 Fine-Tuning
            </p>
          </div>
          <button 
            onClick={() => setShow(false)}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/5 transition-colors text-xl"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-grow overflow-auto p-6 bg-[var(--bg-color)]">
          {dataset.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-[var(--text-color-secondary)] gap-4">
              <span className="text-6xl">📥</span>
              <p>Your dataset is empty. Perform a detection and click "Save to Dataset" to collect samples.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {dataset.map((entry) => (
                <div key={entry.id} className="border rounded-xl overflow-hidden bg-[var(--input-color)] flex flex-col">
                  <div className="aspect-video relative bg-black/20 group">
                    <img src={`data:image/png;base64,${entry.image}`} className="w-full h-full object-contain" />
                    <button 
                      onClick={() => removeEntry(entry.id)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="p-4 flex flex-col gap-2 flex-grow">
                    <div className="text-xs font-bold text-[#3B68FF] uppercase">Prompt</div>
                    <div className="text-sm line-clamp-2 italic">"{entry.prompt}"</div>
                    <div className="text-xs font-bold text-green-600 uppercase mt-2">Model Output</div>
                    <div className="text-[10px] font-mono bg-black/5 p-2 rounded max-h-24 overflow-auto whitespace-pre-wrap">
                      {entry.response}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t bg-[var(--input-color)] flex justify-between gap-4">
          <button 
            disabled={dataset.length === 0}
            onClick={() => { if(confirm("Clear all samples?")) setDataset([]) }}
            className="text-red-500 border border-red-500 px-6 py-2 rounded-lg hover:bg-red-50 disabled:opacity-30 disabled:hover:bg-transparent"
          >
            Clear All
          </button>
          <div className="flex gap-4">
            <a 
              href="https://ai.google.dev/gemini-api/docs/tuning" 
              target="_blank" 
              className="px-6 py-2 rounded-lg border border-[var(--border-color)] flex items-center justify-center no-underline hover:border-[#3B68FF]"
            >
              Learn Tuning ↗
            </a>
            <button 
              disabled={dataset.length === 0}
              onClick={handleExportJSONL}
              className="bg-[#3B68FF] text-white px-8 py-2 rounded-lg hover:bg-[#2850d9] disabled:opacity-50"
            >
              Download JSONL for AI Studio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
