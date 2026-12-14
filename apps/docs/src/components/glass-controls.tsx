import {useState} from "react";
import {Input, InputArea} from "@rixl/ui/input";
import {InputGroup, InputGroupAddon, InputGroupInput} from "@rixl/ui/input-group";
import {InputOTP, InputOTPGroup, InputOTPSlot} from "@rixl/ui/input-otp";
import {Select, SelectTrigger, SelectValue, SelectContent, SelectItem} from "@rixl/ui/select";
import {Checkbox} from "@rixl/ui/checkbox";
import {RadioGroup, RadioGroupItem} from "@rixl/ui/radio-group";
import {Switch} from "@rixl/ui/switch";
import {Slider} from "@rixl/ui/slider";
import {Progress} from "@rixl/ui/progress";
import {CopyBlock} from "@rixl/ui/copy-block";
import {Pagination} from "@rixl/ui/pagination";

export function GlassControls() {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(25);
  const [email, setEmail] = useState("studio");
  return (
    <section aria-label="Glass controls" className="@container grid min-w-0 gap-7">
      <div className="grid min-w-0 gap-7 @2xl:grid-cols-2 @2xl:gap-10">
        <div className="grid min-w-0 content-start gap-5">
          <Input label="Workspace" defaultValue="Studio" />
          <InputGroup label="Website">
            <InputGroupAddon>https://</InputGroupAddon>
            <InputGroupInput defaultValue="example.com" />
          </InputGroup>
          <Select label="Region" defaultValue="Europe">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Europe">Europe</SelectItem>
              <SelectItem value="Asia Pacific">Asia Pacific</SelectItem>
              <SelectItem value="North America">North America</SelectItem>
            </SelectContent>
          </Select>
          <InputArea label="Notes" placeholder="Add a description" />
          <InputOTP aria-label="Code" maxLength={6} defaultValue="218">
            <InputOTPGroup>
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <InputOTPSlot key={index} index={index} />
              ))}
            </InputOTPGroup>
          </InputOTP>
          <CopyBlock title="Endpoint" text="https://example.com/studio/library/collections/summer-portraits" />
        </div>
        <div className="grid min-w-0 content-start gap-5">
          <Switch label="Notifications" defaultChecked />
          <Switch label="Autoplay" />
          <Checkbox label="Email updates" defaultChecked />
          <Checkbox label="Weekly summary" />
          <RadioGroup legend="Visibility" orientation="horizontal" defaultValue="public">
            <RadioGroupItem value="public" label="Public" />
            <RadioGroupItem value="private" label="Private" />
          </RadioGroup>
          <Slider label="Volume" showValue defaultValue={65} />
          <Progress label="Storage" value={40} />
          <Input
            label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={email.includes("@") ? undefined : "Enter a valid email address."}
          />
        </div>
      </div>

      <Pagination page={page} setPage={setPage} perPage={size} setPerPage={setSize} totalCount={500} />
    </section>
  );
}
