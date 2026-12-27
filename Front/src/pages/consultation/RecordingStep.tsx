import { Mic, Pause } from "lucide-react";
import SuggestedQuestions from "./SuggestedQuestions";
import PreviousRoundQuestions from "./PreviousRoundQuestions";
import type { RoundPhase } from "./useConsultationRounds";
import type { SuggestedQuestion } from "@/types/suggestedQuestions";

interface RecordingStepProps {
  roundPhase: RoundPhase;
  previousQuestions: SuggestedQuestion[];
  suggestedQuestions: SuggestedQuestion[];
  roundError: string | null;
  error: string | null;
  onStartRound: () => void;
  onStopRound: () => void;
  onFinalizeRound: () => void;
}

export default function RecordingStep({roundPhase,previousQuestions,suggestedQuestions,roundError,error,onStartRound,onStopRound,onFinalizeRound,
}: RecordingStepProps) {

  return (
    <div className="card space-y-4 p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-hp-green font-bold text-white">1</span>
        <h2 className="section-title">Record the visit</h2>
      </div>

      {roundPhase === 'idle' && (
        <button onClick={onStartRound} className="btn-danger">
          <Mic className="h-4 w-4" />
          Start recording
        </button>
      )}

      {roundPhase === 'recording' && (
        <>
          <PreviousRoundQuestions questions={previousQuestions} />

          <div className="flex items-center gap-2.5">
            <span className="recording-badge h-3 w-3 shrink-0 rounded-full" />
            <span className="text-sm font-semibold text-[#A33F2A]">Recording the visit</span>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button onClick={onStopRound} className="btn-secondary">
              <Pause className="h-4 w-4" />
              Pause and get questions
            </button>
            <button onClick={onFinalizeRound} className="btn-primary">Finish visit</button>
          </div>
        </>
      )}

      {roundPhase === 'analyzing' && (
        <div className="loading-box">
          <span className="spinner" />
          Listening back and thinking of questions...
        </div>
      )}

      {roundPhase === 'finalizing' && (
        <div className="loading-box">
          <span className="spinner" />
          Wrapping up the visit...
        </div>
      )}

      {roundPhase === 'reviewing' && (
        <SuggestedQuestions questions={suggestedQuestions} onContinue={onStartRound} onFinalize={onFinalizeRound} />
      )}

      {roundError && <p role="alert" className="alert-error">{roundError}</p>}
      {error && <p className="alert-error">{error}</p>}
    </div>
  );
}
