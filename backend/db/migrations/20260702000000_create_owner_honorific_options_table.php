<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class CreateOwnerHonorificOptionsTable extends AbstractMigration
{
    public function up(): void
    {
        $table = $this->table('owner_honorific_options', ['signed' => false]);
        $table->addColumn('owner_user_id', 'integer', ['signed' => false])
              ->addColumn('honorific', 'string', ['limit' => 50])
              ->addColumn('sort_order', 'integer', ['default' => 0])
              ->addColumn('created_at', 'datetime')
              ->addColumn('updated_at', 'datetime')
              ->addIndex(['owner_user_id', 'honorific'], ['unique' => true])
              ->addIndex(['owner_user_id', 'sort_order'])
              ->addForeignKey('owner_user_id', 'users', 'id', ['delete' => 'CASCADE', 'update' => 'CASCADE'])
              ->create();
    }

    public function down(): void
    {
        $this->table('owner_honorific_options')->drop()->update();
    }
}
