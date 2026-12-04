import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/ma-shan-zheng';
import './index.css';
import App from './App';

const root = document.getElementById('root')!;
const params = new URLSearchParams(window.location.search);

if (['group_id', 'game_id', 'chat_room_id'].some((name) => params.has(name))) {
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.className = 'p-4 text-center';
  status.textContent = '正在打开对战大厅…';
  root.append(status);
  void import('./whack-lobby')
    .then(({ startWhackLobby }) => startWhackLobby(root))
    .catch((error) => {
      status.setAttribute('role', 'alert');
      status.textContent = '无法打开对战大厅，请刷新后重试。';
      root.replaceChildren(status);
      console.error('无法打开炼丹对战大厅', error);
    });
} else {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
