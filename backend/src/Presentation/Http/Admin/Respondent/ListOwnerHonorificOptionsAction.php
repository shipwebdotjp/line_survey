<?php

declare(strict_types=1);

namespace App\Presentation\Http\Admin\Respondent;

use App\Application\Admin\Respondent\ListOwnerHonorificOptionsUseCase;
use App\Presentation\Http\JsonResponse;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class ListOwnerHonorificOptionsAction
{
    public function __construct(
        private ListOwnerHonorificOptionsUseCase $useCase
    ) {
    }

    public function __invoke(Request $request, Response $response): Response
    {
        $owner = $request->getAttribute('owner_user');
        $options = $this->useCase->execute((int)$owner['id']);

        return JsonResponse::withData($response, ['options' => $options]);
    }
}
