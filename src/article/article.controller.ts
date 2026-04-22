import { ArticleService } from '@/article/article.service';
import { CreateArticleDto } from '@/article/dto/createArticleDto';
import { IArticleResponse } from '@/article/types/articlesReponse.interface';
import { User } from '@/user/decoratos/user.decorator';
import { AuthGuard } from '@/user/guards/auth.guards';
import { UserEntity } from '@/user/user.entity';
import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';

@Controller('articles')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  @Post()
  @UseGuards(AuthGuard)
  async createArticle(
    @User() user: UserEntity,
    @Body('article') createArticleDto: CreateArticleDto,
  ): Promise<IArticleResponse> {
    const newArticle = await this.articleService.createArticle(
      user,
      createArticleDto,
    );

    return this.articleService.generateArticleResponse(newArticle);
  }

  @Get(':slug')
  async getArticle(@Param('slug') slug: string): Promise<IArticleResponse> {
    const article = await this.articleService.getSingleArticle(slug);

    return this.articleService.generateArticleResponse(article);
  }
}
