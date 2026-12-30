type Rule = string | readonly string[];
type Schema = Record<string, Rule>;
function object(value: unknown, label: string): Record<string, any> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error(`Invalid ${label}: expected an object.`);
  return value as Record<string, any>;
}
function fields(value: unknown, schema: Schema, label: string, partial = false) {
  const state = object(value, label);
  for (const [field, rule] of Object.entries(schema)) {
    const optional = field.endsWith('?'); const key = optional ? field.slice(0, -1) : field;
    if (!(key in state) && (partial || optional)) continue;
    const v = state[key];
    if (Array.isArray(rule) ? !rule.includes(v) : typeof v !== rule || (rule === 'number' && !Number.isFinite(v))) throw Error(`Invalid ${label}.${key}.`);
  }
  return state;
}
const str = (keys: string): Schema => Object.fromEntries(keys.split(' ').map(k => [k, 'string']));
const num = (keys: string): Schema => Object.fromEntries(keys.split(' ').map(k => [k, 'number']));
const bool = (keys: string): Schema => Object.fromEntries(keys.split(' ').map(k => [k, 'boolean']));
const schemas: Record<string, Schema> = {
  soundClips: {...str('path name tags hotkey'), ...bool('favorite')},
  reactions: {...str('id giftName message soundPath?'), ...bool('speak overlay enabled?'), ...num('volume?')},
  chatPhraseActions: {...str('id phrase soundPath imagePath'), ...bool('enabled'), ...num('volume durationMs')},
  giftActions: {...str('id giftName message soundPath imagePath webhookUrl? webhookBody?'), ...bool('enabled'), ...num('minimumCount volume durationMs'), kind:['sound','tts','overlay','webhook'], 'webhookMethod?':['GET','POST']},
  superFans: {...str('id username message imagePath soundPath'), ...bool('enabled'), ...num('durationMs volume?')},
  giftCatalog: str('name imageUrl?'), stickerCatalog: str('id name imageUrl?'),
  stickerReactions: {...str('id stickerId soundPath'), ...bool('enabled'), ...num('volume?')}
};
export function validateSettings(value: unknown): Record<string, any> {
  const state = fields({...object(value,'settings')}, {
    ...str('soundLibraryFolder username likesTextColor likesCountColor likesLeaderColor likesFont voiceURI chatTemplate followTemplate followSoundPath superFanTemplate superFanImagePath superFanSoundPath permanentOverlayHostname defaultGiftTemplate defaultGiftSoundPath ttsBlockedPhrases'),
    ...bool('transparentGiftAlerts transparentChatAlerts transparentSuperFanAlerts autoConnectLive setupComplete likesShowBorder ttsEnabled followEnabled superFanEnabled stickerSoundsEnabled ttsSkipLinks ttsSkipCommands giftReactionsEnabled giftCatalogSample'),
    ...num('likesTopCount superFanSoundVolume defaultGiftSoundVolume soundMasterVolume likesTextScale likesWidth likesBackgroundOpacity volume rate pitch superFanDurationMs giftCatalogUpdatedAt'),
    soundPlaybackMode:['overlap','queue','interrupt'], connectionProvider:'string', audience:['everyone','followers','subscribers']
  }, 'settings', true);
  if ('connectionProvider' in state && state.connectionProvider !== 'direct') state.connectionProvider='direct';
  for (const [key,schema] of Object.entries(schemas)) {
    if (!(key in state)) continue;
    if (!Array.isArray(state[key])) throw Error(`Invalid ${key}: expected a list.`);
    state[key].forEach((entry: unknown, index: number) => fields(entry, schema, `${key}[${index}]`));
  }
  if ('likesTopCount' in state && (!Number.isInteger(state.likesTopCount) || state.likesTopCount < 3 || state.likesTopCount > 10)) throw Error('Top liker count must be an integer from 3 to 10.');
  if ('defaultGiftSoundVolume' in state && (state.defaultGiftSoundVolume < 0 || state.defaultGiftSoundVolume > 1)) throw Error('Invalid default gift sound volume.');
  if ('superFanSoundVolume' in state && (state.superFanSoundVolume < 0 || state.superFanSoundVolume > 1)) throw Error('Invalid Super Fan sound volume.');
  for (const profile of state.superFans || []) if ('volume' in profile && (profile.volume < 0 || profile.volume > 1)) throw Error('Invalid Super Fan profile volume.');
  if ('soundMasterVolume' in state && (state.soundMasterVolume < 0 || state.soundMasterVolume > 1)) throw Error('Invalid sound master volume.');
  if ('overlayLibrary' in state) {
    const library = object(state.overlayLibrary, 'overlayLibrary');
    for (const key of ['likes','gifts']) fields(library[key], {
      ...bool('enabled'), ...num('durationMs'), ...str('accent'), theme:['glow','minimal','spotlight'],
      ...(key === 'likes' ? num('threshold') : {...num('minimumCount'), ...str('names')})
    }, `overlayLibrary.${key}`);
  }
  return state;
}
