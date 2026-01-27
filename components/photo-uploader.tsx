"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import { Upload, X, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface PhotoUploaderProps {
  onPhotosSelected: (files: File[]) => void;
  maxFiles?: number;
  maxFileSize?: number; // in bytes
  acceptedFormats?: string[];
  label?: string;
  description?: string;
  disabled?: boolean;
  s3Folder?: "damage-reports" | "car-listings" | "user-profiles";
}

export function PhotoUploader({
  onPhotosSelected,
  maxFiles = 5,
  maxFileSize = 5 * 1024 * 1024, // 5MB default
  acceptedFormats = ["image/jpeg", "image/png"],
  label = "Upload Photos",
  description = "Drag and drop photos or click to select",
  disabled = false,
  s3Folder = "car-listings",
}: PhotoUploaderProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Validate files
  const validateFiles = (filesToValidate: File[]): { valid: File[]; errors: string[] } => {
    const validFiles: File[] = [];
    const newErrors: string[] = [];

    filesToValidate.forEach((file, idx) => {
      // Check format
      if (!acceptedFormats.includes(file.type)) {
        newErrors.push(
          `File ${idx + 1} (${file.name}): Invalid format. Only JPG and PNG allowed.`
        );
        return;
      }

      // Check file size
      if (file.size > maxFileSize) {
        newErrors.push(
          `File ${idx + 1} (${file.name}): File too large. Maximum ${maxFileSize / 1024 / 1024}MB allowed.`
        );
        return;
      }

      validFiles.push(file);
    });

    return { valid: validFiles, errors: newErrors };
  };

  // Generate preview
  const generatePreview = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Handle file selection
  const handleFileSelect = useCallback(
    async (selectedFiles: File[]) => {
      setErrors([]);

      const { valid, errors: validationErrors } = validateFiles(selectedFiles);

      if (validationErrors.length > 0) {
        setErrors(validationErrors);
        return;
      }

      // Check total file limit
      if (files.length + valid.length > maxFiles) {
        setErrors([
          `Maximum ${maxFiles} files allowed. You have ${files.length} and trying to add ${valid.length}.`,
        ]);
        return;
      }

      // Generate previews
      const newPreviews: string[] = [];
      for (const file of valid) {
        try {
          const preview = await generatePreview(file);
          newPreviews.push(preview);
        } catch (error) {
          setErrors((prev) => [...prev, `Failed to generate preview for ${file.name}`]);
        }
      }

      const updatedFiles = [...files, ...valid];
      setFiles(updatedFiles);
      setPreviews([...previews, ...newPreviews]);
      onPhotosSelected(updatedFiles);
    },
    [files, previews, maxFiles, onPhotosSelected, acceptedFormats, maxFileSize]
  );

  // Handle drag and drop
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    handleFileSelect(droppedFiles);
  };

  // Handle click to select
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      handleFileSelect(selectedFiles);
    }
  };

  // Remove file
  const removeFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    const newPreviews = previews.filter((_, i) => i !== index);
    setFiles(newFiles);
    setPreviews(newPreviews);
    setErrors([]);
    onPhotosSelected(newFiles);
  };

  return (
    <div className="w-full space-y-4">
      {/* Upload Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative rounded-lg border-2 border-dashed transition-colors ${
          isDragging
            ? "border-orange-500 bg-orange-50"
            : "border-gray-300 bg-gray-50 hover:border-orange-300"
        } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
      >
        <input
          type="file"
          multiple
          accept={acceptedFormats.join(",")}
          onChange={handleInputChange}
          disabled={disabled}
          className="absolute inset-0 opacity-0 cursor-pointer"
        />

        <div className="flex flex-col items-center justify-center py-12 px-4">
          <Upload className="w-12 h-12 text-orange-400 mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{label}</h3>
          <p className="text-sm text-gray-600 text-center mb-3">{description}</p>
          <div className="text-xs text-gray-500 space-y-1">
            <p>JPG or PNG • Up to {maxFileSize / 1024 / 1024}MB each</p>
            <p>Maximum {maxFiles} files</p>
          </div>
        </div>
      </div>

      {/* Error Messages */}
      {errors.length > 0 && (
        <Card className="p-4 bg-red-50 border-red-200">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              {errors.map((error, idx) => (
                <p key={idx} className="text-sm text-red-700">
                  {error}
                </p>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* File Count */}
      {files.length > 0 && (
        <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium text-blue-900">
              {files.length} of {maxFiles} photos selected
            </span>
          </div>
          <span className="text-xs text-blue-700">
            {(files.reduce((sum, f) => sum + f.size, 0) / 1024 / 1024).toFixed(2)} MB total
          </span>
        </div>
      )}

      {/* Preview Thumbnails */}
      {previews.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-gray-900">Preview ({previews.length})</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {previews.map((preview, idx) => (
              <div key={idx} className="relative group">
                <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-gray-100">
                  <Image
                    src={preview}
                    alt={`Preview ${idx + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>

                {/* File Info */}
                <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-xs text-white truncate">{files[idx].name}</p>
                  <p className="text-xs text-gray-300">
                    {(files[idx].size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>

                {/* Remove Button */}
                <Button
                  onClick={() => removeFile(idx)}
                  className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  title="Remove photo"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Tips */}
      {files.length === 0 && (
        <Card className="p-4 bg-amber-50 border-amber-200">
          <h4 className="text-sm font-semibold text-amber-900 mb-2">Tips for best results:</h4>
          <ul className="text-xs text-amber-800 space-y-1 list-disc list-inside">
            <li>Take photos in good lighting (daytime preferred)</li>
            <li>Include full view of the car damage</li>
            <li>Take close-up shots of specific damage areas</li>
            <li>Avoid blurry or reflective photos</li>
          </ul>
        </Card>
      )}
    </div>
  );
}