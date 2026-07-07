<?php

declare(strict_types=1);

namespace Tests\Unit\Application\Respondent;

use App\Application\Respondent\HonorificService;
use App\Infrastructure\Database\OwnerHonorificOptionRepository;
use PHPUnit\Framework\TestCase;

class HonorificServiceTest extends TestCase
{
    private $repository;
    private $service;

    protected function setUp(): void
    {
        $this->repository = $this->createMock(OwnerHonorificOptionRepository::class);
        $this->service = new HonorificService($this->repository);
    }

    public function testResolveForOwnerWithNoCustomOptions(): void
    {
        $this->repository->expects($this->once())
            ->method('findAllByOwner')
            ->with(1)
            ->willReturn([]);

        $result = $this->service->resolveForOwner(1);

        $this->assertEquals(['さん', '様', '先生'], $result);
    }

    public function testResolveForOwnerWithCustomOptions(): void
    {
        $this->repository->expects($this->once())
            ->method('findAllByOwner')
            ->with(1)
            ->willReturn([
                ['honorific' => '教授'],
                ['honorific' => '様'],
            ]);

        $result = $this->service->resolveForOwner(1);

        // Custom exists, so defaults (さん, 先生) are NOT included.
        $this->assertEquals(['教授', '様'], $result);
    }

    public function testIsValid(): void
    {
        $this->repository->method('findAllByOwner')
            ->with(1)
            ->willReturn([['honorific' => '教授']]);

        $this->assertTrue($this->service->isValid(1, '教授'));
        $this->assertFalse($this->service->isValid(1, 'さん')); // Defaults should be invalid if custom exists
        $this->assertTrue($this->service->isValid(1, ''));
        $this->assertTrue($this->service->isValid(1, null));
        $this->assertFalse($this->service->isValid(1, '王様'));
    }
}
