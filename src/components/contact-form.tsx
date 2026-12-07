"use client";

import { type FormEvent, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const INITIAL_FORM: FormState = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const FIELD_CLASS =
  "w-full rounded-2xl border-2 border-[#4a2511]/35 bg-white px-4 py-2.5 text-base text-[#4a2511] placeholder:text-[#9c7a5c] transition-colors focus:border-[#4a2511] focus:outline-none focus:ring-3 focus:ring-[#f59e0b]/40";

export function ContactForm() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [error, setError] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();

    if (!name) {
      setError("Vui lòng nhập họ và tên của bạn.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Vui lòng nhập địa chỉ email hợp lệ.");
      return;
    }
    if (message.length < 10) {
      setError("Nội dung tin nhắn cần ít nhất 10 ký tự.");
      return;
    }

    setError(null);
    // shortcut: client-only confirmation until backend /api/contact endpoint is wired
    setSubmittedName(name);
  }

  function handleReset() {
    setForm(INITIAL_FORM);
    setError(null);
    setSubmittedName(null);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-full flex-col rounded-3xl border-[3px] border-[#4a2511] bg-[#fff8eb] p-6 text-[#4a2511] shadow-[0_6px_0_#4a2511] sm:p-7">
        {submittedName ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="flex flex-1 min-h-[340px] flex-col items-center justify-center text-center"
          >
            <div className="mb-4 flex size-16 items-center justify-center rounded-full border-[3px] border-[#4a2511] bg-[#fde68a] shadow-[0_3px_0_#4a2511]">
              <CheckCircle2 className="size-8 text-[#4a2511]" />
            </div>
            <h2 className="text-2xl font-bold">Đã ghi nhận tin nhắn!</h2>
            <p className="mt-2 max-w-md text-base text-[#6b4423]">
              Cảm ơn <span className="font-bold text-[#4a2511]">{submittedName}</span> đã liên hệ
              với Flavour Street. Chúng mình sẽ phản hồi qua email trong thời gian sớm nhất.
            </p>
            <Button
              type="button"
              onClick={handleReset}
              className="mt-6 h-11 cursor-pointer rounded-full border-[3px] border-[#4a2511] bg-[#f59e0b] px-7 text-base font-bold text-[#4a2511] shadow-[0_4px_0_#4a2511] transition-all hover:bg-[#fbbf24] active:translate-y-0.5 active:shadow-[0_2px_0_#4a2511]"
            >
              Gửi tin nhắn khác
            </Button>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col gap-3.5">
            <div>
              <h2 className="text-2xl font-bold">Gửi tin nhắn</h2>
              <p className="mt-1 text-base text-[#6b4423]">
                Điền thông tin bên dưới, đội ngũ sẽ liên hệ lại với bạn.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-bold">
                  Họ và tên <span className="text-[#c2410c]">*</span>
                </span>
                <input
                  type="text"
                  name="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Nguyễn Văn A"
                  className={FIELD_CLASS}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-bold">
                  Email <span className="text-[#c2410c]">*</span>
                </span>
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="ban@example.com"
                  className={FIELD_CLASS}
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-bold">Chủ đề</span>
              <input
                type="text"
                name="subject"
                value={form.subject}
                onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
                placeholder="Hỗ trợ trò chơi, góp ý, hợp tác..."
                className={FIELD_CLASS}
              />
            </label>

            <label className="flex flex-1 flex-col gap-1.5">
              <span className="text-sm font-bold">
                Nội dung tin nhắn <span className="text-[#c2410c]">*</span>
              </span>
              <textarea
                name="message"
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
                placeholder="Viết lời nhắn của bạn tại đây..."
                className={`${FIELD_CLASS} min-h-[112px] flex-1 resize-y`}
              />
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-xl border-2 border-[#c2410c]/40 bg-[#ffedd5] px-3.5 py-2 text-sm font-semibold text-[#9a3412]"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              className="mt-1 h-12 w-full cursor-pointer gap-2 rounded-full border-[3px] border-[#4a2511] bg-[#f59e0b] px-7 text-lg font-bold text-[#4a2511] shadow-[0_4px_0_#4a2511] transition-all hover:bg-[#fbbf24] active:translate-y-0.5 active:shadow-[0_2px_0_#4a2511]"
            >
              <Send className="size-4" />
              <span>Gửi tin nhắn</span>
            </Button>
          </form>
        )}
      </div>
    </MotionConfig>
  );
}
