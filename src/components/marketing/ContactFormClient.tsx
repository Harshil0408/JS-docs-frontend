'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Send } from 'lucide-react';
import { submitContactInquiryAction } from '@/app/actions/privacy.actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function ContactFormClient() {
  const [category, setCategory] = useState<
    'general' | 'privacy' | 'grievance' | 'bug'
  >('general');
  const [replyHandle, setReplyHandle] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [noticeAcknowledged, setNoticeAcknowledged] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const res = await submitContactInquiryAction({
      category,
      replyHandle,
      subject,
      message,
      noticeAcknowledged,
    });

    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }

    setSubmittedId(res.record.id);
    setSubject('');
    setMessage('');
    setReplyHandle('');
    setNoticeAcknowledged(false);
  };

  return (
    <div className="rounded-md border border-border bg-surface p-6 space-y-4">
      <div className="space-y-1">
        <h2 className="text-base font-semibold text-foreground">
          Submit a Support or Privacy Grievance Inquiry
        </h2>
        <p className="text-xs text-muted-foreground">
          Stored server-side cleanly for review. Only submit details necessary
          for your inquiry; signed-in account holders can also submit tracked
          Data Principal requests in the{' '}
          <Link href="/privacy-rights" className="text-accent underline">
            Privacy Rights Portal
          </Link>
          .
        </p>
      </div>

      {submittedId ? (
        <div
          role="status"
          className="rounded-sm border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300 space-y-1"
        >
          <p className="font-semibold">Inquiry Recorded</p>
          <p>
            Reference ID: <code className="font-mono">{submittedId}</code>.
            Save this reference ID if you follow up via the owner’s designated
            contact channel.
          </p>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="rounded-sm border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300"
        >
          {error}
        </div>
      ) : null}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label
              htmlFor="contact-category"
              className="text-xs font-medium text-foreground"
            >
              Inquiry Type
            </label>
            <select
              id="contact-category"
              value={category}
              onChange={(e) =>
                setCategory(
                  e.target.value as 'general' | 'privacy' | 'grievance' | 'bug'
                )
              }
              className="h-9 w-full rounded-md border border-border bg-surface px-2.5 text-xs text-foreground"
            >
              <option value="general">General Curriculum Question</option>
              <option value="bug">Technical Issue / Lab Bug</option>
              <option value="privacy">Privacy Question / Data Request</option>
              <option value="grievance">Data Protection Grievance</option>
            </select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="contact-reply"
              className="text-xs font-medium text-foreground"
            >
              Optional Reply Handle / Username
            </label>
            <Input
              id="contact-reply"
              value={replyHandle}
              onChange={(e) => setReplyHandle(e.target.value)}
              placeholder="@username or contact email (optional)"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="contact-subject"
            className="text-xs font-medium text-foreground"
          >
            Subject
          </label>
          <Input
            id="contact-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief summary of your question or concern"
            required
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="contact-message"
            className="text-xs font-medium text-foreground"
          >
            Message
          </label>
          <textarea
            id="contact-message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your question, bug report, or privacy grievance clearly..."
            required
            className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
          />
        </div>

        <label className="flex items-start gap-2 rounded-sm border border-border bg-surface-subtle/40 p-2.5 text-xs text-muted-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={noticeAcknowledged}
            onChange={(e) => setNoticeAcknowledged(e.target.checked)}
            required
            className="mt-0.5 rounded border-border accent-accent"
          />
          <span>
            I acknowledge that this message and any optional reply contact I
            enter are stored solely to review and respond to my request as
            described in the{' '}
            <Link href="/privacy-policy" className="text-accent underline">
              Privacy Policy
            </Link>
            .
          </span>
        </label>

        <Button type="submit" disabled={busy}>
          <Send className="h-3.5 w-3.5" />
          <span>{busy ? 'Submitting…' : 'Submit Inquiry'}</span>
        </Button>
      </form>
    </div>
  );
}
