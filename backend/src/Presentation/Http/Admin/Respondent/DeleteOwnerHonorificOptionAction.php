<?php

declare(strict_types=1);

namespace App\Presentation\Http\Admin\Respondent;

use App\Application\Admin\Respondent\DeleteOwnerHonorificOptionUseCase;
use App\Presentation\Http\JsonResponse;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class DeleteOwnerHonorificOptionAction
{
    public function __construct(
        private DeleteOwnerHonorificOptionUseCase $useCase
    ) {
    }

    public function __invoke(Request $request, Response $response, array $args): Response
    {
        $owner = $request->getAttribute('owner_user');
        $id = (int)$args['id'];

        $success = $this->useCase->execute($id, (int)$owner['id']);
        if (!$success) {
            return JsonResponse::error($response, 'NOT_FOUND', 'Option not found', null, 404);
        }

        return JsonResponse::success($response, ['success' => true]);
    }
}
