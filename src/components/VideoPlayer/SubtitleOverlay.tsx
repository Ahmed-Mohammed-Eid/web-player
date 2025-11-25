import React from 'react';
import type { Subtitle } from '../../utils/subtitleParser';
import type { PlayerSettings, SubtitleSettings } from './types';
import clsx from 'clsx';

interface SubtitleOverlayProps {
  primarySubtitle?: Subtitle;
  secondarySubtitle?: Subtitle;
  settings: PlayerSettings;
}

const isArabic = (text: string) => {
  const arabicPattern = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  return arabicPattern.test(text);
};

const SubtitleLine: React.FC<{
  subtitle?: Subtitle;
  settings: SubtitleSettings;
  position: 'top' | 'bottom';
}> = ({ subtitle, settings, position }) => {
  if (!subtitle) return null;

  const isRTL = isArabic(subtitle.text);

  return (
    <div
      className={clsx(
        'absolute left-0 right-0 flex justify-center px-8 pointer-events-none transition-all duration-200',
        position === 'bottom' ? 'bottom-16' : 'top-16'
      )}
    >
      <div
        className={clsx(
          'max-w-[80%] text-center px-2 py-1 rounded pointer-events-auto select-text',
          isRTL ? 'direction-rtl' : 'direction-ltr'
        )}
        style={{
          fontSize: `${settings.fontSize}px`,
          color: settings.color,
          backgroundColor: `rgba(0, 0, 0, ${settings.backgroundOpacity})`,
          direction: isRTL ? 'rtl' : 'ltr',
          unicodeBidi: 'isolate',
          textShadow: settings.backgroundOpacity === 0 ? '2px 2px 4px black' : 'none',
        }}
      >
        {subtitle.text.split('\n').map((line, i) => (
          <React.Fragment key={i}>
            <span className="inline-block" dir="auto">
              {line}
            </span>
            {i < subtitle.text.split('\n').length - 1 && <br />}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

const SubtitleOverlay: React.FC<SubtitleOverlayProps> = ({
  primarySubtitle,
  secondarySubtitle,
  settings,
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Secondary Subtitle (Top) */}
      <SubtitleLine
        subtitle={secondarySubtitle}
        settings={settings.secondarySubtitle}
        position="top"
      />

      {/* Primary Subtitle (Bottom) */}
      <SubtitleLine
        subtitle={primarySubtitle}
        settings={settings.primarySubtitle}
        position="bottom"
      />
    </div>
  );
};

export default SubtitleOverlay;
