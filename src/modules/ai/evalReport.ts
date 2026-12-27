import { readFile } from "fs/promises";
import { z } from "zod";
import { EVAL_REPORT_PATH } from "../../config/evals.config";
import { logger } from "../../config/logger";

const evalReportSchema = z.object({
  ranAt: z.string(),
  model: z.string(),
  judge: z.string(),
  cases: z.array(
    z.object({
      id: z.string(),
      feature: z.string(),
      passed: z.boolean(),
      faithfulness: z.number().nullable(),
      clarity: z.number().nullable(),
    })
  ),
});

export type EvalReport = z.infer<typeof evalReportSchema>;

export async function readEvalReport(): Promise<EvalReport | null> {
  try {
    return evalReportSchema.parse(JSON.parse(await readFile(EVAL_REPORT_PATH, "utf8")));
  } catch (error) {
    // no report yet is a normal state; anything else is only worth a warning
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      logger.warn({ reason: (error as Error).message }, "eval report not readable");
    }

    return null;
  }
}
