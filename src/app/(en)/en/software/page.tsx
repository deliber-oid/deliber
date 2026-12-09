import { SoftwarePage, softwareMetadata } from "@/components/web/pages/software-page";

export const metadata = softwareMetadata("en");

export default function DeliberEnPage() {
  return <SoftwarePage lang="en" />;
}
