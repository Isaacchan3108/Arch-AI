
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */
import {useAtom} from 'jotai';
import {DetectTypeAtom, HoverEnteredAtom} from './atoms';
import {DetectTypes} from './Types';

export function DetectTypeSelector() {
  return (
    <div className="flex flex-col flex-shrink-0 w-44">
      <div className="mb-2 text-[10px] uppercase font-bold tracking-widest text-[var(--text-color-secondary)]">Task Type:</div>
      <div className="flex flex-col gap-1">
        {[
          '2D bounding boxes',
          'Segmentation masks',
        ].map((label) => (
          <SelectOption key={label} label={label} />
        ))}
      </div>
    </div>
  );
}

function SelectOption({label}: {label: string}) {
  const [detectType, setDetectType] = useAtom(DetectTypeAtom);
  const [, setHoverEntered] = useAtom(HoverEnteredAtom);

  return (
    <button
      className="py-2 px-3 items-center bg-transparent text-left gap-3 text-xs min-h-0 border-none justify-start hover:bg-black/5 rounded-md"
      style={{
        color: detectType === label ? 'var(--accent-color)' : 'inherit',
        fontWeight: detectType === label ? 'bold' : 'normal',
        backgroundColor: detectType === label ? 'var(--accent-color)15' : undefined,
      }}
      onClick={() => {
        setHoverEntered(false);
        setDetectType(label as DetectTypes);
      }}>
      <span className="w-2 h-2 rounded-full mr-2 inline-block" style={{
        backgroundColor: detectType === label ? 'var(--accent-color)' : 'var(--border-color)'
      }} />
      {label}
    </button>
  );
}
