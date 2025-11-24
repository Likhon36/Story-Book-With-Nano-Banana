import React from 'react';
import { Scene } from '../types';
import { SceneCard } from './SceneCard';

interface SceneFeedProps {
  scenes: Scene[];
  onUpdateScene: (scene: Scene) => void;
}

export const SceneFeed: React.FC<SceneFeedProps> = ({ scenes, onUpdateScene }) => {
  return (
    <div className="space-y-12 pb-20">
      {scenes.map((scene, index) => (
        <SceneCard 
            key={scene.id} 
            scene={scene} 
            index={index} 
            onUpdate={onUpdateScene}
        />
      ))}
    </div>
  );
};