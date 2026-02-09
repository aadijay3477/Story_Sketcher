import React, { useState } from 'react';
import { generateSketchFromStory } from './services/geminiService';
import { SketchCanvas } from './components/SketchCanvas';
import { AnimationSpeed } from './types';

// Example prompts for the user
const EXAMPLES = [
  "A lonely astronaut sitting on a crater of the moon, looking at the colorful Earth in the distance.",
  "A cozy log cabin in a snowy forest with smoke coming out of the chimney and a deer nearby.",
  "A futuristic cyberpunk city street with neon signs and flying cars in the rain."
];

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [svgContent, setSvgContent] = useState<string | null>(null);
  const [speed, setSpeed] = useState<AnimationSpeed>(AnimationSpeed.NORMAL);
  const [isDrawing, setIsDrawing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsLoading(true);
    setError(null);
    setSvgContent(null);
    setIsDrawing(false);

    try {
      const svg = await generateSketchFromStory(prompt);
      setSvgContent(svg);
      setIsDrawing(true);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrawingComplete = () => {
    setIsDrawing(false);
  };

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col md:flex-row text-stone-800 font-sans">
      
      {/* Left Sidebar: Controls & Input */}
      <aside className="w-full md:w-1/3 lg:w-1/4 bg-white border-r border-stone-200 p-6 flex flex-col shadow-xl z-10">
        <div className="mb-8">
          <h1 className="text-3xl font-hand font-bold text-stone-900 mb-2 flex items-center gap-2">
            <span className="text-orange-500">✎</span> StorySketch
          </h1>
          <p className="text-sm text-stone-500">Turn your stories into animated hand-drawn scenes.</p>
        </div>

        <div className="flex-grow flex flex-col gap-6">
          {/* Input Section */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-stone-700">Your Story</label>
            <textarea
              className="w-full h-40 p-4 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none transition-all resize-none text-stone-700 placeholder-stone-400"
              placeholder="Describe a scene: A cat sleeping on a windowsill with rain outside..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isLoading || isDrawing}
            />
            
            <div className="flex flex-wrap gap-2 mt-2">
               {EXAMPLES.map((ex, i) => (
                 <button 
                   key={i}
                   onClick={() => setPrompt(ex)}
                   disabled={isLoading || isDrawing}
                   className="text-xs bg-stone-100 hover:bg-stone-200 px-2 py-1 rounded-md text-stone-600 transition-colors text-left truncate max-w-full"
                 >
                   "{ex.slice(0, 30)}..."
                 </button>
               ))}
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-2">
             <label className="block text-sm font-semibold text-stone-700">Drawing Speed</label>
             <div className="flex bg-stone-100 p-1 rounded-lg">
               {Object.values(AnimationSpeed).map((s) => (
                 <button
                   key={s}
                   onClick={() => setSpeed(s)}
                   disabled={isDrawing}
                   className={`flex-1 text-sm py-1.5 rounded-md transition-all ${
                     speed === s 
                       ? 'bg-white text-orange-600 shadow-sm font-medium' 
                       : 'text-stone-500 hover:text-stone-700'
                   }`}
                 >
                   {s}
                 </button>
               ))}
             </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-8">
          <button
            onClick={handleGenerate}
            disabled={!prompt.trim() || isLoading || isDrawing}
            className={`w-full py-3 px-4 rounded-xl font-semibold text-white shadow-md transition-all flex items-center justify-center gap-2 ${
              !prompt.trim() || isLoading || isDrawing
                ? 'bg-stone-300 cursor-not-allowed'
                : 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 active:scale-[0.98]'
            }`}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Dreaming...
              </>
            ) : isDrawing ? (
              <>
                <span>Drawing...</span>
              </>
            ) : (
              <>
                <span>Sketch It!</span>
                <span className="text-lg">🎨</span>
              </>
            )}
          </button>
          
          {error && (
            <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
              {error}
            </div>
          )}
        </div>
      </aside>

      {/* Main Canvas Area */}
      <main className="flex-1 p-4 md:p-8 h-[50vh] md:h-screen flex flex-col relative">
        <header className="absolute top-6 left-8 right-8 flex justify-between items-center pointer-events-none z-10 hidden md:flex">
          <h2 className="text-xl font-hand text-stone-400">Sketchpad</h2>
        </header>
        
        <div className="flex-1 w-full h-full relative">
           <SketchCanvas 
             svgContent={svgContent} 
             speed={speed} 
             isDrawing={isDrawing}
             onDrawingComplete={handleDrawingComplete}
           />
        </div>
      </main>
    </div>
  );
};

export default App;
