import Reveal from "@/components/common/Reveal";
export default function NoteBanner() {
  return (
    <section className="relative flex min-h-[620px] items-end text-white">
      <img src="/landing/consultation.jpg" alt="Doctor writing on a clipboard across the desk from a patient" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-linear-to-t from-[#061E1B]/90 via-[#061E1B]/60 to-[#061E1B]/5" />
      <Reveal className="relative mx-auto w-full max-w-[1168px] px-6 pb-18">
        <h2 className="max-w-[640px] text-4xl font-medium leading-[1.08] tracking-tight md:text-[52px]">
          The visit ends. The note is already drafted.
        </h2>
        <p className="mt-4.5 max-w-[520px] text-lg text-[#E4EFEC]">Review it while the conversation is still fresh, then sign.</p>
      </Reveal>
    </section>
  );
}
