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
        if (!is_array($params)) {
            $params = [];
        }

        try {
            $success = $this->useCase->execute($id, (int)$owner['id'], $params);
            if (!$success) {
                return JsonResponse::error($response, 'NOT_FOUND', 'Option not found', null, 404);
            }
            return JsonResponse::success($response, ['success' => true]);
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
