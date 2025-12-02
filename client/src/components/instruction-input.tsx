import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Sparkles } from "lucide-react";
import { PRESET_PROMPTS } from "@shared/schema";

interface InstructionInputProps {
  value: string;
  onChange: (value: string) => void;
  onPresetClick: (instruction: string, model: string) => void;
  disabled?: boolean;
}

export function InstructionInput({
  value,
  onChange,
  onPresetClick,
  disabled = false,
}: InstructionInputProps) {
  return (
    <div className="space-y-4">
      <div className="relative">
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder='Describe how you want to edit your image. For example: "Remove the background", "Make it look like sunset", "Add snow to the scene"...'
          className="min-h-32 resize-none text-base pr-10"
          disabled={disabled}
          data-testid="textarea-instruction"
        />
        {value && !disabled && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={() => onChange("")}
            data-testid="button-clear-instruction"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            Quick Presets
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {PRESET_PROMPTS.map((preset, index) => (
            <Badge
              key={index}
              variant="secondary"
              className="cursor-pointer px-3 py-1.5 text-sm"
              onClick={() => !disabled && onPresetClick(preset.instruction, preset.model)}
              data-testid={`badge-preset-${index}`}
            >
              {preset.label}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}
