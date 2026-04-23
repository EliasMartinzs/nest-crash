import { ArticleEntity } from '@/article/article.entity';

export interface IArticlesReponse {
  articles: ArticleEntity[];
  articlesCount: number;
}
