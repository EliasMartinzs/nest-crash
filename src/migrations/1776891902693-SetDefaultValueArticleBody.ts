import { MigrationInterface, QueryRunner } from "typeorm";

export class SetDefaultValueArticleBody1776891902693 implements MigrationInterface {
    name = 'SetDefaultValueArticleBody1776891902693'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "articles" ALTER COLUMN "body" SET DEFAULT ''`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "articles" ALTER COLUMN "body" DROP DEFAULT`);
    }

}
