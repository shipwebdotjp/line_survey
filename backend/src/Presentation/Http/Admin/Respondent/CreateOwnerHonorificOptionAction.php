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
        if (!is_array($params)) {
            $params = [];
        }

        try {
            $id = $this->useCase->execute((int)$owner['id'], $params);
            return JsonResponse::success($response, ['id' => $id], 201);
        } catch (\InvalidArgumentException $e) {
            return JsonResponse::error($response, 'VALIDATION_ERROR', $e->getMessage(), null, 400);
        } catch (\Exception $e) {
            // Catch unique constraint violation or other DB errors
            if (str_contains($e->getMessage(), '1062 Duplicate entry')) {
                return JsonResponse::error($response, 'VALIDATION_ERROR', 'Honorific already exists', null, 400);
            }
            throw $e;
        }
    }
}
