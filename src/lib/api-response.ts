import { NextResponse } from "next/server";

/**
 * Standard API error response
 */
export function apiError(message: string, status: number = 400) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Standard API success response
 */
export function apiSuccess(data: any, status: number = 200) {
  return NextResponse.json(data, { status });
}

/**
 * Wrap an API handler with try/catch for consistent error handling
 */
export function withErrorHandling(
  handler: (req: Request, context?: any) => Promise<NextResponse>
) {
  return async (req: Request, context?: any) => {
    try {
      return await handler(req, context);
    } catch (error: any) {
      console.error(`API Error [${req.method} ${new URL(req.url).pathname}]:`, error);

      // Prisma-specific errors
      if (error?.code === "P2025") {
        return apiError("Record not found", 404);
      }
      if (error?.code === "P2002") {
        return apiError("A record with this value already exists", 409);
      }

      return apiError(error?.message || "Internal Server Error", 500);
    }
  };
}
