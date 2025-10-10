export interface PreloaderElements {
  readonly container: HTMLElement;
  readonly counter: HTMLElement;
  readonly counterOutline: HTMLElement;
  readonly progress: HTMLElement;
  readonly messages: NodeListOf<HTMLElement>;
  readonly pixelRows: NodeListOf<HTMLElement>;
  readonly pixelColumns: NodeListOf<HTMLElement>;
  readonly blocks: NodeListOf<HTMLElement>;
  readonly connectorLines: NodeListOf<HTMLElement>;
}

export interface PreloaderConfig {
  readonly duration: number;
  readonly loadingSteps: readonly LoadingStep[];
}

export interface LoadingStep {
  readonly percentage: number;
  readonly messageIndex: number;
  readonly duration: number;
}

export interface AnimationTimeline {
  readonly counter: GSAPTimeline;
  readonly progress: GSAPTimeline;
  readonly elements: GSAPTimeline;
  readonly exit: GSAPTimeline;
}

export const LoadingPhase = {
  INITIALIZING: 0,
  DATA_TRANSFER: 1,
  COMPILING: 2,
  FINALIZING: 3,
  COMPLETE: 4,
} as const;

export type LoadingPhaseType = (typeof LoadingPhase)[keyof typeof LoadingPhase];

export const PreloaderState = {
  IDLE: "idle",
  LOADING: "loading",
  COMPLETE: "complete",
  HIDDEN: "hidden",
} as const;

export type PreloaderStateType =
  (typeof PreloaderState)[keyof typeof PreloaderState];
