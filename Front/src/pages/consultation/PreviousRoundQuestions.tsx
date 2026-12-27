import type { SuggestedQuestion } from "@/types/suggestedQuestions";

interface PreviousRoundQuestionsProps {
  questions: SuggestedQuestion[];
}

export default function PreviousRoundQuestions({ questions }: PreviousRoundQuestionsProps) {

  if (questions.length === 0) {
    return null;
  }

  return (
    <div className="max-h-80 space-y-3 overflow-y-auto rounded-[10px] bg-hp-paper p-4">
      <p className="text-[13px] font-bold text-hp-green">Still worth asking</p>
      {questions.map((q, i) => (
        <div key={i} className="border-l-3 border-hp-green pl-3">
          <p className="text-sm font-bold">{q.question}</p>
          <p className="mt-1 text-[13px] text-hp-ink-2">{q.reason}</p>
        </div>
      ))}
    </div>
  );
}
