
import React, { useState } from 'react';
import { Scene } from '../types';
import { Button } from './Button';
import { Download, RefreshCw, Edit2, Check, X } from 'lucide-react';
import { editSceneImage } from '../services/gemini';

interface SceneCardProps {
  scene: Scene;
  index: number;
  onUpdate: (updatedScene: Scene) => void;
}

export const SceneCard: React.FC<SceneCardProps> = ({ scene, index, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [isRegenerating, setIsRegenerating] = useState(false);

  const handleDownload = () => {
    if (!scene.imageUrl) return;
    const link = document.createElement('a');
    link.href = scene.imageUrl;
    link.download = `scene-${index + 1}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editPrompt.trim() || !scene.imageUrl) return;

    setIsRegenerating(true);
    try {
        const newImage = await editSceneImage(scene.imageUrl, editPrompt);
        onUpdate({
            ...scene,
            imageUrl: newImage
        });
        setIsEditing(false);
        setEditPrompt('');
    } catch (error) {
        console.error("Failed to edit image", error);
        alert("Sorry, couldn't edit the image at this time.");
    } finally {
        setIsRegenerating(false);
    }
  };

  // Determine container class based on aspect ratio
  const aspectRatioClass = {
    '1:1': 'aspect-square',
    '16:9': 'aspect-video',
    '9:16': 'aspect-[9/16]',
  }[scene.aspectRatio] || 'aspect-square';

  // Adjust width based on aspect ratio to look good in the card layout
  // 9:16 (Portrait) takes less horizontal space so the card doesn't become too tall relative to text
  const widthClass = scene.aspectRatio === '9:16' ? 'w-full md:w-1/3' : 'w-full md:w-1/2';

  return (
    <div className="flex flex-col md:flex-row gap-8 items-center md:items-start bg-white p-6 rounded-2xl shadow-sm border border-stone-100 relative overflow-hidden">
      {/* Visual Numbering */}
      <div className="absolute -left-4 -top-4 w-16 h-16 bg-banana-100 rounded-full flex items-center justify-center font-serif text-2xl font-bold text-banana-700 opacity-50">
        {index + 1}
      </div>

      {/* Image Section */}
      <div className={`${widthClass} ${aspectRatioClass} bg-stone-100 rounded-xl overflow-hidden relative shadow-inner group shrink-0`}>
        {scene.status === 'completed' && scene.imageUrl ? (
          <img 
            src={scene.imageUrl} 
            alt={`Scene ${index + 1}`} 
            className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
          />
        ) : scene.status === 'failed' ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-red-400 p-4 text-center">
            <span className="text-4xl mb-2">⚠️</span>
            <p>Generation Failed</p>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-stone-400">
             {scene.status === 'generating' ? (
               <>
                 <RefreshCw className="w-8 h-8 animate-spin mb-3 text-banana-500" />
                 <p className="animate-pulse">Painting scene...</p>
               </>
             ) : (
               <p>Waiting in queue...</p>
             )}
          </div>
        )}
        
        {/* Overlay Actions */}
        {scene.status === 'completed' && !isEditing && !isRegenerating && (
           <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={handleDownload}
                className="p-2 bg-white/90 hover:bg-white text-stone-700 rounded-full shadow-lg backdrop-blur-sm"
                title="Download"
              >
                <Download className="w-4 h-4" />
              </button>
           </div>
        )}
      </div>

      {/* Content Section */}
      <div className="flex-grow flex flex-col justify-center h-full min-h-[200px] w-full">
        <h3 className="font-serif text-2xl font-semibold text-stone-800 mb-4 leading-tight">
          {scene.segmentText}
        </h3>
        
        <div className="bg-stone-50 p-4 rounded-lg border border-stone-100 mb-6">
            <p className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-1">AI Prompt</p>
            <p className="text-sm text-stone-600 italic">"{scene.imagePrompt}"</p>
        </div>

        {scene.status === 'completed' && (
            <div className="mt-auto">
                {isEditing ? (
                    <form onSubmit={handleEditSubmit} className="bg-banana-50 p-4 rounded-xl border border-banana-200 animate-in fade-in slide-in-from-top-2">
                        <label className="block text-sm font-bold text-banana-800 mb-2">
                           Edit this image
                        </label>
                        <input 
                            type="text" 
                            className="w-full p-2 rounded border border-banana-300 mb-3 text-sm focus:ring-2 focus:ring-banana-500 focus:outline-none"
                            placeholder="e.g. Add a red hat, Make it darker..."
                            value={editPrompt}
                            onChange={e => setEditPrompt(e.target.value)}
                            disabled={isRegenerating}
                            autoFocus
                        />
                        <div className="flex justify-end gap-2">
                            <Button 
                                type="button" 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => setIsEditing(false)}
                                disabled={isRegenerating}
                            >
                                <X className="w-4 h-4 mr-1" /> Cancel
                            </Button>
                            <Button 
                                type="submit" 
                                size="sm" 
                                isLoading={isRegenerating}
                                disabled={!editPrompt.trim()}
                            >
                                <Check className="w-4 h-4 mr-1" /> 
                                {isRegenerating ? 'Refining...' : 'Apply Change'}
                            </Button>
                        </div>
                    </form>
                ) : (
                    <div className="flex gap-3">
                        <Button 
                            onClick={() => setIsEditing(true)} 
                            variant="outline"
                            className="flex-1"
                        >
                            <Edit2 className="w-4 h-4 mr-2" />
                            Edit Image
                        </Button>
                        <Button 
                            onClick={handleDownload} 
                            variant="secondary"
                            className="flex-1"
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Download
                        </Button>
                    </div>
                )}
            </div>
        )}
      </div>
    </div>
  );
};
