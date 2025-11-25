import React, { useState } from "react";
import UploadArea from "./UploadArea";
import { parseSRT, parseVTT } from "../../utils/subtitleParser";
import type { Subtitle } from "../../utils/subtitleParser";

interface SubtitleUploadProps {
  onSubtitleLoad: (subtitles: Subtitle[], language: "primary" | "secondary") => void;
  language: "primary" | "secondary";
  currentFile?: File | null;
}

const SubtitleUpload: React.FC<SubtitleUploadProps> = ({
  onSubtitleLoad,
  language,
  currentFile
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const loadSubtitleFile = async (file: File) => {
    setIsLoading(true);
    setError("");

    try {
      const text = await file.text();
      let subtitles: Subtitle[] = [];

      // Determine file format by extension
      const fileExtension = file.name.toLowerCase().split('.').pop();
      
      if (fileExtension === 'srt') {
        subtitles = parseSRT(text);
      } else if (fileExtension === 'vtt' || fileExtension === 'webvtt') {
        subtitles = parseVTT(text);
      } else {
        throw new Error("Unsupported subtitle format. Please use .srt or .vtt files.");
      }

      if (subtitles.length === 0) {
        throw new Error("No subtitles found in the file.");
      }

      onSubtitleLoad(subtitles, language);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load subtitle file";
      setError(errorMessage);
      console.error("Subtitle loading error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (file: File) => {
    loadSubtitleFile(file);
  };

  const removeSubtitle = () => {
    onSubtitleLoad([], language);
    setError("");
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-300">
          {language === "primary" ? "Primary" : "Secondary"} Subtitle
        </h3>
        {currentFile && (
          <button
            onClick={removeSubtitle}
            className="text-red-400 hover:text-red-300 text-sm"
          >
            Remove
          </button>
        )}
      </div>

      {currentFile ? (
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {currentFile.name}
              </p>
              <p className="text-xs text-gray-400">
                {formatFileSize(currentFile.size)}
              </p>
            </div>
            <div className="ml-4">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            </div>
          </div>
        </div>
      ) : (
        <UploadArea
          acceptedFileTypes=".srt,.vtt,.webvtt"
          maxSize={10 * 1024 * 1024} // 10MB for subtitles
          onFileSelect={handleFileSelect}
          className="min-h-[120px]"
        >
          <div className="text-gray-400">
            <div className="text-2xl mb-2">📝</div>
            <div className="font-medium">
              {isLoading ? "Processing..." : "Add Subtitle File"}
            </div>
          </div>
        </UploadArea>
      )}

      {error && (
        <div className="bg-red-900/50 border border-red-800 rounded-lg p-3">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}
    </div>
  );
};

export default SubtitleUpload;
