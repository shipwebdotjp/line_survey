<?php

declare(strict_types=1);

namespace App\Application\Respondent;

use App\Infrastructure\Database\OwnerHonorificOptionRepository;

final class HonorificService
{
    public const DEFAULT_HONORIFICS = ['さん', '様', '先生'];

    public function __construct(
        private OwnerHonorificOptionRepository $repository
    ) {
    }

    /**
     * Resolve effective honorifics for an owner.
     * Order: Owner-defined first, then built-in defaults. Deduped.
     *
     * @param int $ownerUserId
     * @return string[]
     */
    public function resolveForOwner(int $ownerUserId): array
    {
        $options = $this->repository->findAllByOwner($ownerUserId);
        $ownerHonorifics = array_map(fn($opt) => $opt['honorific'], $options);

        $combined = array_merge($ownerHonorifics, self::DEFAULT_HONORIFICS);
        return array_values(array_unique($combined));
    }

    /**
     * Validate if a honorific is valid for an owner.
     * Blank honorific is always allowed.
     *
     * @param int $ownerUserId
     * @param string|null $honorific
     * @return bool
     */
    public function isValid(int $ownerUserId, ?string $honorific): bool
    {
        if ($honorific === null || $honorific === '') {
            return true;
        }

        $validOptions = $this->resolveForOwner($ownerUserId);
        return in_array($honorific, $validOptions, true);
    }
}
