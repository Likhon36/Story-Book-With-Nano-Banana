
import React, { useState, useCallback } from 'react';
import { Layout } from './components/Layout';
import { StoryInput } from './components/StoryInput';
import { SceneFeed } from './components/SceneFeed';
import { analyzeStory, generateImageForScene } from './services/gemini';
import { Scene, StoryStatus, AspectRatio } from './types';
import { Loader2, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<StoryStatus>('idle');
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleStartAnalysis = useCallback(async (storyText: string, aspectRatio: AspectRatio) => {
    try {
      setStatus('analyzing');
      setError(null);
      setScenes([]);

      // 1. Analyze the story to break it down
      const analysisItems = await analyzeStory(storyText);
      
      // Convert analysis items to complete Scene objects
      const newScenes: Scene[] = analysisItems.map((item, index) => ({
        id: index + 1,
        segmentText: item.segmentText,
        imagePrompt: item.imagePrompt,
        status: 'pending',
        aspectRatio: aspectRatio,
      }));

      setScenes(newScenes);
      setStatus('generating');

      // 2. Serially generate images
      await processGenerationQueue(newScenes);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong during the creative process.");
      setStatus('idle');
    }
  }, []);

  const processGenerationQueue = async (initialScenes: Scene[]) => {
    // We create a local copy to iterate, but we must update the React state 
    // at each step so the UI updates.
    const currentScenes = [...initialScenes];

    for (let i = 0; i < currentScenes.length; i++) {
      const scene = currentScenes[i];
      
      // Update status to generating for this specific scene
      setScenes(prev => prev.map((s, idx) => idx === i ? { ...s, status: 'generating' } : s));

      try {
        const base64Image = await generateImageForScene(scene.imagePrompt, scene.aspectRatio);
        
        // Update success
        setScenes(prev => prev.map((s, idx) => idx === i ? { 
          ...s, 
          status: 'completed', 
          imageUrl: base64Image 
        } : s));
      } catch (err) {
        console.error(`Failed to generate scene ${i + 1}`, err);
        // Update failure
        setScenes(prev => prev.map((s, idx) => idx === i ? { ...s, status: 'failed' } : s));
      }
    }

    setStatus('completed');
  };

  const handleUpdateScene = useCallback((updatedScene: Scene) => {
    setScenes(prev => prev.map(s => s.id === updatedScene.id ? updatedScene : s));
  }, []);

  const handleReset = () => {
    setScenes([]);
    setStatus('idle');
    setError(null);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <header className="text-center mb-12 space-y-2">
          <div className="inline-flex items-center justify-center p-3 bg-banana-100 rounded-full mb-4">
            <Sparkles className="w-8 h-8 text-banana-600" />
          </div>
          <h1 className="text-4xl font-serif font-bold text-stone-900 tracking-tight">
            NanaTales
          </h1>
          <p className="text-lg text-stone-600 max-w-xl mx-auto">
            Turn your stories into illustrated storybooks instantly using the power of Nano Banana.
          </p>
        </header>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-8 flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700 font-bold">&times;</button>
          </div>
        )}

        {status === 'idle' && (
          <StoryInput onSubmit={handleStartAnalysis} />
        )}

        {status === 'analyzing' && (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="relative">
              <div className="absolute inset-0 bg-banana-300 blur-xl opacity-50 rounded-full animate-pulse"></div>
              <Loader2 className="w-12 h-12 text-banana-600 animate-spin relative z-10" />
            </div>
            <p className="text-xl font-medium text-stone-700">Reading your story...</p>
            <p className="text-sm text-stone-500">Breaking it down into magical scenes.</p>
          </div>
        )}

        {(status === 'generating' || status === 'completed') && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
             <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-stone-100">
                <div>
                   <h2 className="text-xl font-bold text-stone-800">Your Storybook</h2>
                   <p className="text-stone-500 text-sm">
                     {status === 'generating' ? 'Illustrating your story scene by scene...' : 'All illustrations complete!'}
                   </p>
                </div>
                <button 
                  onClick={handleReset}
                  className="text-stone-500 hover:text-stone-800 font-medium px-4 py-2 hover:bg-stone-50 rounded-lg transition-colors"
                >
                  Create New
                </button>
             </div>
             
            <SceneFeed scenes={scenes} onUpdateScene={handleUpdateScene} />
          </div>
        )}
      </div>
    </Layout>
  );
};

export default App;
