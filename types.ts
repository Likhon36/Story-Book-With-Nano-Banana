
export type SceneStatus = 'pending' | 'generating' | 'completed' | 'failed';

export type AspectRatio = '1:1' | '16:9' | '9:16';

export interface Scene {
  id: number;
  segmentText: string;
  imagePrompt: string;
  status: SceneStatus;
  imageUrl?: string;
  aspectRatio: AspectRatio;
}

export type StoryStatus = 'idle' | 'analyzing' | 'generating' | 'completed';

export interface AnalysisResponseItem {
  segmentText: string;
  imagePrompt: string;
}
