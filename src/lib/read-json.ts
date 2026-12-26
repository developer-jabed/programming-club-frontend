// lib/read-json.ts

/* eslint-disable @typescript-eslint/no-explicit-any */

/** Reads an API response without crashing on plain text or HTML. */
export async function readJson(res: Response): Promise<any> {
  const text = await res.text();

  try {
    return JSON.parse(text);
  } catch {
    console.error(
      "[api]",
      res.status,
      res.url,
      res.headers.get("content-type"),
      res.headers.get("retry-after"),
      res.headers.get("x-render-routing"), // why Render rejected it
      text.slice(0, 200)
    );

    return {
      success: false,
      message:
        res.status === 429
          ? "Too many attempts. Please wait a moment and try again."
          : "The server is unavailable. Please try again shortly.",
    };
  }
}