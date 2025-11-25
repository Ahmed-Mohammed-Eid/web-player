import React, { useState } from "react";

interface UploadAreaProps {
  acceptedFileTypes: string;
  maxSize?: number;
  onFileSelect: (file: File) => void;
  children: React.ReactNode;
  className?: string;
}

const UploadArea: React.FC<UploadAreaProps> = ({
  acceptedFileTypes,
  maxSize = 500 * 1024 * 1024, // 500MB default
  onFileSelect,
  children,
  className = ""
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string>("");

  const handleFile = (file: File) => {
    // Validate file type
    if (!acceptedFileTypes.split(",").some(type => 
      file.type.includes(type.replace("*", "").trim()) || 
      file.name.toLowerCase().endsWith(type.replace("*", "").trim())
    )) {
      setError("Unsupported file format");
      return;
    }

    // Validate file size
    if (file.size > maxSize) {
      setError(`File too large. Maximum size: ${maxSize / (1024 * 1024)}MB`);
      return;
    }

    setError("");
    onFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const openFileDialog = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = acceptedFileTypes;
    input.onchange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      if (file) {
        handleFile(file);
      }
    };
    input.click();
  };

  return (
    <div
      className={`relative border-2 border-dashed rounded-lg transition-colors cursor-pointer
        ${isDragging 
          ? "border-blue-500 bg-blue-50/10" 
          : "border-gray-600 hover:border-gray-400 hover:bg-gray-50/5"
        } ${className}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={openFileDialog}
    >
      {error && (
        <div className="absolute top-0 left-0 right-0 bg-red-500/90 text-white p-2 text-sm rounded-t-lg">
          {error}
        </div>
      )}
      <div className="p-8 text-center">
        {children}
        <p className="text-gray-400 text-sm mt-2">
          Drag and drop or click to browse
        </p>
      </div>
      <input
        type="file"
        accept={acceptedFileTypes}
        onChange={handleFileInputChange}
        className="hidden"
        onClick={(e) => {
          // Prevent multiple clicks
          (e.target as HTMLInputElement).value = "";
        }}
      />
    </div>
  );
};

export default UploadArea;
