import { MigrationInterface, QueryRunner } from "typeorm";

export class SetDefaultValueArticeleTitle1776891972586 implements MigrationInterface {
    name = 'SetDefaultValueArticeleTitle1776891972586'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "articles" ALTER COLUMN "title" SET DEFAULT ''`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "articles" ALTER COLUMN "title" DROP DEFAULT`);
    }

}
