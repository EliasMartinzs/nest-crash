import { Article } from '@/article/types/article.type';

export interface IArticlesReponse {
  articles: Article[];
  articlesCount: number;
}
