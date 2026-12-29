import type { ChatPhraseAction, LiveEvent } from './types';

export function matchesChatPhraseAction(rule: ChatPhraseAction, event: LiveEvent): boolean {
  const phrase = rule.phrase.trim().toLowerCase();
  return rule.enabled && event.type === 'Chat' && Boolean(phrase && (rule.soundPath || rule.imagePath)) &&
    phrase === (event.detail || '').trim().toLowerCase();
}
