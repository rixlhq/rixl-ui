import {array, assert, boolean, constantFrom, integer, property, record, string} from "fast-check";
import {describe, expect, it} from "vitest";
import {validateFiles} from "../validate";

function file(name: string, size: number, type = "") {
  return new File([new Uint8Array(size)], name, {type});
}

function fileList(files: File[]): FileList {
  // validateFiles only iterates the input; an array is the smallest fixture with that behavior.
  return files as unknown as FileList;
}

describe("validateFiles", () => {
  it("accepts exact MIME types case-insensitively", () => {
    const image = file("photo.jpg", 1, "image/jpeg");
    const text = file("notes.txt", 1, "text/plain");

    const result = validateFiles(fileList([image, text]), {accept: "IMAGE/JPEG"});

    expect(result).toEqual({accepted: [image], rejected: [{file: text, reason: "type"}]});
  });

  it("accepts extensions by suffix case-insensitively", () => {
    const image = file("Photo.PNG", 1);
    const renamed = file("png.txt", 1);

    const result = validateFiles(fileList([image, renamed]), {accept: ".png"});

    expect(result).toEqual({accepted: [image], rejected: [{file: renamed, reason: "type"}]});
  });

  it("accepts a wildcard MIME family without accepting other types", () => {
    const image = file("photo.webp", 1, "image/webp");
    const text = file("notes.txt", 1, "text/plain");

    const result = validateFiles(fileList([image, text]), {accept: "image/*"});

    expect(result).toEqual({accepted: [image], rejected: [{file: text, reason: "type"}]});
  });

  it("does not treat an exact MIME type as a prefix wildcard", () => {
    const shorter = file("shorter.jpg", 1, "image/jpe");
    const longer = file("longer.jpg", 1, "image/jpegx");

    const result = validateFiles(fileList([shorter, longer]), {accept: "image/jpeg", multiple: true});

    expect(result).toEqual({
      accepted: [],
      rejected: [
        {file: shorter, reason: "type"},
        {file: longer, reason: "type"},
      ],
    });
  });

  it("requires the slash in a wildcard MIME family", () => {
    const concatenated = file("photo.jpg", 1, "imagejpeg");

    const result = validateFiles(fileList([concatenated]), {accept: "image/*"});

    expect(result).toEqual({accepted: [], rejected: [{file: concatenated, reason: "type"}]});
  });

  it("trims comma-separated accept entries and ignores blanks", () => {
    const image = file("photo.jpg", 1, "image/jpeg");
    const png = file("icon.png", 1);
    const text = file("notes.txt", 1, "text/plain");

    const result = validateFiles(fileList([image, png, text]), {accept: " image/*, , .png ", multiple: true});

    expect(result.accepted).toEqual([image, png]);
    expect(result.rejected).toEqual([{file: text, reason: "type"}]);
  });

  it("accepts every file when accept is empty", () => {
    const image = file("photo.jpg", 1, "image/jpeg");
    const text = file("notes.txt", 1, "text/plain");

    expect(validateFiles(fileList([image, text]), {multiple: true})).toEqual({accepted: [image, text], rejected: []});
  });

  it("accepts a file at maxSize and rejects only larger files", () => {
    const exact = file("exact.jpg", 4, "image/jpeg");
    const larger = file("larger.jpg", 5, "image/jpeg");

    const result = validateFiles(fileList([exact, larger]), {maxSize: 4});

    expect(result).toEqual({accepted: [exact], rejected: [{file: larger, reason: "size"}]});
  });

  it("reports type before size and size before count", () => {
    const wrongAndLarge = file("wrong.txt", 5, "text/plain");
    const valid = file("valid.jpg", 1, "image/jpeg");
    const largeAndCount = file("large.jpg", 5, "image/jpeg");
    const extra = file("extra.jpg", 1, "image/jpeg");

    const result = validateFiles(fileList([wrongAndLarge, valid, largeAndCount, extra]), {
      accept: "image/*",
      multiple: true,
      maxFiles: 1,
      maxSize: 4,
    });

    expect(result).toEqual({
      accepted: [valid],
      rejected: [
        {file: wrongAndLarge, reason: "type"},
        {file: largeAndCount, reason: "size"},
        {file: extra, reason: "count"},
      ],
    });
  });

  it("limits a single-file picker to the first accepted file", () => {
    const first = file("first.jpg", 1, "image/jpeg");
    const second = file("second.jpg", 1, "image/jpeg");

    const result = validateFiles(fileList([first, second]), {maxFiles: 10});

    expect(result).toEqual({accepted: [first], rejected: [{file: second, reason: "count"}]});
  });

  it("floors a fractional maxFiles limit", () => {
    const files = [file("one.jpg", 1, "image/jpeg"), file("two.jpg", 1, "image/jpeg"), file("three.jpg", 1, "image/jpeg")];

    const result = validateFiles(fileList(files), {multiple: true, maxFiles: 2.9});

    expect(result).toEqual({accepted: files.slice(0, 2), rejected: [{file: files[2], reason: "count"}]});
  });

  it("[property] partitions every selection without dropping a file", () => {
    const fileSpec = record({
      name: string({minLength: 1, maxLength: 20}),
      type: constantFrom("", "text/plain", "image/jpeg", "image/webp", "application/pdf"),
      size: integer({min: 0, max: 20}),
    });

    assert(
      property(
        array(fileSpec, {maxLength: 6}),
        boolean(),
        integer({min: 0, max: 20}),
        integer({min: 0, max: 4}),
        (specs, multiple, maxSize, maxFiles) => {
          const files = specs.map(({name, type, size}) => file(name, size, type));
          const result = validateFiles(fileList(files), {accept: "image/*,.png,text/plain", multiple, maxSize, maxFiles});
          const partitioned = [...result.accepted, ...result.rejected.map(({file: rejected}) => rejected)];

          expect(partitioned).toHaveLength(files.length);
          for (const input of files) {
            expect(partitioned.filter((output) => output === input)).toHaveLength(1);
          }
        }
      )
    );
  });
});
