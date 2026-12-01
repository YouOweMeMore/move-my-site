interface Env {
  STAGING_BUCKET: R2Bucket;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const pathSegments = (context.params.path as string[]) || [];
  const r2Key = pathSegments.join("/");
  const object = await context.env.STAGING_BUCKET.get(r2Key);

  if (!object) {
    return new Response("Staged static file not found in R2", { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("Cache-Control", "no-store");
  return new Response(object.body, { headers });
};
