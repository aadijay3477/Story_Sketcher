import React, { useEffect, useRef, useState } from 'react';
import { AnimationSpeed } from '../types';

interface SketchCanvasProps {
  svgContent: string | null;
  speed: AnimationSpeed;
  isDrawing: boolean;
  onDrawingComplete: () => void;
}

export const SketchCanvas: React.FC<SketchCanvasProps> = ({ 
  svgContent, 
  speed, 
  isDrawing,
  onDrawingComplete 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<'idle' | 'drawing-lines' | 'coloring' | 'finished'>('idle');

  // Parse speed to milliseconds per stroke
  const getSpeedMultiplier = () => {
    switch (speed) {
      case AnimationSpeed.SLOW: return 20; // Slower
      case AnimationSpeed.FAST: return 2; // Faster
      default: return 8; // Normal
    }
  };

  useEffect(() => {
    if (!svgContent || !containerRef.current) return;

    // 1. Inject SVG
    containerRef.current.innerHTML = svgContent;
    const svgElement = containerRef.current.querySelector('svg');
    
    if (svgElement) {
      svgElement.style.width = '100%';
      svgElement.style.height = '100%';
      svgElement.style.maxWidth = '100%';
      svgElement.style.maxHeight = '100%';
      // Ensure it scales nicely
      if (!svgElement.hasAttribute('viewBox')) {
         svgElement.setAttribute('viewBox', '0 0 800 600');
      }
    }

    // 2. Prepare paths for animation
    const allShapes = containerRef.current.querySelectorAll('path, line, polyline, polygon, rect, circle, ellipse');
    const shapesArray = Array.from(allShapes) as SVGGeometryElement[];

    shapesArray.forEach((shape) => {
      const length = shape.getTotalLength ? shape.getTotalLength() : 1000; // Fallback for shapes where getTotalLength might be inconsistent
      
      // Setup initial state: Stroke hidden, Fill hidden
      shape.style.strokeDasharray = `${length}`;
      shape.style.strokeDashoffset = `${length}`;
      shape.style.fillOpacity = '0';
      
      // Ensure there is a stroke to draw, even if the model didn't specify one
      if (!shape.getAttribute('stroke') || shape.getAttribute('stroke') === 'none') {
        shape.style.stroke = '#333';
        shape.style.strokeWidth = '2px';
      }
      
      // Force hardware acceleration
      shape.style.willChange = 'stroke-dashoffset, fill-opacity';
    });

    // 3. Start Animation Sequence
    setStage('drawing-lines');
    
    let currentDelay = 0;
    const speedMult = getSpeedMultiplier();

    shapesArray.forEach((shape, index) => {
      const length = shape.getTotalLength ? shape.getTotalLength() : 500;
      // Duration relative to length gives a constant drawing speed feel
      // Clamp duration to keep things moving
      const duration = Math.max(0.5, Math.min(length / (100 / speedMult), 3)); 
      
      // Stagger slightly overlapping for fluid effect
      // If we wait for full duration, it's too slow. Let's overlap by 50%
      const overlapFactor = 0.5;
      
      // Apply CSS transition dynamically
      setTimeout(() => {
         shape.style.transition = `stroke-dashoffset ${duration}s ease-in-out`;
         shape.style.strokeDashoffset = '0';
      }, currentDelay * 1000);

      // Increment delay for the next stroke
      currentDelay += (duration * overlapFactor);
    });

    // 4. Schedule Coloring Phase
    const totalDrawTime = currentDelay + 2; // Buffer
    
    setTimeout(() => {
      setStage('coloring');
      shapesArray.forEach((shape) => {
        shape.style.transition = 'fill-opacity 2s ease-in-out';
        shape.style.fillOpacity = '1';
      });
      
      setTimeout(() => {
        setStage('finished');
        onDrawingComplete();
      }, 2000);
    }, totalDrawTime * 1000);

  }, [svgContent, speed]); // Re-run when SVG content changes

  if (!svgContent) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-stone-400 bg-white border-2 border-dashed border-stone-200 rounded-xl p-8">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 mb-4 opacity-50">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.4 2.245 4.5 4.5 0 0 0 8.4-2.245c0-.399-.077-.78-.22-1.128Zm0 0a15.998 15.998 0 0 0 3.388-1.62m-5.043-.025a15.994 15.994 0 0 1 1.622-3.395m3.42 3.42a15.995 15.995 0 0 0 4.764-4.648l3.876-5.814a1.151 1.151 0 0 0-1.597-1.597L14.85 6.361a15.996 15.996 0 0 0-4.647 4.761m0 0c-.49.03-.96.098-1.408.196L7.38 12.031a1.206 1.206 0 0 0-.265.875 1.96 1.96 0 0 0 1.936 1.839A2.036 2.036 0 0 1 9.53 16.122Z" />
        </svg>
        <p className="text-lg font-hand">Your sketch will appear here...</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-white rounded-xl shadow-inner overflow-hidden border border-stone-200">
      {/* Paper Texture Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] z-10" 
           style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23000000' fill-opacity='1' fill-rule='evenodd'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3Ccircle cx='13' cy='13' r='3'/%3E%3C/g%3E%3C/svg%3E")` }}>
      </div>

      {/* Drawing Container */}
      <div 
        ref={containerRef} 
        className="w-full h-full p-4 flex items-center justify-center"
      />
      
      {/* Status Indicator */}
      <div className="absolute bottom-4 right-4 z-20">
         {stage === 'drawing-lines' && (
           <div className="flex items-center gap-2 bg-stone-800 text-white text-xs px-3 py-1.5 rounded-full shadow-lg">
             <span className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></span>
             Sketching Edges...
           </div>
         )}
         {stage === 'coloring' && (
           <div className="flex items-center gap-2 bg-stone-800 text-white text-xs px-3 py-1.5 rounded-full shadow-lg">
             <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
             Adding Color...
           </div>
         )}
      </div>
    </div>
  );
};
