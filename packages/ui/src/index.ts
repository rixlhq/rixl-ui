// Barrel export for convenience.
//
// For best tree-shaking, import from a subpath instead:
//
//   import {Button} from "@rixl/ui/button";
//
// The subpath exports are declared in `package.json#exports` and each
// resolves to a single component's compiled output — the barrel below
// pulls in every component, which is fine for prototyping but not for
// production bundles.
export * from "./components/button";
export * from "./components/button-group";
export * from "./components/label";
export * from "./components/separator";
export * from "./components/badge";
export * from "./components/avatar";
export * from "./components/skeleton";
export * from "./components/progress";
export * from "./components/slider";
export * from "./components/banner";
export * from "./components/field";
export * from "./components/file-picker";
export * from "./components/input";
export * from "./components/input-group";
export * from "./components/checkbox";
export * from "./components/radio-group";
export * from "./components/switch";
export * from "./components/select";
export * from "./components/input-otp";
export * from "./components/tooltip";
export * from "./components/popover";
export * from "./components/dialog";
export * from "./components/dropdown-menu";
export * from "./components/collapsible";
export * from "./components/tabs";
export * from "./components/breadcrumb";
export * from "./components/sidebar";
export * from "./components/card";
export * from "./components/table";
export * from "./components/pagination";
export * from "./components/date-picker";
export * from "./components/copy-block";
export * from "./components/empty";
export * from "./components/toaster";
export * from "./components/locale";
export * from "./components/direction-provider";

/**
 * Shared className utility, re-exported for consumers that want to
 * compose Tailwind classes the same way @rixl/ui does internally
 * (cn).
 */
export {cn} from "./lib/cn";
