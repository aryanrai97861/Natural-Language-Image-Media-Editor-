import { Download, Image as ImageIcon, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface ImagePreviewProps {
  originalImage: string | null;
  editedImage: string | null;
  isLoading: boolean;
  error: string | null;
  onDownload: () => void;
}

export function ImagePreview({
  originalImage,
  editedImage,
  isLoading,
  error,
  onDownload,
}: ImagePreviewProps) {
  const hasResult = editedImage || isLoading || error;

  if (!originalImage && !hasResult) {
    return (
      <Card className="h-full min-h-80">
        <CardContent className="h-full flex flex-col items-center justify-center text-center p-8">
          <div className="p-4 rounded-full bg-muted mb-4">
            <ImageIcon className="h-10 w-10 text-muted-foreground" />
          </div>
          <p className="text-lg font-medium text-muted-foreground" data-testid="text-preview-empty">
            Preview will appear here
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Upload an image and apply edits to see the result
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {originalImage && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
                Original
              </span>
            </div>
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <img
                  src={originalImage}
                  alt="Original image"
                  className="w-full h-auto max-h-80 object-contain bg-muted/30"
                  data-testid="img-original"
                />
              </CardContent>
            </Card>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
              Edited
            </span>
            {editedImage && (
              <Button
                variant="outline"
                size="sm"
                onClick={onDownload}
                data-testid="button-download"
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            )}
          </div>
          <Card className={cn("overflow-hidden", !editedImage && "min-h-64")}>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center h-64 bg-muted/30" data-testid="status-loading">
                  <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                  <p className="text-sm font-medium">Processing your image...</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    This may take 15-30 seconds
                  </p>
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center h-64 bg-destructive/5 p-6" data-testid="status-error">
                  <AlertCircle className="h-10 w-10 text-destructive mb-4" />
                  <p className="text-sm font-medium text-destructive text-center" data-testid="text-error-message">
                    {error}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Try again or use a different instruction
                  </p>
                </div>
              ) : editedImage ? (
                <img
                  src={editedImage}
                  alt="Edited image"
                  className="w-full h-auto max-h-80 object-contain bg-muted/30"
                  data-testid="img-edited"
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-64 bg-muted/30" data-testid="status-waiting">
                  <Skeleton className="h-40 w-full max-w-xs rounded-lg" />
                  <p className="text-sm text-muted-foreground mt-4">
                    Waiting for edit...
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
