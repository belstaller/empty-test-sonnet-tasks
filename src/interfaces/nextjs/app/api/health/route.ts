/**
 * API Route: GET /api/health
 * Simple health-check endpoint.
 *
 * Layer: interfaces
 */

import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "testing-sonnet-open-router-connection",
  });
}
