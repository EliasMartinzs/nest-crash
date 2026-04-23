import { ArticleEntity } from '@/article/article.entity';
import { CreateArticleDto } from '@/article/dto/createArticle.dto';
import { UpdateArticleDTo } from '@/article/dto/updateArticle.dto';
import { IArticleResponse } from '@/article/types/articleReponse.interface';
import { IArticlesReponse } from '@/article/types/articlesResponse.inteface';
import { FollowEntity } from '@/profile/follow.entity';
import { UserEntity } from '@/user/user.entity';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import slugify from 'slugify';
import { DeleteResult, Repository } from 'typeorm';

@Injectable()
export class ArticleService {
  constructor(
    @InjectRepository(ArticleEntity)
    private readonly articleRepository: Repository<ArticleEntity>,

    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,

    @InjectRepository(FollowEntity)
    private readonly followRepository: Repository<FollowEntity>,
  ) {}

  async findAll(currentUserId: number, query: any): Promise<IArticlesReponse> {
    const queryBuilder = this.articleRepository
      .createQueryBuilder('articles')
      .leftJoinAndSelect('articles.author', 'author');

    if (query.tag) {
      queryBuilder.andWhere('articles.tagList LIKE :tag', {
        tag: `%${query.tag}%`,
      });
    }

    if (query.author) {
      queryBuilder.andWhere('author.username = :username', {
        username: query.author,
      });
    }

    if (query.favorited) {
      const author = await this.userRepository.findOne({
        where: {
          username: query.favorited,
        },
        relations: ['favorites'],
      });

      if (!author || author.favorites.length === 0) {
        return {
          articles: [],
          articlesCount: 0,
        };
      }

      const favoritedIds = author.favorites.map((fav) => fav.id);

      queryBuilder.andWhere('articles.id IN (:...ids)', { ids: favoritedIds });
    }

    queryBuilder.orderBy('articles.createdAt', 'DESC');

    const articlesCount = await queryBuilder.clone().getCount();

    const limit = Number(query.limit) || 10;
    const offset = Number(query.offset) || 0;

    queryBuilder.limit(limit);
    queryBuilder.offset(offset);

    const articles = await queryBuilder.getMany();

    let userFavoresIds: number[] = [];

    if (currentUserId) {
      const currentUser = await this.userRepository.findOne({
        where: {
          id: currentUserId,
        },
        relations: ['favorites'],
      });

      if (currentUser) {
        userFavoresIds = currentUser
          ? currentUser.favorites.map((art) => art.id)
          : [];
      }
    }

    const articlesWithFavorited = articles.map((article) => {
      const favorited = userFavoresIds.includes(article.id);

      return { ...article, favorited };
    });

    return {
      articles: articlesWithFavorited,
      articlesCount,
    };
  }

  async getFeed(currentUserId: number, query: any): Promise<IArticlesReponse> {
    const follows = await this.followRepository.find({
      where: {
        followerId: currentUserId,
      },
    });

    const followingIds = follows.map((user) => user.followingId);

    if (!follows.length) {
      return { articles: [], articlesCount: 0 };
    }

    const queryBuilder = this.articleRepository
      .createQueryBuilder('articles')
      .leftJoinAndSelect('articles.author', 'author');

    queryBuilder.andWhere('articles.authorId in (:...followingIds)', {
      followingIds,
    });

    const articlesCount = await queryBuilder.getCount();

    if (query.offset) {
      queryBuilder.offset(query.offset);
    }

    if (query.limit) {
      queryBuilder.limit(query.limit);
    }

    const articles = await queryBuilder.getMany();

    return { articles, articlesCount };
  }

  async createArticle(user: UserEntity, createArticleDto: CreateArticleDto) {
    const article = new ArticleEntity();
    Object.assign(article, createArticleDto);

    if (!article.tagList) {
      article.tagList = [];
    }

    article.slug = this.generateSlug(article.title);
    article.author = user;
    return this.articleRepository.save(article);
  }

  async addFavoriteArticle(
    currentUserId: number,
    slug: string,
  ): Promise<ArticleEntity> {
    const user = await this.userRepository.findOne({
      where: { id: currentUserId },
      relations: ['favorites'],
    });

    if (!user) {
      throw new HttpException(
        `No user found with ${currentUserId}`,
        HttpStatus.NOT_FOUND,
      );
    }

    const article = await this.findBySlug(slug);

    const isAlreadyFavorite = user.favorites.some(
      (fav) => fav.id === article.id,
    );

    if (!isAlreadyFavorite) {
      user.favorites.push(article);
      article.favoritesCount++;

      await this.userRepository.save(user);
      await this.articleRepository.save(article);
    }

    return article;
  }

  async removeFavoriteArticle(
    currentUserId: number,
    slug: string,
  ): Promise<ArticleEntity> {
    const user = await this.userRepository.findOne({
      where: { id: currentUserId },
      relations: ['favorites'],
    });

    if (!user) {
      throw new HttpException(
        `No user found with ${currentUserId}`,
        HttpStatus.NOT_FOUND,
      );
    }

    const article = await this.findBySlug(slug);

    const index = user.favorites.findIndex((fav) => fav.id === article.id);

    if (index !== -1) {
      user.favorites.splice(index, 1);

      if (article.favoritesCount > 0) {
        article.favoritesCount--;
      }

      await this.userRepository.save(user);
      await this.articleRepository.save(article);
    }

    return article;
  }

  async getSingleArticle(slug: string): Promise<ArticleEntity> {
    const article = await this.findBySlug(slug);

    return article;
  }

  async deleteArticle(
    slug: string,
    currentUserId: number,
  ): Promise<DeleteResult> {
    const article = await this.findBySlug(slug);

    if (article.author.id !== currentUserId) {
      throw new HttpException('You are not an author', HttpStatus.FORBIDDEN);
    }

    return await this.articleRepository.delete({ slug });
  }

  async updateArticle(
    slug: string,
    currentUseId: number,
    updateArticleDto: UpdateArticleDTo,
  ): Promise<ArticleEntity> {
    const article = await this.findBySlug(slug);

    if (article.author.id !== currentUseId) {
      throw new HttpException('You are not an author!', HttpStatus.FORBIDDEN);
    }

    if (updateArticleDto.title) {
      article.slug = this.generateSlug(updateArticleDto.title);
    }

    Object.assign(article, updateArticleDto);

    return await this.articleRepository.save(article);
  }

  async findBySlug(slug: string): Promise<ArticleEntity> {
    const article = await this.articleRepository.findOne({
      where: {
        slug,
      },
    });

    if (!article) {
      throw new HttpException(
        'Article is not foun with this slug',
        HttpStatus.NOT_FOUND,
      );
    }

    return article;
  }

  generateSlug(title: string): string {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2);
    return `${slugify(title, { lower: true })}-${id}`;
  }

  generateArticleResponse(article: ArticleEntity): IArticleResponse {
    return {
      article,
    };
  }
}
