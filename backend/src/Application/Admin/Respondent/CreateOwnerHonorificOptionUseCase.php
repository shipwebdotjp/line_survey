<?php

declare(strict_types=1);

namespace App\Application\Admin\Respondent;

use App\Infrastructure\Database\OwnerHonorificOptionRepository;
use InvalidArgumentException;

final class CreateOwnerHonorificOptionUseCase
{
    public function __construct(
        private OwnerHonorificOptionRepository $repository
    ) {
    }

    public function execute(int $ownerUserId, array $data): int
    {
        $honorific = trim($data['honorific'] ?? '');
        if ($honorific === '') {
            throw new InvalidArgumentException('Honorific cannot be blank');
        }

        if (mb_strlen($honorific) > 50) {
            throw new InvalidArgumentException('Honorific must be 50 characters or less');
        }

        if ($this->repository->exists($ownerUserId, $honorific)) {
            throw new InvalidArgumentException('Honorific already exists');
        }

        return $this->repository->save([
            'owner_user_id' => $ownerUserId,
            'honorific' => $honorific,
            'sort_order' => (int)($data['sort_order'] ?? 0),
        ]);
    }
}
