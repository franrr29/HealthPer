import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import DOMPurify from 'dompurify';
import { previewPatientEmail, sendPatientEmail } from '@/services/email.service';
import { getPatientById } from '@/services/patients.service';
import type { SendEmailPatientProps } from '@/types/email';

const EMAIL_PREVIEW_SANITIZE_CONFIG = {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'span'],
    ALLOWED_ATTR: [] as string[],
};

export default function SendEmailPatient({ consultationId, patientId }: SendEmailPatientProps) {

    const [step, setStep] = useState<"idle" | "inputEmail" | "loadingPreview" | "preview" | "sending" | "sent">("idle");
    const [previewHTML, setPreviewHTML] = useState('');
    const [error, setError] = useState<string | null>(null);

    const navigate = useNavigate();

    const { data: patient } = useQuery({
        queryKey: ["patient", patientId],
        queryFn: () => getPatientById(patientId),
        enabled: step === "inputEmail",
    });

    async function handleGeneratePreview() {
        setError(null);
        setStep("loadingPreview");

        try {
            const html = await previewPatientEmail(consultationId);
            setPreviewHTML(html);
            setStep("preview");
        } catch (err) {
            setError("We could not build the preview");
            setStep("inputEmail");
        }
    }

    async function handleSendEmail() {
        setError(null);
        setStep("sending");

        try {
            await sendPatientEmail(consultationId, previewHTML);
            setStep("sent");
            setTimeout(() => navigate(`/patients/${patientId}`), 1500);
        } catch (err) {
            setError("We could not send the email");
            setStep("preview");
        }
    }

    return (
        <div className="space-y-4">

            {step === "idle" && (
                <div className="flex gap-3">
                    <button
                        onClick={() => setStep("inputEmail")}
                        className="btn-primary"
                    >
                        Email the summary
                    </button>
                    <button
                        onClick={() => navigate(`/patients/${patientId}`)}
                        className="btn-secondary"
                    >
                        Skip
                    </button>
                </div>
            )}

            {step === "inputEmail" && (
                <div className="space-y-3">
                    <p className="text-sm text-foreground">
                        We will send it to: <span className="font-bold">{patient?.email || "This patient has no registered email"}</span>
                    </p>
                    <button
                        onClick={handleGeneratePreview}
                        disabled={!patient?.email}
                        className="btn-primary"
                    >
                        Generate preview
                    </button>
                </div>
            )}

            {step === "loadingPreview" && (
                <div className="loading-box">
                    <span className="spinner" />
                    Generating email preview...
                </div>
            )}

            {step === "preview" && (
                <div className="space-y-4">
                    <div className="card p-4 text-sm"
                         dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(previewHTML, EMAIL_PREVIEW_SANITIZE_CONFIG) }}
                    />
                    <div className="flex gap-3">
                        <button
                            onClick={handleSendEmail}
                            className="btn-primary"
                        >
                            Confirm and send
                        </button>
                        <button
                            onClick={() => setStep("inputEmail")}
                            className="btn-secondary"
                        >
                            Back
                        </button>
                    </div>
                </div>
            )}

            {step === "sending" && (
                <div className="loading-box">
                    <span className="spinner" />
                    Sending email...
                </div>
            )}

            {step === "sent" && (
                <div className="rounded-[10px] bg-accent p-4 text-center text-sm font-bold text-hp-green">
                    Email sent. Taking you back...
                </div>
            )}

            {error && (
                <p className="alert-error">
                    {error}
                </p> )}
        </div>
    );
}