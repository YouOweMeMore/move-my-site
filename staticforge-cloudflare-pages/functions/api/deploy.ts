interface Env {
  STAGING_BUCKET: R2Bucket;
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { jobId, accountId, projectName, apiToken, branch = "main", autoCreate = true } =
    await context.request.json<any>();

  if (autoCreate) {
    await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: projectName, production_branch: branch }),
    });
  }

  const listed = await context.env.STAGING_BUCKET.list({ prefix: `${jobId}/` });
  const formData = new FormData();
  const manifest: Record<string, string> = {};

  for (const item of listed.objects) {
    const obj = await context.env.STAGING_BUCKET.get(item.key);
    if (!obj) continue;
    const relPath = "/" + item.key.replace(`${jobId}/`, "");
    const bytes = await obj.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest("SHA-256", bytes);
    const hashHex = Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
      .slice(0, 32);
    manifest[relPath] = hashHex;
    formData.append(hashHex, new Blob([bytes]), relPath);
  }

  formData.append("manifest", JSON.stringify(manifest));

  const deployRes = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects/${projectName}/deployments`,
    {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiToken}` },
      body: formData,
    }
  );
  const deployJson = await deployRes.json<any>();
  return Response.json({
    ok: deployRes.ok,
    url: `https://${projectName}.pages.dev`,
    result: deployJson,
  });
};
