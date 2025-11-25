import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import Controls from "./Controls";
import SubtitleOverlay from "./SubtitleOverlay";
import SettingsMenu from "./SettingsMenu";
import { DEFAULT_SETTINGS } from "./types";
import type { PlayerSettings } from "./types";
import { parseSRT } from "../../utils/subtitleParser";
import type { Subtitle } from "../../utils/subtitleParser";
import { MOCK_ENGLISH_SRT, MOCK_ARABIC_SRT } from "./mockSubtitles";

interface VideoPlayerProps {
	src: string;
	primarySubtitles?: Subtitle[];
	secondarySubtitles?: Subtitle[];
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ src, primarySubtitles = [], secondarySubtitles = [] }) => {
	const videoRef = useRef<HTMLVideoElement>(null);
	const containerRef = useRef<HTMLDivElement>(null);

	// Player State
	const [isPlaying, setIsPlaying] = useState(false);
	const [currentTime, setCurrentTime] = useState(0);
	const [duration, setDuration] = useState(0);
	const [volume, setVolume] = useState(1);
	const [isFullscreen, setIsFullscreen] = useState(false);
	const [manualControlsVisible, setManualControlsVisible] = useState(true);
	const [settingsOpen, setSettingsOpen] = useState(false);

	// Subtitle State - Use props if provided, otherwise fallback to mock data
	const subtitlePrimary = useMemo(() => {
		return primarySubtitles.length > 0 ? primarySubtitles : parseSRT(MOCK_ENGLISH_SRT);
	}, [primarySubtitles]);

	const subtitleSecondary = useMemo(() => {
		return secondarySubtitles.length > 0 ? secondarySubtitles : parseSRT(MOCK_ARABIC_SRT);
	}, [secondarySubtitles]);
	const [currentPrimarySub, setCurrentPrimarySub] = useState<
		Subtitle | undefined
	>();
	const [currentSecondarySub, setCurrentSecondarySub] = useState<
		Subtitle | undefined
	>();
	const [settings, setSettings] = useState<PlayerSettings>(DEFAULT_SETTINGS);

	// Mouse Activity Timer
	const controlsTimeoutRef = useRef<number | null>(null);

	// Handle Mouse Activity
	const handleMouseMove = useCallback(() => {
		setManualControlsVisible(true);
		if (controlsTimeoutRef.current)
			clearTimeout(controlsTimeoutRef.current);
		if (isPlaying && !settingsOpen) {
			controlsTimeoutRef.current = setTimeout(() => {
				setManualControlsVisible(false);
			}, 3000);
		}
	}, [isPlaying, settingsOpen]);

	// Handle play state changes
	useEffect(() => {
		if (!isPlaying) {
			// Clear timeout when not playing
			if (controlsTimeoutRef.current) {
				clearTimeout(controlsTimeoutRef.current);
				controlsTimeoutRef.current = null;
			}
		} else {
			// Start with controls visible when playing
			if (!settingsOpen) {
				controlsTimeoutRef.current = setTimeout(() => {
					setManualControlsVisible(false);
				}, 3000);
			}
		}
	}, [isPlaying, settingsOpen]);

	// Compute final controls visibility
	const controlsVisible = useMemo(() => {
		return manualControlsVisible || settingsOpen;
	}, [manualControlsVisible, settingsOpen]);

	// Video Event Handlers
	const togglePlay = () => {
		if (videoRef.current) {
			if (isPlaying) {
				videoRef.current.pause();
			} else {
				videoRef.current.play();
				// Show controls when starting to play
				setManualControlsVisible(true);
			}
			setIsPlaying(!isPlaying);
		}
	};

	const handleTimeUpdate = () => {
		if (videoRef.current) {
			const time = videoRef.current.currentTime;
			setCurrentTime(time);

			// Sync Subtitles
			const primary = subtitlePrimary.find(
				(sub: Subtitle) => time >= sub.startTime && time <= sub.endTime
			);
			const secondary = subtitleSecondary.find(
				(sub: Subtitle) => time >= sub.startTime && time <= sub.endTime
			);

			setCurrentPrimarySub(primary);
			setCurrentSecondarySub(secondary);
		}
	};

	const handleLoadedMetadata = () => {
		if (videoRef.current) {
			setDuration(videoRef.current.duration);
		}
	};

	const handleSeek = (time: number) => {
		if (videoRef.current) {
			videoRef.current.currentTime = time;
			setCurrentTime(time);
		}
	};

	const handleVolumeChange = (newVolume: number) => {
		if (videoRef.current) {
			videoRef.current.volume = newVolume;
			setVolume(newVolume);
		}
	};

	const toggleFullscreen = () => {
		if (!document.fullscreenElement) {
			containerRef.current?.requestFullscreen();
			setIsFullscreen(true);
		} else {
			document.exitFullscreen();
			setIsFullscreen(false);
		}
	};

	// Listen for fullscreen change (ESC key)
	useEffect(() => {
		const handleFullscreenChange = () => {
			setIsFullscreen(!!document.fullscreenElement);
		};
		document.addEventListener("fullscreenchange", handleFullscreenChange);
		return () =>
			document.removeEventListener(
				"fullscreenchange",
				handleFullscreenChange
			);
	}, []);

	return (
		<div
			ref={containerRef}
			className="relative w-full max-w-5xl mx-auto aspect-video bg-black group overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/10"
			style={{ backgroundColor: "black", minHeight: "400px" }}
			onMouseMove={handleMouseMove}
				onMouseLeave={() =>
					isPlaying && !settingsOpen && setManualControlsVisible(false)
				}
		>
			<video
				ref={videoRef}
				src={src}
				className="w-full h-full object-contain"
				onClick={togglePlay}
				onTimeUpdate={handleTimeUpdate}
				onLoadedMetadata={handleLoadedMetadata}
				onEnded={() => setIsPlaying(false)}
			/>

			{/* Subtitles Layer */}
			<SubtitleOverlay
				primarySubtitle={currentPrimarySub}
				secondarySubtitle={currentSecondarySub}
				settings={settings}
			/>

			{/* Controls Layer */}
			<Controls
				isPlaying={isPlaying}
				onPlayPause={togglePlay}
				currentTime={currentTime}
				duration={duration}
				onSeek={handleSeek}
				volume={volume}
				onVolumeChange={handleVolumeChange}
				isFullscreen={isFullscreen}
				onToggleFullscreen={toggleFullscreen}
				onOpenSettings={() => {
					setSettingsOpen(true);
					setManualControlsVisible(true);
				}}
				isVisible={controlsVisible || settingsOpen}
			/>

			{/* Settings Menu */}
			<SettingsMenu
				isOpen={settingsOpen}
				onClose={() => setSettingsOpen(false)}
				settings={settings}
				onSettingsChange={setSettings}
			/>
		</div>
	);
};

export default VideoPlayer;
