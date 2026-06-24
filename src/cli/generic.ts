import { normalizeBaseUrl } from "../utils/url";
import { writeConfigFiles } from "../utils/config-writer";

interface GenericOpts {
  dir: string;
  file: string;
}

export function configureGeneric(
  _def: unknown,
  ctx: { apiKey: string; baseUrl: string },
  opts: GenericOpts
) {
  const baseUrl = normalizeBaseUrl(ctx.baseUrl);
  const config = {
    api_key: ctx.apiKey,
    base_url: baseUrl,
    model: "kr/claude-opus-4.8",
  };

  const result = writeConfigFiles({
    segments: [opts.dir, opts.file],
    content: config,
    format: "json",
  });

  return Promise.resolve({
    note: (result.note ?? "") + " (generic - hay xac nhan format voi tool that)",
  });
}
