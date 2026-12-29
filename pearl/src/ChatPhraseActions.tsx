import { useState } from 'react';
import type { ChatPhraseAction, Settings } from './types';

type Props = {
  settings: Settings;
  overlayUrl: string;
  update: (fn: (settings: Settings) => Settings) => void;
  test: (rule: ChatPhraseAction) => Promise<void>;
};

export function ChatPhraseActions({ settings, update, test, overlayUrl }: Props) {
  const [testing, setTesting] = useState<string | null>(null);

  function change(id: string, patch: Partial<ChatPhraseAction>) {
    update(current => ({
      ...current,
      chatPhraseActions: (current.chatPhraseActions || []).map(rule => rule.id === id ? { ...rule, ...patch } : rule),
    }));
  }

  function add() {
    const rule: ChatPhraseAction = {
      id: crypto.randomUUID(), enabled: false, phrase: '', imagePath: '', soundPath: '', volume: 1, durationMs: 5000,
    };
    update(current => ({ ...current, chatPhraseActions: [...(current.chatPhraseActions || []), rule] }));
  }

  async function pick(id: string, field: 'imagePath' | 'soundPath') {
    const api = window.streamPulseCore;
    const path = await (field === 'imagePath' ? api?.pickImage() : api?.pickSound());
    if (path) change(id, { [field]: path });
  }

  async function testRule(rule: ChatPhraseAction) {
    setTesting(rule.id);
    try { await test(rule); } finally { setTesting(null); }
  }

  return <>
    <div className="row"><h2>Chat phrase actions</h2><button className="primary" onClick={add}>Add chat phrase rule</button></div>
    <p>A full chat message like <code>!hype</code> can show an image or GIF, play a sound, or do both. Matching ignores capitalization and spaces at the ends. Add the chat overlay URL as a Link source in TikTok LIVE Studio.</p>
    <label>Chat phrase overlay URL
      <div className="row"><input readOnly value={overlayUrl}/><button onClick={() => navigator.clipboard.writeText(overlayUrl)}>Copy URL</button></div>
    </label>
    <label className="switch"><input type="checkbox" checked={settings.transparentChatAlerts ?? false} onChange={event => update(current => ({ ...current, transparentChatAlerts: event.target.checked }))}/> Transparent chat alert background</label>
    {(settings.chatPhraseActions || []).map(rule => <section className="card form" key={rule.id}>
      <div className="row">
        <label><input type="checkbox" checked={rule.enabled} onChange={event => change(rule.id, { enabled: event.target.checked })}/> Enabled</label>
        <button onClick={() => update(current => ({ ...current, chatPhraseActions: (current.chatPhraseActions || []).filter(item => item.id !== rule.id) }))}>Remove chat rule</button>
      </div>
      <label>Chat phrase<input placeholder="!hype" value={rule.phrase} onChange={event => change(rule.id, { phrase: event.target.value })}/></label>
      <div className="row">
        <button onClick={() => pick(rule.id, 'imagePath')}>Choose image or GIF</button>
        {rule.imagePath && <><span>{rule.imagePath.split(/[\\/]/).pop()}</span><button onClick={() => change(rule.id, { imagePath: '' })}>Clear image</button></>}
      </div>
      <small>In the file picker, choose GIF files to show only .gif files.</small>
      {rule.imagePath && <label>Image duration (seconds)<input type="number" min="1" max="15" value={rule.durationMs / 1000} onChange={event => change(rule.id, { durationMs: Math.min(15000, Math.max(1000, Number(event.target.value) * 1000 || 5000)) })}/></label>}
      <div className="row">
        <button onClick={() => pick(rule.id, 'soundPath')}>Choose sound</button>
        {rule.soundPath && <><span>{rule.soundPath.split(/[\\/]/).pop()}</span><button onClick={() => change(rule.id, { soundPath: '' })}>Clear sound</button></>}
      </div>
      {rule.soundPath && <label>Sound volume ({Math.round(rule.volume * 100)}%)<input type="range" min="0" max="1" step=".05" value={rule.volume} onChange={event => change(rule.id, { volume: Number(event.target.value) })}/></label>}
      <button disabled={testing !== null || !rule.phrase.trim() || !(rule.soundPath || rule.imagePath)} onClick={() => testRule(rule)}>{testing === rule.id ? 'Testing…' : 'Test action'}</button>
    </section>)}
  </>;
}
