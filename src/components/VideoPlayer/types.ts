export interface SubtitleSettings {
  fontSize: number; // in px
  color: 'white' | 'yellow' | 'cyan';
  backgroundOpacity: number; // 0 to 1
}

export interface PlayerSettings {
  primarySubtitle: SubtitleSettings;
  secondarySubtitle: SubtitleSettings;
}

export const DEFAULT_SETTINGS: PlayerSettings = {
  primarySubtitle: {
    fontSize: 24,
    color: 'white',
    backgroundOpacity: 0.5,
  },
  secondarySubtitle: {
    fontSize: 18,
    color: 'yellow',
    backgroundOpacity: 0.5,
  },
};
