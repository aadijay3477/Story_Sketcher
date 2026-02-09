export interface StoryState {
  prompt: string;
  isLoading: boolean;
  error: string | null;
  svgContent: string | null;
}

export enum AnimationSpeed {
  SLOW = 'Slow',
  NORMAL = 'Normal',
  FAST = 'Fast',
}
