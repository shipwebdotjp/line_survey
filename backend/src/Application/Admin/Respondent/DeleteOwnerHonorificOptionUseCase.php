<?php

declare(strict_types=1);

namespace App\Application\Admin\Respondent;

use App\Infrastructure\Database\OwnerHonorificOptionRepository;

final class DeleteOwnerHonorificOptionUseCase
{
    public function __construct(
        private OwnerHonorificOptionRepository $repository
    ) {
    }

    public function execute(int $id, int $ownerUserId): bool
    {
        return $this->repository->delete($id, $ownerUserId);
    }
}
