<?php

declare(strict_types=1);

namespace App\Presentation\Http\Admin\Respondent;

use App\Application\Admin\Respondent\UpdateOwnerHonorificOptionUseCase;
use App\Presentation\Http\JsonResponse;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class UpdateOwnerHonorificOptionAction
{
    public function __construct(
        private UpdateOwnerHonorificOptionUseCase $useCase
    ) {
    }

    public function __invoke(Request $request, Response $response, array $args): Response
    {
        $owner = $request->getAttribute('owner_user');
        $id = (int)$args['id'];
        $params = $request->getParsedBody();

        try {
            $success = $this->useCase->execute($id, (int)$owner['id'], $params);
            if (!$success) {
                return JsonResponse::withError($response, 'NOT_FOUND', 'Option not found', 404);
            }
            return JsonResponse::withData($response, ['success' => true]);
        } catch (\InvalidArgumentException $e) {
            return JsonResponse::withError($response, 'VALIDATION_ERROR', $e->getMessage(), 400);
        }
    }
}
