/** Helpers shared by the API route handlers. */

/** JSON error response in the shape the UI expects: { "error": "message" }. */
export function errorResponse(message: string, status: number): Response {
  return Response.json({ error: message }, { status });
}

/** Reads the JSON body, or returns null if it is missing or not valid JSON. */
export async function readJsonBody(request: Request): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
