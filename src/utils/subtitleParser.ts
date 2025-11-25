export interface Subtitle {
  id: number;
  startTime: number; // in seconds
  endTime: number; // in seconds
  text: string;
}

export const parseTime = (timeString: string): number => {
  // Handles 00:00:00.000 or 00:00:00,000
  const parts = timeString.replace(',', '.').split(':');
  let seconds = 0;
  if (parts.length === 3) {
    seconds += parseInt(parts[0]) * 3600;
    seconds += parseInt(parts[1]) * 60;
    seconds += parseFloat(parts[2]);
  } else if (parts.length === 2) {
    seconds += parseInt(parts[0]) * 60;
    seconds += parseFloat(parts[1]);
  }
  return seconds;
};

export const parseSRT = (data: string): Subtitle[] => {
  const normalizedData = data.replace(/\r\n/g, '\n');
  const blocks = normalizedData.split('\n\n');
  const subtitles: Subtitle[] = [];

  blocks.forEach((block) => {
    const lines = block.split('\n');
    if (lines.length >= 3) {
      const id = parseInt(lines[0]);
      const timeLine = lines[1];
      const text = lines.slice(2).join('\n');
      
      const [start, end] = timeLine.split(' --> ');
      if (start && end) {
        subtitles.push({
          id: isNaN(id) ? subtitles.length + 1 : id,
          startTime: parseTime(start.trim()),
          endTime: parseTime(end.trim()),
          text: text.trim(),
        });
      }
    }
  });

  return subtitles;
};

export const parseVTT = (data: string): Subtitle[] => {
  const normalizedData = data.replace(/\r\n/g, '\n');
  const lines = normalizedData.split('\n');
  const subtitles: Subtitle[] = [];
  let currentSubtitle: Partial<Subtitle> = {};
  let isReadingText = false;
  let textBuffer: string[] = [];

  // Skip WEBVTT header
  let startIndex = 0;
  if (lines[0].startsWith('WEBVTT')) {
    startIndex = 1;
  }

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].trim();

    if (line === '') {
      if (currentSubtitle.startTime !== undefined && textBuffer.length > 0) {
        subtitles.push({
          id: subtitles.length + 1,
          startTime: currentSubtitle.startTime,
          endTime: currentSubtitle.endTime!,
          text: textBuffer.join('\n'),
        });
      }
      currentSubtitle = {};
      textBuffer = [];
      isReadingText = false;
      continue;
    }

    if (line.includes('-->')) {
      const [start, end] = line.split('-->');
      currentSubtitle.startTime = parseTime(start.trim());
      currentSubtitle.endTime = parseTime(end.trim());
      isReadingText = true;
    } else if (isReadingText) {
      textBuffer.push(line);
    }
  }
  
  // Push last subtitle if exists
  if (currentSubtitle.startTime !== undefined && textBuffer.length > 0) {
    subtitles.push({
      id: subtitles.length + 1,
      startTime: currentSubtitle.startTime,
      endTime: currentSubtitle.endTime!,
      text: textBuffer.join('\n'),
    });
  }

  return subtitles;
};
