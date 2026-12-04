import { createRoot, type Root } from 'react-dom/client';
import { createAppBridge, createGameSdkFromConfig, RESULT_RULE_CODES } from 'whack-game-sdk';
import 'whack-game-sdk/styles.css';
import App from './App';

const HIGHER_SCORE_WINS = 2;

export async function startWhackLobby(root: HTMLElement) {
  const appBridge = createAppBridge();
  const scoreType = RESULT_RULE_CODES.SCORE;
  let roundRoot: Root | undefined;

  const sdk = await createGameSdkFromConfig({
    root,
    appBridge,
    requireCommunityRoom: true,
    game: {
      start({ container, payload, signal, finish }) {
        const rules = payload?.resultRules;
        const rule = rules?.[0];
        if (rules?.length !== 1 || rule?.rule_code !== scoreType ||
            (rule.result_direction !== undefined && rule.result_direction !== HIGHER_SCORE_WINS)) {
          throw new Error('炼丹对战房间需要配置一项分数越高越优的 SCORE 规则。');
        }

        const startedAt = performance.now();
        roundRoot = createRoot(container);
        roundRoot.render(
          <App pkRound={{
            startedAt,
            finish(score) {
              if (!signal.aborted) finish({ scores: [{ type: scoreType, score }] });
            },
          }} />,
        );
      },
      stop() {
        roundRoot?.unmount();
        roundRoot = undefined;
      },
    },
    onError: (error, operation) => console.error(`WhackGameSDK ${operation}`, error),
  }).catch((error) => {
    appBridge.destroy();
    throw error;
  });

  root.replaceChildren();
  sdk.start();
  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return;
    sdk.destroy();
    appBridge.destroy();
  });
}
