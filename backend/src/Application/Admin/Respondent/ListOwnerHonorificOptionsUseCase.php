<?php

declare(strict_types=1);

namespace App\Application\Admin\Respondent;

use App\Infrastructure\Database\OwnerHonorificOptionRepository;

final class ListOwnerHonorificOptionsUseCase
{
    public function __construct(
        private OwnerHonorificOptionRepository $repository
    ) {
    }

    public function execute(int $ownerUserId): array
    {
        return $this->repository->findAllByOwner($ownerUserId);
    }
}
