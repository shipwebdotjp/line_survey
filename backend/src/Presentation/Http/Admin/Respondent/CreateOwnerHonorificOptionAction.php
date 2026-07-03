<?php

declare(strict_types=1);

namespace App\Presentation\Http\Admin\Respondent;

use App\Application\Admin\Respondent\CreateOwnerHonorificOptionUseCase;
use App\Presentation\Http\JsonResponse;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class CreateOwnerHonorificOptionAction
{
    public function __construct(
        private CreateOwnerHonorificOptionUseCase $useCase
    ) {
    }

    public function __invoke(Request $request, Response $response): Response
    {
        $owner = $request->getAttribute('owner_user');
        $params = $request->getParsedBody();

        try {
            $id = $this->useCase->execute((int)$owner['id'], $params);
            return JsonResponse::withData($response, ['id' => $id], 201);
        } catch (\InvalidArgumentException $e) {
            return JsonResponse::withError($response, 'VALIDATION_ERROR', $e->getMessage(), 400);
        }
    }
}
