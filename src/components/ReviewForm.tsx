import { useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { useI18n } from "@/i18n/context";
import { submitReview } from "@/lib/reviews.functions";
import { approvedReviewsQuery } from "@/lib/reviews";

export function ReviewForm() {
  const { t, locale } = useI18n();
  const labels = t.reviewForm;
  const send = useServerFn(submitReview);
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [text, setText] = useState("");
  const [rating, setRating] = useState(5);
  const [website, setWebsite] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setError("");
    try {
      await send({ data: { name, age, text, rating, locale, website } });
      setDone(true);
      setName("");
      setAge("");
      setText("");
      setRating(5);
      await queryClient.invalidateQueries({ queryKey: approvedReviewsQuery.queryKey });
    } catch (e) {
      setError(e instanceof Error ? e.message : labels.error);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto mt-16 max-w-2xl rounded-3xl border border-border bg-card p-8">
      <h2 className="text-xl font-semibold text-ink">{labels.title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{labels.intro}</p>

      {done ? (
        <p className="mt-6 rounded-2xl bg-muted px-4 py-3 text-sm font-medium text-ink">
          {labels.thanks}
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-ink">{labels.name}</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
                required
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-brand"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-ink">{labels.age}</span>
              <input
                value={age}
                onChange={(e) => setAge(e.target.value)}
                maxLength={60}
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-brand"
              />
            </label>
          </div>

          <div>
            <span className="text-sm font-medium text-ink">{labels.rating}</span>
            <div className="mt-1 flex gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`${value}/5`}
                  className="p-1 text-brand"
                >
                  <Star className={`size-6 ${value <= rating ? "fill-current" : "opacity-30"}`} />
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-ink">{labels.text}</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={1000}
              rows={5}
              required
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-brand"
            />
          </label>

          {/* Honeypot — hidden from people, tempting for bots. */}
          <input
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <button type="submit" disabled={sending} className="btn-brand disabled:opacity-50">
            {sending ? labels.sending : labels.submit}
          </button>
        </form>
      )}
    </div>
  );
}
