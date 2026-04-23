import { ArticleService } from '@/article/article.service';
import { CreateArticleDto } from '@/article/dto/createArticle.dto';
import { UpdateArticleDTo } from '@/article/dto/updateArticle.dto';
import { IArticleResponse } from '@/article/types/articleReponse.interface';
import { IArticlesReponse } from '@/article/types/articlesResponse.inteface';
import { User } from '@/user/decoratos/user.decorator';
import { AuthGuard } from '@/user/guards/auth.guards';
import { UserEntity } from '@/user/user.entity';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';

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

  @Get('feed')
  @UseGuards(AuthGuard)
  async getUserFeed(@User('id') currentUserId: number, @Query() query: any) {
    return await this.articleService.getFeed(currentUserId, query);
  }

  @Get(':slug')
  @UseGuards(AuthGuard)
  async getArticle(@Param('slug') slug: string): Promise<IArticleResponse> {
    const article = await this.articleService.getSingleArticle(slug);

    return this.articleService.generateArticleResponse(article);
  }

  @Delete(':slug')
  async deleteArticle(
    @Param('slug') slug: string,
    @User('id') currentUserId: number,
  ) {
    return await this.articleService.deleteArticle(slug, currentUserId);
  }

  @Put(':slug')
  @UseGuards(AuthGuard)
  async updateArticle(
    @Param('slug') slug: string,
    @User('id') currentUserId: number,
    @Body('article') updateArticleDto: UpdateArticleDTo,
  ): Promise<IArticleResponse> {
    const updatedArticle = await this.articleService.updateArticle(
      slug,
      currentUserId,
      updateArticleDto,
    );

    return this.articleService.generateArticleResponse(updatedArticle);
  }

  @Get()
  async findAll(
    @User('id') currentUserId: number,
    @Query() query: any,
  ): Promise<IArticlesReponse> {
    return await this.articleService.findAll(currentUserId, query);
  }

  @Post(':slug/favorite')
  @UseGuards(AuthGuard)
  async addToFavoriteArticle(
    @User('id') currentUserId: number,
    @Param('slug') slug: string,
  ): Promise<IArticleResponse> {
    const article = await this.articleService.addFavoriteArticle(
      currentUserId,
      slug,
    );

    return this.articleService.generateArticleResponse(article);
  }

  @Delete(':slug/delete')
  @UseGuards(AuthGuard)
  async removeArticleFromFavorites(
    @User('id') currentUserId: number,
    @Param('slug') slug: string,
  ): Promise<IArticleResponse> {
    const article = await this.articleService.removeFavoriteArticle(
      currentUserId,
      slug,
    );

    return this.articleService.generateArticleResponse(article);
  }
}
