import {useState} from "react";
import {FilePicker, type FileRejection} from "@rixl/ui/file-picker";
import type {Example} from "./registry";

export const path = "file-picker";
export const title = "FilePicker";
export const description = "Choose files with a button or drop them into the same picker.";
export const notes =
  "Pass dropLabel to enable dropping. Both paths call onFilesChange with the accepted files and a list of rejections. The picker checks type, then size in bytes, then the accepted count per selection. Use rejectionMessage to display a localized reason. Your app owns the files and uploads.";
function message({file, reason}: FileRejection) {
  const reasons = {type: "Choose a PNG or JPEG.", size: "Exceeds 5 MB.", count: "Choose up to three images."};
  return file.name + " — " + reasons[reason];
}

export function Showcase() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <div className="grid gap-2">
      <FilePicker label="Choose file" onFilesChange={setFiles} />
      <output className="text-sm wrap-anywhere">{files[0]?.name}</output>
    </div>
  );
}

function DropExample() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <div className="grid w-full max-w-md gap-2">
      <FilePicker
        label="Choose images"
        dropLabel="Drop up to three PNG or JPEG images, 5 MB each"
        accept="image/png,image/jpeg"
        multiple
        maxFiles={3}
        maxSize={5000000}
        onFilesChange={setFiles}
        rejectionMessage={message}
      />
      <output className="text-sm wrap-anywhere">{files.map((file) => file.name).join(", ")}</output>
    </div>
  );
}

export const examples: Example[] = [
  {
    id: "drop",
    title: "Drop zone",
    render: DropExample,
    code: `import {useState} from "react";
import {FilePicker} from "@rixl/ui/file-picker";

function Images() {
  const [files, setFiles] = useState<File[]>([]);
  const reasons = {type: "Choose a PNG or JPEG.", size: "Exceeds 5 MB.", count: "Choose up to three images."};
  return <>
    <FilePicker label="Choose images" dropLabel="Drop up to three PNG or JPEG images, 5 MB each"
      accept="image/png,image/jpeg" multiple maxFiles={3} maxSize={5000000}
      onFilesChange={setFiles} rejectionMessage={({file, reason}) => file.name + " — " + reasons[reason]} />
    <output>{files.map(file => file.name).join(", ")}</output>
  </>;
}`,
  },
  {
    id: "single",
    title: "Single file",
    render: Showcase,
    code: `import {useState} from "react";
import {FilePicker} from "@rixl/ui/file-picker";

function Attachment() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <div className="grid gap-2">
      <FilePicker label="Choose file" onFilesChange={setFiles} />
      <output>{files[0]?.name}</output>
    </div>
  );
}`,
  },
];
