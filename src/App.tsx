import React, { useState, useCallback } from "react";
import VideoPlayer from "./components/VideoPlayer/VideoPlayer";
import UploadArea from "./components/FileUpload/UploadArea";
import SubtitleUpload from "./components/FileUpload/SubtitleUpload";
import type { Subtitle } from "./utils/subtitleParser";
import "./App.css";

function App() {
	// File state management
	const [videoFile, setVideoFile] = useState<File | null>(null);
	const [videoUrl, setVideoUrl] = useState<string>("");
	const [primarySubtitles, setPrimarySubtitles] = useState<Subtitle[]>([]);
	const [secondarySubtitles, setSecondarySubtitles] = useState<Subtitle[]>([]);

	// Handle video file selection
	const handleVideoSelect = useCallback((file: File) => {
		// Clean up previous video URL
		if (videoUrl) {
			URL.revokeObjectURL(videoUrl);
		}

		const url = URL.createObjectURL(file);
		setVideoUrl(url);
		setVideoFile(file);
	}, [videoUrl]);

	// Handle subtitle file loading
	const handleSubtitleLoad = useCallback((subtitles: Subtitle[], language: "primary" | "secondary") => {
		if (language === "primary") {
			setPrimarySubtitles(subtitles);
		} else {
			setSecondarySubtitles(subtitles);
		}
	}, []);



	// Clean up video URL on unmount
	React.useEffect(() => {
		return () => {
			if (videoUrl) {
				URL.revokeObjectURL(videoUrl);
			}
		};
	}, [videoUrl]);

	return (
		<div
			className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-8"
			style={{
				minHeight: "100vh",
				backgroundColor: "#09090b",
				color: "white",
			}}
		>
			{videoFile ? (
				<div className="w-full max-w-5xl space-y-6">
					{/* Video Player */}
					<VideoPlayer
						src={videoUrl}
						primarySubtitles={primarySubtitles}
						secondarySubtitles={secondarySubtitles}
					/>
					
					{/* Subtitle Upload Section */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<SubtitleUpload
							language="primary"
							onSubtitleLoad={(subtitles, lang) => handleSubtitleLoad(subtitles, lang)}
						/>
						<SubtitleUpload
							language="secondary"
							onSubtitleLoad={(subtitles, lang) => handleSubtitleLoad(subtitles, lang)}
						/>
					</div>
				</div>
			) : (
				<div className="w-full max-w-2xl space-y-6">
					<h1 className="text-3xl font-bold text-center text-white mb-8">
						Video Player with Subtitles
					</h1>
					
					<UploadArea
						acceptedFileTypes="video/*"
						maxSize={500 * 1024 * 1024} // 500MB
						onFileSelect={handleVideoSelect}
						className="min-h-[200px]"
					>
						<div className="text-gray-400">
							<div className="text-4xl mb-4">🎥</div>
							<div className="text-xl font-medium mb-2">Upload Video File</div>
							<div className="text-sm">Drag and drop your video file or click to browse</div>
							<div className="text-xs text-gray-500 mt-2">
								Supports MP4, WebM, AVI, MOV and other common formats
							</div>
						</div>
					</UploadArea>
				</div>
			)}
		</div>
	);
}

export default App;
