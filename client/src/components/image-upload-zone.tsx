import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, Image as ImageIcon, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ImageUploadZoneProps {
  onImageUpload: (file: File, preview: string) => void;
  currentImage: string | null;
  onClear: () => void;
  disabled?: boolean;
}

export function ImageUploadZone({
  onImageUpload,
  currentImage,
  onClear,
  disabled = false,
}: ImageUploadZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => {
          onImageUpload(file, reader.result as string);
        };
        reader.readAsDataURL(file);
      }
      setIsDragActive(false);
    },
    [onImageUpload]
  );

  const { getRootProps, getInputProps, open } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".webp"],
    },
    maxFiles: 1,
    disabled,
    noClick: !!currentImage,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
  });

  if (currentImage) {
    return (
      <div className="relative">
        <div className="relative overflow-hidden rounded-lg border border-border bg-muted/30">
          <img
            src={currentImage}
            alt="Uploaded image"
            className="w-full h-auto max-h-80 object-contain"
            data-testid="img-uploaded-preview"
          />
        </div>
        <div className="flex gap-2 mt-3">
          <Button
            variant="outline"
            size="sm"
            onClick={open}
            disabled={disabled}
            className="flex-1"
            data-testid="button-replace-image"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Replace Image
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onClear}
            disabled={disabled}
            data-testid="button-clear-image"
          >
            <X className="h-4 w-4 mr-2" />
            Clear
          </Button>
        </div>
        <input {...getInputProps()} data-testid="input-file-hidden" />
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={cn(
        "relative min-h-64 md:min-h-80 rounded-lg border-2 border-dashed transition-all duration-200 cursor-pointer",
        "flex flex-col items-center justify-center gap-4 p-8",
        isDragActive
          ? "border-primary bg-primary/5"
          : "border-muted-foreground/25 hover:border-muted-foreground/50 hover:bg-muted/30",
        disabled && "opacity-50 cursor-not-allowed"
      )}
      data-testid="dropzone-upload"
    >
      <input {...getInputProps()} data-testid="input-file-upload" />
      <div
        className={cn(
          "p-4 rounded-full transition-colors duration-200",
          isDragActive ? "bg-primary/10" : "bg-muted"
        )}
      >
        {isDragActive ? (
          <ImageIcon className="h-10 w-10 text-primary" />
        ) : (
          <Upload className="h-10 w-10 text-muted-foreground" />
        )}
      </div>
      <div className="text-center space-y-2">
        <p className="text-lg font-medium">
          {isDragActive ? "Drop your image here" : "Drop image here or click to upload"}
        </p>
        <p className="text-sm text-muted-foreground">
          Supports PNG, JPG, JPEG, WebP
        </p>
      </div>
    </div>
  );
}
