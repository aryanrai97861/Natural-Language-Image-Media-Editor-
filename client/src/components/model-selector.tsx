import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { SUPPORTED_MODELS } from "@shared/schema";
import { Wand2 } from "lucide-react";

interface ModelSelectorProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function ModelSelector({ value, onChange, disabled = false }: ModelSelectorProps) {
  const selectedModel = SUPPORTED_MODELS.find((m) => m.id === value);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Wand2 className="h-4 w-4 text-muted-foreground" />
        <Label className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          AI Model
        </Label>
      </div>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger className="w-full" data-testid="select-model-trigger">
          <SelectValue placeholder="Select a model" />
        </SelectTrigger>
        <SelectContent>
          {SUPPORTED_MODELS.map((model) => (
            <SelectItem key={model.id} value={model.id} data-testid={`select-model-${model.id}`}>
              <div className="flex flex-col items-start">
                <span className="font-medium">{model.name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {selectedModel && (
        <p className="text-sm text-muted-foreground">
          {selectedModel.description}
        </p>
      )}
    </div>
  );
}
