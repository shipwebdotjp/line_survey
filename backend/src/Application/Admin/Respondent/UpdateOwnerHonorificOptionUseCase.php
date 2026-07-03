<?php

declare(strict_types=1);

namespace App\Application\Admin\Respondent;

use App\Infrastructure\Database\OwnerHonorificOptionRepository;
use InvalidArgumentException;

final class UpdateOwnerHonorificOptionUseCase
{
    public function __construct(
        private OwnerHonorificOptionRepository $repository
    ) {
    }

    public function execute(int $id, int $ownerUserId, array $data): bool
    {
        $option = $this->repository->findById($id, $ownerUserId);
        if (!$option) {
            return false;
        }

        $updateData = [];
        if (isset($data['honorific'])) {
            $honorific = trim($data['honorific']);
            if ($honorific === '') {
                throw new InvalidArgumentException('Honorific cannot be blank');
            }
            if (mb_strlen($honorific) > 50) {
                throw new InvalidArgumentException('Honorific must be 50 characters or less');
            }
            if ($this->repository->exists($ownerUserId, $honorific, $id)) {
                throw new InvalidArgumentException('Honorific already exists');
            }
            $updateData['honorific'] = $honorific;
        }

        if (isset($data['sort_order'])) {
            $updateData['sort_order'] = (int)$data['sort_order'];
        }

        if (empty($updateData)) {
            return true;
        }

        return $this->repository->update($id, $ownerUserId, $updateData);
    }
}
