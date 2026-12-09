import { ArrowLink, PageHero } from "@/components/web/ui";

export default function EnglishNotFound() {
  return (
    <PageHero
      eyebrow="Not found"
      title="This page does not exist"
      subtitle="The link may be out of date. You can go back to the home page or read our publications."
      motif="votes"
    >
      <ArrowLink href="/en">Go to the home page</ArrowLink>
      <ArrowLink href="/en/publications" tone="line">
        Read publications
      </ArrowLink>
    </PageHero>
  );
}
