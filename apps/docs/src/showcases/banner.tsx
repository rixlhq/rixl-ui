import {Banner, BannerDescription, BannerTitle} from "@rixl/ui/banner";
import type {Example} from "./registry";

export const path = "banner";
export const title = "Banner";
export const description = "Draw attention to a status, warning, or important message.";
export const notes =
  'Use Banner for a message that stays on the page. Use Toaster for a temporary notification. A static Banner has no default role. Set role="alert" for urgent updates or role="status" for polite announcements.';

export function Showcase() {
  return (
    <Banner>
      <InfoIcon />
      <BannerTitle>New release available</BannerTitle>
      <BannerDescription>v2.3.0 is ready to install.</BannerDescription>
    </Banner>
  );
}

const VARIANTS = ["default", "success", "warning", "destructive"] as const;

const BANNER_COPY: Record<(typeof VARIANTS)[number], {title: string; description: string; icon: () => React.JSX.Element}> = {
  default: {
    title: "New release available",
    description: "v2.3.0 is ready to install. It includes performance improvements and bug fixes.",
    icon: InfoIcon,
  },
  success: {
    title: "Deployment succeeded",
    description: "Production environment is live on edge nodes across 34 regions.",
    icon: CheckCircleIcon,
  },
  warning: {
    title: "Storage at 85% capacity",
    description: "Your media bucket is approaching its plan limit. Upgrade to avoid throttling.",
    icon: WarningIcon,
  },
  destructive: {
    title: "Payment failed",
    description: "Your card was declined. Update your payment method and try again.",
    icon: XCircleIcon,
  },
};

function RoleExample() {
  return (
    <div className="grid max-w-xl gap-3">
      <Banner variant="destructive" role="alert">
        <XCircleIcon />
        <BannerTitle>Upload failed</BannerTitle>
        <BannerDescription>The file is larger than 10 MB. Announced immediately.</BannerDescription>
      </Banner>
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- Banner renders a div; the role is what this example shows */}
      <Banner variant="success" role="status">
        <CheckCircleIcon />
        <BannerTitle>Draft saved</BannerTitle>
        <BannerDescription>Announced politely, after the current speech.</BannerDescription>
      </Banner>
    </div>
  );
}

function AllVariantsExample() {
  return (
    <div className="grid max-w-xl gap-3">
      {VARIANTS.map((variant) => {
        const copy = BANNER_COPY[variant];
        const Icon = copy.icon;
        return (
          <Banner key={variant} variant={variant}>
            <Icon />
            <BannerTitle>{copy.title}</BannerTitle>
            <BannerDescription>{copy.description}</BannerDescription>
          </Banner>
        );
      })}
    </div>
  );
}

export const examples: Example[] = [
  {
    id: "variants",
    title: "Variants",
    description: "Default, success, warning, and destructive status banners.",
    render: AllVariantsExample,
    code: `<Banner variant="success">
  <CheckCircleIcon />
  <BannerTitle>Deployment succeeded</BannerTitle>
  <BannerDescription>Production environment is live.</BannerDescription>
</Banner>`,
  },
  {
    id: "role",
    title: "Announcing a message",
    description:
      'No role by default, so a banner on the page at load is not announced. Pass role="alert" for an urgent message that appears after load, role="status" for a polite one.',
    render: RoleExample,
    code: `<Banner variant="destructive" role="alert">
  <XCircleIcon />
  <BannerTitle>Upload failed</BannerTitle>
  <BannerDescription>The file is larger than 10 MB.</BannerDescription>
</Banner>

<Banner variant="success" role="status">
  <CheckCircleIcon />
  <BannerTitle>Draft saved</BannerTitle>
</Banner>`,
  },
];

function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  );
}

function XCircleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="m15 9-6 6M9 9l6 6" />
    </svg>
  );
}
