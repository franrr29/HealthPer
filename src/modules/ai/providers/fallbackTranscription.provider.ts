import { logger } from "../../../config/logger";
import { ExternalServiceError } from "../../../errors";
import type { TranscriptionProvider } from "../../../types/llm.types";

export class FallbackTranscriptionProvider implements TranscriptionProvider {
  constructor(private readonly providers: readonly TranscriptionProvider[]) {}

  async transcribe(audioBuffer: Buffer, mimetype: string): Promise<string> {
    let lastError: ExternalServiceError | undefined;

    for (const provider of this.providers) {
      try {
        return await provider.transcribe(audioBuffer, mimetype);
      } catch (error) {
        if (!(error instanceof ExternalServiceError)) {
          throw error;
        }

        lastError = error;
        logger.warn({ provider: error.provider }, "transcription failed, trying the next model");
      }
    }

    throw lastError ?? new ExternalServiceError("No transcription provider available");
  }
}
