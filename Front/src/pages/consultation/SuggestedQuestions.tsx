import { Mic } from "lucide-react";

interface Props {
    questions: { question: string; reason: string }[];
    onContinue: () => void;
    onFinalize: () => void;
}

export default function SuggestedQuestions({ questions, onContinue, onFinalize }: Props) {

    return (
        <div className="space-y-4">
            <div className="max-h-80 space-y-3 overflow-y-auto rounded-[10px] bg-hp-paper p-4">
                <p className="text-[13px] font-bold text-hp-green">HealthPer suggests asking</p>
                {questions.map((q, index) => (
                    <div key={index} className="border-l-3 border-hp-green pl-3">
                        <p className="text-sm font-bold">{q.question}</p>
                        <p className="mt-1 text-[13px] text-hp-ink-2">{q.reason}</p>
                    </div>
                ))}
            </div>

            <div className="flex flex-wrap gap-2.5">
                <button onClick={onContinue} className="btn-secondary">
                    <Mic className="h-4 w-4" />
                    Keep recording
                </button>
                <button onClick={onFinalize} className="btn-primary">Finish visit</button>
            </div>
        </div>
    );
}
