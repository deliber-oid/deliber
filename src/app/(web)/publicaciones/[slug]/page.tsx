import { articles } from "@/config/library";
import { ArticlePage, articleMetadata } from "@/components/web/pages/article-page";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props) {
  return articleMetadata("es", (await params).slug);
}

export default async function ArticuloPage({ params }: Props) {
  return <ArticlePage lang="es" slug={(await params).slug} />;
}
