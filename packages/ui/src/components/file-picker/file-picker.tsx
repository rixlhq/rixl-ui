import {useId, useRef, useState, type DragEvent, type ReactNode} from "react";
import {Upload} from "lucide-react";
import {Button} from "../button";
import {cn} from "../../lib/cn";
import {validateFiles, type FileLimits, type FileRejection} from "./validate";

export type FilePickerProps = FileLimits & {
  label: string;
  /** Supplying drop instructions enables the drop zone. */
  dropLabel?: string;
  disabled?: boolean;
  className?: string;
  onFilesChange: (files: File[], rejected: FileRejection[]) => void;
  /** Render localized messages below the picker, or handle rejections in onFilesChange. */
  rejectionMessage?: (rejection: FileRejection) => ReactNode;
};

function useFileDrop(enabled: boolean, disabled: boolean | undefined, pick: (files: FileList) => void) {
  const [active, setActive] = useState(false);
  if (!enabled) return;
  return {
    "data-dragging": (active && !disabled) || undefined,
    onDragOver(event: DragEvent) {
      if (!event.dataTransfer.types.includes("Files")) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = disabled ? "none" : "copy";
      setActive(!disabled);
    },
    onDragLeave(event: DragEvent) {
      if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
      setActive(false);
    },
    onDrop(event: DragEvent) {
      event.preventDefault();
      setActive(false);
      pick(event.dataTransfer.files);
    },
  };
}

function Browse({
  label,
  disabled,
  hint,
  limits,
  pick,
}: Pick<FilePickerProps, "label" | "disabled"> & {hint?: string; limits: FileLimits; pick: (files: FileList) => void}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        hidden
        ref={input}
        type="file"
        accept={limits.accept}
        multiple={limits.multiple}
        disabled={disabled}
        onChange={({currentTarget}) => {
          // Clearing the input also empties its live FileList.
          if (currentTarget.files) pick(currentTarget.files);
          currentTarget.value = "";
        }}
      />
      <Button
        type="button"
        variant="secondary"
        disabled={disabled}
        aria-describedby={hint}
        icon={Upload}
        onClick={() => input.current?.click()}
      >
        {label}
      </Button>
    </>
  );
}

export function FilePicker({label, dropLabel, disabled, className, onFilesChange, rejectionMessage, ...limits}: FilePickerProps) {
  const hint = useId();
  const [failures, setFailures] = useState<FileRejection[]>([]);
  function pick(files: FileList) {
    if (disabled || !files.length) return;
    const {accepted, rejected} = validateFiles(files, limits);
    setFailures(rejectionMessage ? rejected : []);
    onFilesChange(accepted, rejected);
  }
  const drop = useFileDrop(Boolean(dropLabel), disabled, pick);
  return (
    <div data-slot="file-picker" className={cn("min-w-0", className)}>
      <div
        {...drop}
        className={cn(
          dropLabel &&
            "grid justify-items-center gap-3 rounded-lg border border-dashed border-rixl-control-border p-5 text-center data-dragging:border-rixl-primary data-dragging:bg-rixl-primary/10"
        )}
      >
        {dropLabel && (
          <span id={hint} className="text-sm text-rixl-fg-muted">
            {dropLabel}
          </span>
        )}
        <Browse label={label} disabled={disabled} hint={dropLabel ? hint : undefined} limits={limits} pick={pick} />
      </div>
      {rejectionMessage && (
        <output className="block text-sm wrap-anywhere text-rixl-danger not-empty:mt-2">
          {failures.map((failure, index) => (
            <span className="block" key={failure.file.name + ":" + index}>
              {rejectionMessage(failure)}
            </span>
          ))}
        </output>
      )}
    </div>
  );
}
