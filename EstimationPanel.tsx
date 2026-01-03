
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */
import {useAtom} from 'jotai';
import {useState} from 'react';
import {BoundingBoxes2DAtom, PriceListAtom, ShowEstimationAtom} from './atoms';

export function EstimationPanel() {
  const [boxes] = useAtom(BoundingBoxes2DAtom);
  const [priceList, setPriceList] = useAtom(PriceListAtom);
  const [showEstimation, setShowEstimation] = useAtom(ShowEstimationAtom);
  const [isEditing, setIsEditing] = useState(false);

  const itemCounts = boxes.reduce((acc, box) => {
    const label = box.label || 'Unknown';
    acc[label] = (acc[label] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const estimationEntries = Object.entries(itemCounts).map(([label, count]) => {
    const priceEntry = priceList.find(p => p.label.toLowerCase() === label.toLowerCase());
    const unitPrice = priceEntry ? priceEntry.unitPrice : 0;
    const unit = priceEntry ? priceEntry.unit : 'pcs';
    return {
      label,
      count,
      unitPrice,
      total: count * unitPrice,
      unit
    };
  });

  const grandTotal = estimationEntries.reduce((sum, entry) => sum + entry.total, 0);

  if (!showEstimation) return null;

  return (
    <div className="flex flex-col h-full glass-panel rounded-2xl overflow-hidden shadow-2xl animate-in">
      <div className="p-4 border-b flex justify-between items-center bg-[var(--accent-color)] text-white">
        <div className="flex flex-col">
          <h3 className="text-[10px] font-black uppercase tracking-widest">Cost Specification</h3>
          <span className="text-[8px] opacity-70 uppercase tracking-tighter">Automatic Quote Generator</span>
        </div>
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className="text-[9px] font-bold bg-white/10 hover:bg-white/20 px-3 py-1 rounded-full border-none transition-all"
        >
          {isEditing ? '✓ SAVE' : '✎ EDIT'}
        </button>
      </div>

      <div className="flex-grow overflow-y-auto p-4 custom-scrollbar bg-white/5 backdrop-blur-md">
        {isEditing ? (
          <div className="flex flex-col gap-3">
            <div className="text-[9px] font-bold text-[var(--accent-color)] mb-1 uppercase tracking-widest">Unit Price Configuration</div>
            {priceList.map((item, idx) => (
              <div key={idx} className="flex flex-col gap-1 p-3 rounded-xl bg-black/5 border border-[var(--border-color)]">
                <span className="text-[10px] font-bold opacity-70 uppercase">{item.label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs opacity-50">$</span>
                  <input 
                    type="number"
                    className="grow bg-transparent border-none text-xs font-mono focus:ring-0 p-0"
                    value={item.unitPrice}
                    onChange={(e) => {
                      const newList = [...priceList];
                      newList[idx].unitPrice = parseInt(e.target.value) || 0;
                      setPriceList(newList);
                    }}
                  />
                  <span className="text-[9px] opacity-40 uppercase">/{item.unit}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {estimationEntries.length === 0 ? (
              <div className="py-16 flex flex-col items-center justify-center opacity-30 gap-4">
                <div className="text-4xl">🧾</div>
                <div className="text-[10px] uppercase font-bold tracking-[0.2em]">Waiting for Analysis</div>
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                <div className="grid grid-cols-3 text-[9px] font-bold uppercase tracking-widest opacity-40 pb-3">
                  <span>Category</span>
                  <span className="text-right">Qty</span>
                  <span className="text-right">Subtotal</span>
                </div>
                {estimationEntries.map((entry, idx) => (
                  <div key={idx} className="grid grid-cols-3 py-3 border-t border-[var(--border-color)] items-center group hover:bg-[var(--accent-color)]/5 transition-colors px-1 rounded-lg">
                    <span className="text-[11px] font-bold truncate">{entry.label}</span>
                    <span className="text-[11px] text-right font-mono opacity-70">{entry.count} <span className="text-[8px] uppercase">{entry.unit}</span></span>
                    <span className="text-[11px] text-right font-black font-mono text-[var(--accent-color)]">${entry.total.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="p-5 border-t bg-[var(--accent-color)]/10">
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <span className="text-[9px] font-bold uppercase tracking-widest text-[var(--text-color-secondary)]">Estimated Total</span>
            <div className="text-[8px] opacity-50 italic">Subject to local tax and material costs</div>
          </div>
          <div className="flex flex-col items-end">
             <span className="text-2xl font-black text-[var(--accent-color)] font-mono tracking-tighter">${grandTotal.toLocaleString()}</span>
             <span className="text-[8px] opacity-60 font-bold uppercase">USD / TWD Approx.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
