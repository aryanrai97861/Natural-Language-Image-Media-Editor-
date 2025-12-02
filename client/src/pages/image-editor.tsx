import { useState, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { Wand2, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/theme-toggle";
import { ImageUploadZone } from "@/components/image-upload-zone";
import { InstructionInput } from "@/components/instruction-input";
import { ModelSelector } from "@/components/model-selector";
import { ImagePreview } from "@/components/image-preview";
import type { ImageEditResponse } from "@shared/schema";

export default function ImageEditor() {
  const { toast } = useToast();
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [instruction, setInstruction] = useState("");
  const [selectedModel, setSelectedModel] = useState("instruct-pix2pix");
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [editedMimeType, setEditedMimeType] = useState<string>("image/png");
  const [error, setError] = useState<string | null>(null);

  const editMutation = useMutation({
    mutationFn: async (formData: FormData): Promise<ImageEditResponse> => {
      const response = await fetch("/api/edit-image", {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to process image");
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success && data.editedImage) {
        setEditedImage(data.editedImage);
        if (data.mimeType) {
          setEditedMimeType(data.mimeType);
        }
        setError(null);
        toast({
          title: "Success!",
          description: "Your image has been edited successfully.",
        });
      } else {
        setError(data.error || "Unknown error occurred");
        toast({
          title: "Error",
          description: data.error || "Failed to edit image",
          variant: "destructive",
        });
      }
    },
    onError: (err: Error) => {
      setError(err.message);
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const handleImageUpload = useCallback((file: File, preview: string) => {
    setUploadedFile(file);
    setPreviewImage(preview);
    setEditedImage(null);
    setError(null);
  }, []);

  const handleClearImage = useCallback(() => {
    setUploadedFile(null);
    setPreviewImage(null);
    setEditedImage(null);
    setError(null);
    setInstruction("");
  }, []);

  const handlePresetClick = useCallback((presetInstruction: string, model: string) => {
    setInstruction(presetInstruction);
    setSelectedModel(model);
  }, []);

  const handleApplyEdit = useCallback(() => {
    if (!uploadedFile || !instruction.trim()) {
      toast({
        title: "Missing Information",
        description: "Please upload an image and enter an instruction.",
        variant: "destructive",
      });
      return;
    }

    setError(null);
    const formData = new FormData();
    formData.append("image", uploadedFile);
    formData.append("instruction", instruction.trim());
    formData.append("model", selectedModel);

    editMutation.mutate(formData);
  }, [uploadedFile, instruction, selectedModel, editMutation, toast]);

  const handleDownload = useCallback(() => {
    if (!editedImage) return;

    const extension = editedMimeType.includes("png") ? "png" : 
                      editedMimeType.includes("jpeg") || editedMimeType.includes("jpg") ? "jpg" : 
                      editedMimeType.includes("webp") ? "webp" : "png";

    const link = document.createElement("a");
    link.href = editedImage;
    link.download = `edited-image-${Date.now()}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Downloaded!",
      description: "Your edited image has been downloaded.",
    });
  }, [editedImage, editedMimeType, toast]);

  const canApplyEdit = uploadedFile && instruction.trim() && !editMutation.isPending;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container max-w-6xl mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <ImageIcon className="h-5 w-5 text-primary" />
            </div>
            <h1 className="text-xl font-bold" data-testid="text-app-title">AI Image Editor</h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="container max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-3" data-testid="text-hero-title">
            Edit Images with Natural Language
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto" data-testid="text-hero-description">
            Upload an image, describe what you want to change, and let AI do the magic.
            Remove backgrounds, change colors, add elements, and more.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <span>1. Upload Your Image</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ImageUploadZone
                  onImageUpload={handleImageUpload}
                  currentImage={previewImage}
                  onClear={handleClearImage}
                  disabled={editMutation.isPending}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <span>2. Choose Model & Describe Edit</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <ModelSelector
                  value={selectedModel}
                  onChange={setSelectedModel}
                  disabled={editMutation.isPending}
                />
                <InstructionInput
                  value={instruction}
                  onChange={setInstruction}
                  onPresetClick={handlePresetClick}
                  disabled={editMutation.isPending}
                />
              </CardContent>
            </Card>

            <Button
              size="lg"
              className="w-full py-6 text-lg"
              onClick={handleApplyEdit}
              disabled={!canApplyEdit}
              data-testid="button-apply-edit"
            >
              {editMutation.isPending ? (
                <>
                  <Wand2 className="h-5 w-5 mr-2 animate-pulse" />
                  Processing...
                </>
              ) : (
                <>
                  <Wand2 className="h-5 w-5 mr-2" />
                  Apply Edit
                </>
              )}
            </Button>
          </div>

          <div>
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">3. Preview & Download</CardTitle>
              </CardHeader>
              <CardContent>
                <ImagePreview
                  originalImage={previewImage}
                  editedImage={editedImage}
                  isLoading={editMutation.isPending}
                  error={error}
                  onDownload={handleDownload}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <footer className="border-t mt-12">
        <div className="container max-w-6xl mx-auto px-4 md:px-6 py-6">
          <p className="text-center text-sm text-muted-foreground" data-testid="text-footer">
            Powered by Hugging Face AI models. Images are processed securely and not stored.
          </p>
        </div>
      </footer>
    </div>
  );
}
