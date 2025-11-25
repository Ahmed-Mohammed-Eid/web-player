import React from "react";
import { X } from "lucide-react";
import type { PlayerSettings, SubtitleSettings } from "./types";

interface SettingsMenuProps {
	isOpen: boolean;
	onClose: () => void;
	settings: PlayerSettings;
	onSettingsChange: (newSettings: PlayerSettings) => void;
}

const SettingsMenu: React.FC<SettingsMenuProps> = ({
	isOpen,
	onClose,
	settings,
	onSettingsChange,
}) => {
	if (!isOpen) return null;

	const updateSubtitleSettings = <K extends keyof SubtitleSettings>(
		type: "primarySubtitle" | "secondarySubtitle",
		key: K,
		value: SubtitleSettings[K]
	) => {
		onSettingsChange({
			...settings,
			[type]: {
				...settings[type],
				[key]: value,
			},
		});
	};

	const renderSubtitleSection = (
		title: string,
		type: "primarySubtitle" | "secondarySubtitle"
	) => (
		<div className="mb-6">
			<h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">
				{title}
			</h3>
			<div className="space-y-4">
				{/* Font Size */}
				<div>
					<label className="block text-xs text-gray-400 mb-1">
						Font Size
					</label>
					<input
						type="range"
						min="12"
						max="48"
						value={settings[type].fontSize}
						onChange={(e) =>
							updateSubtitleSettings(
								type,
								"fontSize",
								parseInt(e.target.value)
							)
						}
						className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-red-600"
					/>
					<div className="text-right text-xs text-gray-500 mt-1">
						{settings[type].fontSize}px
					</div>
				</div>

				{/* Color */}
				<div>
					<label className="block text-xs text-gray-400 mb-1">
						Color
					</label>
					<div className="flex gap-2">
						{(["white", "yellow", "cyan"] as const).map((color) => (
							<button
								key={color}
								onClick={() =>
									updateSubtitleSettings(type, "color", color)
								}
								className={`w-8 h-8 rounded-full border-2 ${
									settings[type].color === color
										? "border-red-600"
										: "border-transparent"
								}`}
								style={{ backgroundColor: color }}
								aria-label={`Select ${color}`}
							/>
						))}
					</div>
				</div>

				{/* Background Opacity */}
				<div>
					<label className="block text-xs text-gray-400 mb-1">
						Background Opacity
					</label>
					<input
						type="range"
						min="0"
						max="1"
						step="0.1"
						value={settings[type].backgroundOpacity}
						onChange={(e) =>
							updateSubtitleSettings(
								type,
								"backgroundOpacity",
								parseFloat(e.target.value)
							)
						}
						className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-red-600"
					/>
					<div className="text-right text-xs text-gray-500 mt-1">
						{Math.round(settings[type].backgroundOpacity * 100)}%
					</div>
				</div>
			</div>
		</div>
	);

	return (
		<div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
			<div className="bg-zinc-900 w-96 max-h-[80vh] overflow-y-auto rounded-xl shadow-2xl border border-zinc-800">
				<div className="flex items-center justify-between p-4 border-b border-zinc-800 sticky top-0 bg-zinc-900 z-10">
					<h2 className="text-lg font-bold text-white">
						Subtitle Appearance
					</h2>
					<button
						onClick={onClose}
						className="p-1 hover:bg-zinc-800 rounded-full transition-colors"
					>
						<X className="w-5 h-5 text-gray-400" />
					</button>
				</div>
				<div className="p-6">
					{renderSubtitleSection(
						"Primary Subtitle (Bottom)",
						"primarySubtitle"
					)}
					<div className="h-px bg-zinc-800 my-4" />
					{renderSubtitleSection(
						"Secondary Subtitle (Top)",
						"secondarySubtitle"
					)}
				</div>
			</div>
		</div>
	);
};

export default SettingsMenu;
