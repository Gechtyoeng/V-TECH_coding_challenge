import { errorResponse, readJsonBody } from "@/lib/api/response";
import { TodoConflictError } from "@/lib/todo/errors";
import { getTodoStore } from "@/lib/todo/store";
import { parseCreateTodoBody } from "@/lib/todo/validation";

/** GET /api/todo: returns every todo as an array. */
export async function GET() {
  const todos = await getTodoStore().list();
  return Response.json(todos);
}

/**
 * POST /api/todo: creates a todo.
 * 201 with the saved todo, 400 if the body is invalid, 409 if it is a duplicate.
 */
export async function POST(request: Request) {
  const body = await readJsonBody(request);
  if (body === null) {
    return errorResponse("Request body must be valid JSON.", 400);
  }

  const parsed = parseCreateTodoBody(body);
  if (!parsed.ok) {
    return errorResponse(parsed.error, 400);
  }

  try {
    const created = await getTodoStore().create(parsed.value);
    return Response.json(created, { status: 201 });
  } catch (error) {
    if (error instanceof TodoConflictError) {
      return errorResponse(error.message, 409);
    }
    throw error;
  }
}
