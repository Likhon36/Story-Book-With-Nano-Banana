
import React, { useState } from 'react';
import { Button } from './Button';
import { Wand2, RectangleHorizontal, RectangleVertical, Square } from 'lucide-react';
import { AspectRatio } from '../types';

interface StoryInputProps {
  onSubmit: (story: string, aspectRatio: AspectRatio) => void;
}

export const StoryInput: React.FC<StoryInputProps> = ({ onSubmit }) => {
  const [text, setText] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length > 10) {
      onSubmit(text, aspectRatio);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-white p-6 rounded-2xl shadow-xl shadow-banana-100/50 border border-banana-100">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="story" className="block text-sm font-semibold text-stone-700 mb-2">
            Paste your story here
          </label>
          <textarea
            id="story"
            className="w-full h-64 p-4 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-banana-400 focus:border-transparent transition-all resize-none text-stone-700 placeholder:text-stone-400 font-serif leading-relaxed"
            placeholder="Once upon a time in a land far, far away..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-3">
            Choose Illustration Format
          </label>
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setAspectRatio('16:9')}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                aspectRatio === '16:9'
                  ? 'border-banana-500 bg-banana-50 text-banana-700'
                  : 'border-stone-100 bg-stone-50 text-stone-500 hover:border-banana-200'
              }`}
            >
              <RectangleHorizontal className="w-6 h-6 mb-1" />
              <span className="text-xs font-bold">Landscape</span>
              <span className="text-[10px] opacity-70">16:9</span>
            </button>
            <button
              type="button"
              onClick={() => setAspectRatio('9:16')}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                aspectRatio === '9:16'
                  ? 'border-banana-500 bg-banana-50 text-banana-700'
                  : 'border-stone-100 bg-stone-50 text-stone-500 hover:border-banana-200'
              }`}
            >
              <RectangleVertical className="w-6 h-6 mb-1" />
              <span className="text-xs font-bold">Portrait</span>
              <span className="text-[10px] opacity-70">9:16</span>
            </button>
            <button
              type="button"
              onClick={() => setAspectRatio('1:1')}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                aspectRatio === '1:1'
                  ? 'border-banana-500 bg-banana-50 text-banana-700'
                  : 'border-stone-100 bg-stone-50 text-stone-500 hover:border-banana-200'
              }`}
            >
              <Square className="w-6 h-6 mb-1" />
              <span className="text-xs font-bold">Square</span>
              <span className="text-[10px] opacity-70">1:1</span>
            </button>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button 
            type="submit" 
            size="lg" 
            disabled={text.trim().length <= 10}
            className="w-full sm:w-auto"
          >
            <Wand2 className="w-5 h-5 mr-2" />
            Analyze & Visualize
          </Button>
        </div>
      </form>
      <div className="mt-4 flex gap-2 justify-center">
         <button 
           type="button" 
           onClick={() => setText("The little robot loved to garden. One sunny morning, he found a glowing seed. He planted it carefully in the soft earth. By noon, a giant sunflower with gear-shaped petals had grown!")}
           className="text-xs text-stone-400 hover:text-banana-600 underline"
         >
           Try example story
         </button>
      </div>
    </div>
  );
};
