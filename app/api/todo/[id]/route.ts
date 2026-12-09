import { errorResponse, readJsonBody } from "@/lib/api/response";
import { TodoConflictError } from "@/lib/todo/errors";
import { getTodoStore } from "@/lib/todo/store";
import { parseUpdateTodoBody } from "@/lib/todo/validation";

type Context = RouteContext<"/api/todo/[id]">;

/**
 * PUT /api/todo/{id}: updates a todo's text and/or completed status.
 * 200 with the updated todo, 400 if the body is invalid,
 * 404 if the todo does not exist, 409 if the new text is a duplicate.
 */
export async function PUT(request: Request, ctx: Context) {
  const { id } = await ctx.params;

  const body = await readJsonBody(request);
  if (body === null) {
    return errorResponse("Request body must be valid JSON.", 400);
  }

  const parsed = parseUpdateTodoBody(body, id);
  if (!parsed.ok) {
    return errorResponse(parsed.error, 400);
  }

  try {
    const updated = await getTodoStore().update(id, parsed.value);
    if (!updated) {
      return errorResponse("Todo not found.", 404);
    }
    return Response.json(updated);
  } catch (error) {
    if (error instanceof TodoConflictError) {
      return errorResponse(error.message, 409);
    }
    throw error;
  }
}

/**
 * DELETE /api/todo/{id}: deletes a todo.
 * 200 with the deleted todo, 404 if it does not exist.
 */
export async function DELETE(_request: Request, ctx: Context) {
  const { id } = await ctx.params;

  const deleted = await getTodoStore().remove(id);
  if (!deleted) {
    return errorResponse("Todo not found.", 404);
  }
  return Response.json(deleted);
}
