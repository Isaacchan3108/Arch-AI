
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */
import {useAtom} from 'jotai';
import getStroke from 'perfect-freehand';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ResizePayload, useResizeDetector} from 'react-resize-detector';
import {
  ActiveColorAtom,
  BoundingBoxes2DAtom,
  BoundingBoxMasksAtom,
  DetectTypeAtom,
  DrawModeAtom,
  ImageSentAtom,
  ImageSrcAtom,
  LinesAtom,
  RevealOnHoverModeAtom,
  ShareStream,
  VideoRefAtom,
} from './atoms';
import {lineOptions, segmentationColorsRgb} from './consts';
import {getSvgPathFromStroke} from './utils';

export function Content() {
  const [imageSrc] = useAtom(ImageSrcAtom);
  const [boundingBoxes2D] = useAtom(BoundingBoxes2DAtom);
  const [boundingBoxMasks] = useAtom(BoundingBoxMasksAtom);
  const [stream] = useAtom(ShareStream);
  const [detectType] = useAtom(DetectTypeAtom);
  const [videoRef] = useAtom(VideoRefAtom);
  const [, setImageSent] = useAtom(ImageSentAtom);
  const [revealOnHover] = useAtom(RevealOnHoverModeAtom);
  const [hoveredBox, _setHoveredBox] = useState<number | null>(null);
  const [drawMode] = useAtom(DrawModeAtom);
  const [lines, setLines] = useAtom(LinesAtom);
  const [activeColor] = useAtom(ActiveColorAtom);

  const [containerDims, setContainerDims] = useState({ width: 0, height: 0 });
  const [activeMediaDimensions, setActiveMediaDimensions] = useState({ width: 1, height: 1 });

  const onResize = useCallback((el: ResizePayload) => {
    if (el.width && el.height) {
      setContainerDims({ width: el.width, height: el.height });
    }
  }, []);

  const {ref: containerRef} = useResizeDetector({onResize});

  const boundingBoxContainer = useMemo(() => {
    const {width, height} = activeMediaDimensions;
    const aspectRatio = width / height;
    const containerAspectRatio = containerDims.width / containerDims.height;
    if (aspectRatio < containerAspectRatio) {
      return {
        height: containerDims.height,
        width: containerDims.height * aspectRatio,
      };
    } else {
      return {
        width: containerDims.width,
        height: containerDims.width / aspectRatio,
      };
    }
  }, [containerDims, activeMediaDimensions]);

  function handlePointerMove(e: React.PointerEvent) {
    if (!boundingBoxContainerRef.current) return;
    
    // 即使 revealOnHover 為 false，我們也可以保留懸停高亮效果來增加動感
    const boxes = boundingBoxContainerRef.current.querySelectorAll('.bbox');
    const dimensionsAndIndex = Array.from(boxes).map((box, i) => {
      const {top, left, width, height} = box.getBoundingClientRect();
      return { top, left, width, height, index: i };
    });
    const sorted = dimensionsAndIndex.sort((a, b) => a.width * a.height - b.width * b.height);
    const {clientX, clientY} = e;
    const found = sorted.find(({top, left, width, height}) => {
      return clientX > left && clientX < left + width && clientY > top && clientY < top + height;
    });
    _setHoveredBox(found ? found.index : null);

    if (downRef.current && boundingBoxContainer) {
      const parentBounds = boundingBoxContainerRef.current.getBoundingClientRect();
      setLines((prev) => [
        ...prev.slice(0, prev.length - 1),
        [
          [
            ...prev[prev.length - 1][0],
            [
              (e.clientX - parentBounds.left) / boundingBoxContainer.width,
              (e.clientY - parentBounds.top) / boundingBoxContainer.height,
            ],
          ],
          prev[prev.length - 1][1],
        ],
      ]);
    }
  }

  const downRef = useRef<boolean>(false);
  const boundingBoxContainerRef = useRef<HTMLDivElement | null>(null);

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden flex items-center justify-center">
      {stream ? (
        <video
          className="absolute inset-0 w-full h-full object-contain"
          autoPlay
          onLoadedMetadata={(e) => setActiveMediaDimensions({ width: e.currentTarget.videoWidth, height: e.currentTarget.videoHeight })}
          ref={(video) => {
            videoRef.current = video;
            if (video && !video.srcObject) video.srcObject = stream;
          }}
        />
      ) : imageSrc ? (
        <img
          src={imageSrc}
          crossOrigin="anonymous"
          className="absolute inset-0 w-full h-full object-contain"
          alt="Uploaded"
          onLoad={(e) => setActiveMediaDimensions({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })}
        />
      ) : null}
      
      <div
        ref={boundingBoxContainerRef}
        className={`absolute pointer-events-auto transition-all duration-300 ${!revealOnHover ? 'show-all' : ''} ${drawMode ? 'cursor-crosshair' : ''}`}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => _setHoveredBox(null)}
        onPointerDown={(e) => {
          if (drawMode && boundingBoxContainer) {
            setImageSent(false);
            (e.target as HTMLElement).setPointerCapture(e.pointerId);
            downRef.current = true;
            const parentBounds = boundingBoxContainerRef.current!.getBoundingClientRect();
            setLines((prev) => [
              ...prev,
              [
                [[ (e.clientX - parentBounds.left) / boundingBoxContainer.width, (e.clientY - parentBounds.top) / boundingBoxContainer.height ]],
                activeColor,
              ],
            ]);
          }
        }}
        onPointerUp={(e) => { if (drawMode) { (e.target as HTMLElement).releasePointerCapture(e.pointerId); downRef.current = false; } }}
        style={{
          width: boundingBoxContainer?.width,
          height: boundingBoxContainer?.height,
        }}>
        
        {lines.length > 0 && boundingBoxContainer && (
          <svg className="absolute top-0 left-0 w-full h-full pointer-events-none">
            {lines.map(([points, color], i) => (
              <path
                key={i}
                d={getSvgPathFromStroke(getStroke(points.map(([x, y]) => [x * boundingBoxContainer.width, y * boundingBoxContainer.height, 0.5]), lineOptions))}
                fill={color}
              />
            ))}
          </svg>
        )}

        {detectType === '2D bounding boxes' &&
          boundingBoxes2D.map((box, i) => (
            <div
              key={i}
              className={`bbox ${i === hoveredBox ? 'reveal' : ''}`}
              style={{ top: box.y * 100 + '%', left: box.x * 100 + '%', width: box.width * 100 + '%', height: box.height * 100 + '%' }}>
              <div className="bbox-label">
                {box.label}
              </div>
            </div>
          ))}

        {detectType === 'Segmentation masks' &&
          boundingBoxMasks.map((box, i) => (
            <div
              key={i}
              className={`bbox ${i === hoveredBox ? 'reveal' : ''}`}
              style={{ top: box.y * 100 + '%', left: box.x * 100 + '%', width: box.width * 100 + '%', height: box.height * 100 + '%' }}>
              <BoxMask box={box} index={i} />
              <div className="bbox-label">
                {box.label}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

function BoxMask({ box, index }: { box: any; index: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rgb = segmentationColorsRgb[index % segmentationColorsRgb.length];

  useEffect(() => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.src = box.imageData;
        image.onload = () => {
          canvasRef.current!.width = image.width;
          canvasRef.current!.height = image.height;
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(image, 0, 0);
          const pixels = ctx.getImageData(0, 0, image.width, image.height);
          const data = pixels.data;
          for (let i = 0; i < data.length; i += 4) {
            data[i + 3] = data[i];
            data[i] = rgb[0];
            data[i + 1] = rgb[1];
            data[i + 2] = rgb[2];
          }
          ctx.putImageData(pixels, 0, 0);
        };
      }
    }
  }, [box.imageData, rgb]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-60" />;
}
