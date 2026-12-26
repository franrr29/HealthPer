import type { RowDataPacket } from "mysql2/promise";
import { conexionDB } from "../../config/db";
import type { AiLogEntry, AiUsageRow } from "../../types/aiLog.types";

export async function create(entry: AiLogEntry): Promise<void> {
  await conexionDB.query(
    `INSERT INTO ai_logs
       (doctor_id, operation, provider, model, prompt_tokens, output_tokens, cost_usd,
        latency_ms, is_fallback, is_suspicious, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      entry.doctorId, entry.operation, entry.provider, entry.model, entry.inputTokens, entry.outputTokens,
      entry.estimatedCostUsd, entry.latencyMs, entry.isFallback, entry.isSuspicious, entry.status,
    ]
  );
}

export async function summarizeByOperation(doctorId: number, days: number): Promise<AiUsageRow[]> {
  const [rows] = await conexionDB.query<(AiUsageRow & RowDataPacket)[]>(
    `SELECT operation,
            COUNT(*) AS calls,
            COALESCE(SUM(prompt_tokens), 0) AS inputTokens,
            COALESCE(SUM(output_tokens), 0) AS outputTokens,
            COALESCE(SUM(cost_usd), 0) AS estimatedCostUsd,
            AVG(latency_ms) AS avgLatencyMs,
            SUM(is_fallback) AS fallbackCalls,
            SUM(status = 'error') AS failedCalls,
            SUM(is_suspicious) AS suspiciousCalls
     FROM ai_logs
     WHERE doctor_id = ? AND created_at >= NOW() - INTERVAL ? DAY
     GROUP BY operation
     ORDER BY calls DESC`,
    [doctorId, days]
  );

  // mysql returns aggregates as strings
  return rows.map((row) => ({
    operation: row.operation,
    calls: Number(row.calls),
    inputTokens: Number(row.inputTokens),
    outputTokens: Number(row.outputTokens),
    estimatedCostUsd: Number(row.estimatedCostUsd),
    avgLatencyMs: Math.round(Number(row.avgLatencyMs)),
    fallbackCalls: Number(row.fallbackCalls),
    failedCalls: Number(row.failedCalls),
    suspiciousCalls: Number(row.suspiciousCalls),
  }));
}
