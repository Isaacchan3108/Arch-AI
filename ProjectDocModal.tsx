
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */
import {useAtom} from 'jotai';
import {ShowProjectDocModalAtom} from './atoms';

export function ProjectDocModal() {
  const [show, setShow] = useAtom(ShowProjectDocModalAtom);

  if (!show) return null;

  const projectSummary = `
# Project Document: Arch AI (Spatial Intelligence System)

## 1. Project Overview
Arch AI is a professional AI tool designed for architects and engineers to analyze building drawings and site photos. It uses Google Gemini 3 Flash for precise object detection and segmentation.

## 2. Key Features
- **Object Detection (2D Bounding Boxes)**: Identifies architectural components like doors, windows, and columns.
- **Segmentation Masks**: Precisely outlines floor areas and wall finishes.
- **Cost Specification**: Automatically generates a preliminary quote based on detected quantities.
- **Fine-tuning Data Collector**: Allows exporting analysis results in JSONL format for model training.
- **Live Interaction**: Supports real-time screensharing and manual markup (Markup Mode).

## 3. Tech Stack
- **AI Core**: Google Gemini 3 Flash API (@google/genai)
- **Frontend**: React + Tailwind CSS + Jotai (State Management)
- **Specialty Libraries**: 
  - perfect-freehand (for architectural markups)
  - react-resize-detector (for dynamic canvas scaling)

## 4. Implementation Logic
- **Coordinate Mapping**: Maps normalized Gemini coordinates ([0-1000]) to dynamic web canvas dimensions.
- **Contextual Prompting**: Uses specialized system instructions to ensure architectural accuracy.
- **Dynamic Styling**: Features a high-contrast 'Architectural Blue' theme with hover-reactive labels.
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(projectSummary);
    alert("Project summary copied! Paste this into a Google Doc for NotebookLM.");
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[var(--bg-color)] w-full max-w-2xl rounded-2xl flex flex-col overflow-hidden border border-[var(--border-color)] shadow-2xl animate-in">
        <div className="p-6 border-b flex justify-between items-center bg-[var(--input-color)]">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📄</span>
            <div>
              <h2 className="text-lg font-bold">NotebookLM Helper</h2>
              <p className="text-xs text-[var(--text-color-secondary)] uppercase font-bold tracking-widest">Prepare project data for AI analysis</p>
            </div>
          </div>
          <button onClick={() => setShow(false)} className="text-xl opacity-50 hover:opacity-100">✕</button>
        </div>
        
        <div className="p-8 overflow-auto max-h-[60vh]">
          <div className="bg-black/5 p-6 rounded-xl font-mono text-xs whitespace-pre-wrap leading-relaxed border border-[var(--border-color)]">
            {projectSummary}
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
            <h4 className="text-sm font-bold text-blue-600 dark:text-blue-400 mb-2">💡 How to use with NotebookLM:</h4>
            <ol className="text-xs space-y-2 text-[var(--text-color-secondary)] list-decimal ml-4">
              <li>Click <b>"Copy Summary"</b> below.</li>
              <li>Create a new <b>Google Doc</b> and paste the content.</li>
              <li>(Optional) Copy-paste your <b>source code files</b> from the editor into the same Doc.</li>
              <li>Add that Google Doc as a <b>Source</b> in NotebookLM.</li>
            </ol>
          </div>
        </div>

        <div className="p-6 border-t bg-[var(--input-color)] flex justify-end gap-3">
          <button 
            onClick={() => setShow(false)}
            className="px-6 py-2 rounded-lg text-sm font-bold opacity-60 hover:opacity-100 transition-opacity"
          >
            Close
          </button>
          <button 
            onClick={handleCopy}
            className="bg-[var(--accent-color)] text-white px-8 py-2 rounded-lg text-sm font-bold hover:bg-[var(--accent-hover)] shadow-lg shadow-blue-500/20"
          >
            Copy Summary to Clipboard
          </button>
        </div>
      </div>
    </div>
  );
}
