declare module 'whack-game-sdk' {
  interface RoundContext {
    container: HTMLElement;
    signal: AbortSignal;
    payload?: { resultRules?: { rule_code?: string; result_direction?: number }[] };
    finish(data: { scores: { type: string; score: number }[] }): boolean;
  }

  interface AppBridge {
    destroy(): void;
  }

  export function createAppBridge(): AppBridge;
  export const RESULT_RULE_CODES: { readonly SCORE: 'SCORE' };

  export function createGameSdkFromConfig(options: {
    root: HTMLElement;
    appBridge: AppBridge;
    requireCommunityRoom: boolean;
    game: {
      start(context: RoundContext): void;
      stop(): void;
    };
    onError(error: unknown, operation: string): void;
  }): Promise<{ start(): void; destroy(): void }>;
}

declare module 'whack-game-sdk/styles.css';
