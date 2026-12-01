import { launch, type BrowserWorker } from "@cloudflare/playwright";

interface Env {
  MYBROWSER: BrowserWorker;
  STAGING_BUCKET: R2Bucket;
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { url, rewriteRelative = true, generateHeaders = true } = await context.request.json<any>();
  const jobId = "job-" + crypto.randomUUID().slice(0, 8);
  const targetOrigin = new URL(url).origin;

  const browser = await launch(context.env.MYBROWSER);
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(url, { waitUntil: "networkidle" });

  let html = await page.content();
  if (rewriteRelative) {
    html = html.replaceAll(targetOrigin + "/", "./");
  }
  await browser.close();

  await context.env.STAGING_BUCKET.put(`${jobId}/index.html`, html, {
    httpMetadata: { contentType: "text/html; charset=utf-8" },
  });

  if (generateHeaders) {
    const headersFile = "/*\n  X-Frame-Options: SAMEORIGIN\n  X-Content-Type-Options: nosniff\n";
    await context.env.STAGING_BUCKET.put(`${jobId}/_headers`, headersFile);
  }

  return Response.json({
    ok: true,
    jobId,
    previewUrl: `/api/preview/${jobId}/index.html`,
  });
};
