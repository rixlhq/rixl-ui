import {afterEach, expect, it, vi} from "vitest";
import {render, cleanup, fireEvent} from "@testing-library/react";
import {userEvent} from "vitest/browser";
import {axeViolations} from "../../../../test/a11y";
import {FilePicker} from "../index";

afterEach(cleanup);

function transfer() {
  const data = new DataTransfer();
  data.items.add(new File(["a"], "ignore.txt", {type: "text/plain"}));
  data.items.add(new File(["a"], "Photo.PNG"));
  data.items.add(new File(["12345"], "large.jpg", {type: "image/jpeg"}));
  data.items.add(new File(["1234"], "photo.webp", {type: "image/webp"}));
  data.items.add(new File(["x"], "extra.jpg", {type: "image/jpeg"}));
  return data;
}

it("uses identical type, size and count validation on drops and repeated native selections", async () => {
  const change = vi.fn();
  const {getByRole, container} = render(
    <FilePicker
      label="Browse"
      dropLabel="Drop images"
      accept="image/*, .png"
      multiple
      maxFiles={2}
      maxSize={4}
      onFilesChange={change}
      rejectionMessage={({file, reason}) => file.name + " " + reason}
    />
  );
  const button = getByRole("button", {name: "Browse"});
  expect(button).toHaveAccessibleDescription("Drop images");
  const input = container.querySelector("input")!;
  const data = transfer();
  fireEvent(button, new DragEvent("dragover", {bubbles: true, dataTransfer: data}));
  fireEvent(button, new DragEvent("drop", {bubbles: true, dataTransfer: data}));
  const [text, png, large, webp, extra] = data.files;
  const failures = [
    {file: text, reason: "type"},
    {file: large, reason: "size"},
    {file: extra, reason: "count"},
  ];
  expect(change).toHaveBeenCalledWith([png, webp], failures);
  expect(getByRole("status")).toHaveTextContent("large.jpg size");
  for (let i = 0; i < 2; i++) {
    input.files = transfer().files;
    fireEvent.change(input);
    expect(input.value).toBe("");
    expect(change).toHaveBeenLastCalledWith([png, webp], failures);
  }
  expect(change).toHaveBeenCalledTimes(3);
  expect(await axeViolations(container)).toEqual([]);
});

it("opens the chooser from the keyboard and limits single selection to one valid file", async () => {
  const change = vi.fn();
  const {getByRole, container} = render(<FilePicker label="Choose" accept="image/jpeg" onFilesChange={change} />);
  const input = container.querySelector("input")!;
  const click = vi.spyOn(input, "click").mockImplementation(() => {});
  getByRole("button").focus();
  await userEvent.keyboard("{Enter}");
  expect(click).toHaveBeenCalledOnce();
  const data = transfer();
  const first = data.files[2];
  input.files = data.files;
  fireEvent.change(input);
  expect(change.mock.calls[0]?.[0]).toEqual([first]);
  expect(change.mock.calls[0]?.[1].at(-1).reason).toBe("count");
});

it("ignores disabled drops and non-file drags", () => {
  const change = vi.fn();
  const {getByRole, rerender} = render(<FilePicker label="Choose" disabled dropLabel="Drop" onFilesChange={change} />);
  const button = getByRole("button");
  expect(button).toBeDisabled();
  fireEvent(button, new DragEvent("drop", {bubbles: true, dataTransfer: transfer()}));
  rerender(<FilePicker label="Choose" dropLabel="Drop" onFilesChange={change} />);
  fireEvent.drop(button, {dataTransfer: new DataTransfer()});
  expect(change).not.toHaveBeenCalled();
});
