import { useState, type ReactNode } from 'react'
import { CheckCircle2, Send } from 'lucide-react'
import { Modal } from './ui/Modal'
import { Button, Field, Input, Select, Textarea } from './ui/primitives'
import { useEvora } from '../store/useEvora'
import type { Inquiry } from '../lib/types'
import { isValidEmail, isValidPhone, localDate } from '../lib/format'

export function InquiryModal({ open, onClose, type, title, subtitle, summary, summaryText, amount, extra, submitLabel = 'Submit request' }: {
  open: boolean; onClose: () => void; type: Inquiry['type']; title: string; subtitle?: string; summary?: ReactNode; summaryText: string; amount?: number
  extra?: { label: string; options: string[] }; submitLabel?: string
}) {
  const profile = useEvora(s => s.profile)
  const addInquiry = useEvora(s => s.addInquiry)
  const [f, setF] = useState({ name: '', phone: '', email: '', date: '', notes: '', extra: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [done, setDone] = useState<Inquiry | null>(null)
  const [was, setWas] = useState(false)
  if (open !== was) {
    setWas(open)
    if (open) { setF({ name: profile.name, phone: profile.phone, email: profile.email, date: localDate(3), notes: '', extra: extra?.options[0] ?? '' }); setErrors({}); setDone(null) }
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (f.name.trim().length < 2) errs.name = 'Please enter your name.'
    if (!isValidPhone(f.phone)) errs.phone = 'Enter a valid phone number.'
    if (f.email && !isValidEmail(f.email)) errs.email = 'Enter a valid email address.'
    if (!f.date) errs.date = 'Choose a preferred date.'
    else if (f.date < localDate(0)) errs.date = 'The date cannot be in the past.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const inq = addInquiry({ type, summary: summaryText, name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim(), date: f.date, notes: [extra && f.extra ? `${extra.label}: ${f.extra}` : '', f.notes.trim()].filter(Boolean).join(' · '), amount })
    setDone(inq)
  }

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { setF(v => ({ ...v, [k]: e.target.value })); setErrors(x => ({ ...x, [k]: '' })) }

  return (
    <Modal open={open} onClose={onClose} title={done ? undefined : title} subtitle={done ? undefined : subtitle} size="md"
      footer={done ? <Button onClick={onClose}>Done</Button> : <><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form="inquiry-form" icon={<Send size={15} />}>{submitLabel}</Button></>}>
      {done ? (
        <div className="py-6 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-forest-50 text-forest-500"><CheckCircle2 size={28} /></div>
          <h3 className="mt-4 text-lg font-bold text-charcoal">Request received</h3>
          <p className="mx-auto mt-2 max-w-sm text-[14px] text-charcoal-500">{done.summary}. An EVORA consultant will contact {done.name.split(' ')[0]} on {done.phone} — this is a demo, so no one will actually call.</p>
          <p className="mt-3 text-[12.5px] text-charcoal-400">Reference {done.id.slice(-6).toUpperCase()} · you can track it on this page.</p>
        </div>
      ) : (
        <form id="inquiry-form" onSubmit={submit} noValidate className="space-y-4">
          {summary && <div className="rounded-2xl bg-cream-100 p-4">{summary}</div>}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Full name" required error={errors.name}><Input value={f.name} onChange={set('name')} invalid={!!errors.name} /></Field>
            <Field label="Phone" required error={errors.phone}><Input type="tel" value={f.phone} onChange={set('phone')} invalid={!!errors.phone} /></Field>
            <Field label="Email" error={errors.email}><Input type="email" value={f.email} onChange={set('email')} invalid={!!errors.email} /></Field>
            <Field label="Preferred date" required error={errors.date}><Input type="date" min={localDate(0)} value={f.date} onChange={set('date')} invalid={!!errors.date} /></Field>
          </div>
          {extra && (
            <Field label={extra.label}><Select value={f.extra} onChange={set('extra')}>{extra.options.map(o => <option key={o}>{o}</option>)}</Select></Field>
          )}
          <Field label="Notes" hint="Optional"><Textarea value={f.notes} onChange={set('notes')} maxLength={300} placeholder="Anything we should know?" /></Field>
        </form>
      )}
    </Modal>
  )
}
