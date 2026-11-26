import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class CreateImageAssetsTable1783546970328 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'image_assets',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'uuid',
          },
          {
            name: 'hash',
            type: 'varchar',
            length: '255',
            isUnique: true,
          },
          {
            name: 'original_name',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'mime_type',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'size_bytes',
            type: 'int',
          },
          {
            name: 'width',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'height',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'provider',
            type: 'varchar',
            length: '50',
          },
          {
            name: 'primary_url',
            type: 'text',
          },
          {
            name: 'thumbnail_url',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'medium_url',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'large_url',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'image_format',
            type: 'varchar',
            length: '20',
            default: "'webp'",
          },
          {
            name: 'metadata',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'usage_count',
            type: 'int',
            default: 0,
          },
          {
            name: 'created_at',
            type: 'timestamptz',
            default: 'now()',
          },
          {
            name: 'updated_at',
            type: 'timestamptz',
            default: 'now()',
          },
          {
            name: 'deleted_at',
            type: 'timestamptz',
            isNullable: true,
          },
        ],
      }),
      true
    );

    await queryRunner.createIndex(
      'image_assets',
      new TableIndex({
        name: 'IDX_IMAGE_ASSETS_HASH',
        columnNames: ['hash'],
        isUnique: true,
      })
    );

    await queryRunner.createIndex(
      'image_assets',
      new TableIndex({
        name: 'IDX_IMAGE_ASSETS_PROVIDER',
        columnNames: ['provider'],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex('image_assets', 'IDX_IMAGE_ASSETS_PROVIDER');
    await queryRunner.dropIndex('image_assets', 'IDX_IMAGE_ASSETS_HASH');
    await queryRunner.dropTable('image_assets');
  }
}
