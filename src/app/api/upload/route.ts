import { NextResponse } from "next/server";
import { getCurrentAuthContext } from "@/lib/auth/guards";
import { getR2Bucket } from "@/lib/cloudflare/env";

const ALLOWED_MIME = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

const MAX_BYTES = 3 * 1024 * 1024; // 3 MB

export async function POST(request: Request): Promise<NextResponse> {
  const auth = await getCurrentAuthContext();
  if (!auth || !auth.profile.tenant_id) {
    return NextResponse.json(
      { error: "Sessão expirada ou sem permissão para enviar imagens." },
      { status: 401 },
    );
  }

  const bucket = await getR2Bucket();
  if (!bucket) {
    return NextResponse.json(
      {
        error:
          "Bucket Cloudflare R2 (binding UPLOADS) não vinculado. Vincule um bucket R2 chamado UPLOADS em Settings → Bindings do Worker.",
      },
      { status: 503 },
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const folderRaw = formData.get("folder");
  const folder = folderRaw === "logos" ? "logos" : "items";

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Nenhum arquivo de imagem enviado." },
      { status: 400 },
    );
  }

  const ext = ALLOWED_MIME.get(file.type);
  if (!ext) {
    return NextResponse.json(
      { error: "Envie apenas imagens JPG, PNG ou WebP." },
      { status: 400 },
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "A imagem deve ter no máximo 3 MB." },
      { status: 400 },
    );
  }

  const key = `${auth.profile.tenant_id}/${folder}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${ext}`;

  const buffer = await file.arrayBuffer();
  await bucket.put(key, buffer, {
    httpMetadata: {
      contentType: file.type,
      cacheControl: "public, max-age=31536000, immutable",
    },
  });

  return NextResponse.json({ url: `/api/uploads/${key}` });
}
