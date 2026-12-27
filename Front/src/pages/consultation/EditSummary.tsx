import { useEffect, useState } from "react";
import { editSummary } from "@/services/consultations.service";
import type { EditSummaryProps } from "@/types/editSummary";
import type { SummaryFields } from "@/types/editSummary";
import { parseSummary, serializeSummary } from "@/utils/summary";


export default function EditSummary({ consultationId, summary }: EditSummaryProps) {

    const parsedFromProp = parseSummary(summary);

    const [fields, setFields] = useState(parsedFromProp);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        setFields(parseSummary(summary));
    }, [summary]);

    function updateField(field: keyof SummaryFields, value: string) {
        setFields((prev) => prev && { ...prev, [field]: value });
        setSaved(false);
    }

    function saveEditedSummary() {
        if (!fields) return;

        setSaving(true);
        setError(null);
        setSaved(false);

        editSummary(consultationId, serializeSummary(fields))
            .then(() => {
                setSaved(true);
            })
            .catch((err) => {
                console.error("Error saving edited summary:", err);
                setError("We could not save your changes");
                setFields(parsedFromProp);
            })
            .finally(() => {
                setSaving(false);
            });
    }

    if (!fields) {
        return <p className="alert-error">We could not read the draft.</p>;
    }

    const isUnchanged = serializeSummary(fields) === serializeSummary(parsedFromProp!);

    return (
        <div className="flex flex-col gap-5">
            <div>
                <label className="field-label">Chief complaint</label>
                <input
                    type="text"
                    value={fields.chief_complaint}
                    disabled={saving}
                    onChange={(e) => updateField("chief_complaint", e.target.value)}
                    className="field"
                />
            </div>

            <div>
                <label className="field-label">Symptoms</label>
                <input
                    type="text"
                    value={fields.symptoms}
                    disabled={saving}
                    placeholder="Separated by commas"
                    onChange={(e) => updateField("symptoms", e.target.value)}
                    className="field"
                />
            </div>

            <div>
                <label className="field-label">Diagnosis</label>
                <textarea
                    value={fields.diagnosis}
                    disabled={saving}
                    onChange={(e) => updateField("diagnosis", e.target.value)}
                    className="field min-h-[90px] resize-none"
                />
            </div>

            <div>
                <label className="field-label">Treatment</label>
                <textarea
                    value={fields.treatment}
                    disabled={saving}
                    onChange={(e) => updateField("treatment", e.target.value)}
                    className="field min-h-[90px] resize-none"
                />
            </div>

            <div>
                <label className="field-label">Follow up</label>
                <input
                    type="text"
                    value={fields.follow_up}
                    disabled={saving}
                    onChange={(e) => updateField("follow_up", e.target.value)}
                    className="field"
                />
            </div>

            {error && <p className="alert-error">{error}</p>}

            <div className="flex items-center gap-3.5 pt-1">
                <button
                    onClick={saveEditedSummary}
                    disabled={saving || isUnchanged}
                    className="btn-secondary"
                >
                    {saving ? "Saving..." : "Save changes"}
                </button>

                {saved && (
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-hp-green">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                        Saved
                    </span>
                )}
            </div>
        </div>
    );
}
