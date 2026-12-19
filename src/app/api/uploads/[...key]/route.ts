import { NextResponse } from "next/server";
import { getR2Bucket } from "@/lib/cloudflare/env";

interface UploadRouteContext {
  params: Promise<{ key: string[] }>;
}

export async function GET(
  _request: Request,
  context: UploadRouteContext,
): Promise<Response> {
  const bucket = await getR2Bucket();
  if (!bucket) {
    return NextResponse.json(
      { error: "Bucket R2 UPLOADS não configurado." },
      { status: 404 },
    );
  }

  const { key: segments } = await context.params;
  if (!segments || segments.length === 0 || segments.some((s) => s === "..")) {
    return NextResponse.json({ error: "Caminho inválido." }, { status: 400 });
  }

  const objectKey = segments.join("/");
  const object = await bucket.get(objectKey);

  if (!object) {
    return NextResponse.json(
      { error: "Imagem não encontrada." },
      { status: 404 },
    );
  }

  const headers = new Headers();
  headers.set(
    "Content-Type",
    object.httpMetadata?.contentType ?? "application/octet-stream",
  );
  headers.set("Cache-Control", "public, max-age=31536000, immutable");
  if (object.httpEtag) {
    headers.set("ETag", object.httpEtag);
  }

  const data = await object.arrayBuffer();
  return new Response(data, { status: 200, headers });
}
