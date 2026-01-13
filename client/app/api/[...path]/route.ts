import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

async function proxyRequest(
  req: NextRequest,
  path: string[],
  method: string
): Promise<NextResponse> {
  try {
    console.log("DEBUG PROXY - BACKEND_URL utilisé :", BACKEND_URL);
    console.log("DEBUG PROXY - Chemin appelé :", path.join("/"));

    const targetUrl = `${BACKEND_URL}/api/${path.join("/")}`;
    console.log("DEBUG PROXY - URL complète :", targetUrl);

    const body = method !== "GET" ? await req.text() : undefined;

    const response = await fetch(targetUrl, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(req.headers.get("authorization") && {
          Authorization: req.headers.get("authorization")!,
        }),
      },
      body,
    });

    const data = await response.text();

    return new NextResponse(data, {
      status: response.status,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Erreur proxy:", error);
    return NextResponse.json(
      { error: "Erreur de connexion au backend" },
      { status: 500 }
    );
  }
}

export const GET = async (req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) => {
  const params = await ctx.params;
  return proxyRequest(req, params.path, "GET");
};

export const POST = async (req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) => {
  const params = await ctx.params;
  return proxyRequest(req, params.path, "POST");
};

export const PUT = async (req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) => {
  const params = await ctx.params;
  return proxyRequest(req, params.path, "PUT");
};

export const DELETE = async (req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) => {
  const params = await ctx.params;
  return proxyRequest(req, params.path, "DELETE");
};