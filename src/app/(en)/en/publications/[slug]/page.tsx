import { articlesEn } from "@/config/library";
import { ArticlePage, articleMetadata } from "@/components/web/pages/article-page";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return articlesEn.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props) {
  return articleMetadata("en", (await params).slug);
}

export default async function ArticleEnPage({ params }: Props) {
  return <ArticlePage lang="en" slug={(await params).slug} />;
}
