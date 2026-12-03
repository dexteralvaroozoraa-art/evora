import { useState } from 'react'
import { User, Bell, Lock, Eye, Globe, SlidersHorizontal, RotateCcw, Save, Database, Copy } from 'lucide-react'
import { useEvora } from '../store/useEvora'
import type { Settings } from '../lib/types'
import { Card, CardHeader, Button, PageHeader, Toggle, Field, Input, Select, Segmented, Badge } from '../components/ui/primitives'
import { ConfirmDialog } from '../components/ui/Modal'
import { Avatar } from '../components/layout/Header'
import { isValidEmail, isValidPhone } from '../lib/format'
import { useT } from '../lib/i18n'
import { toast } from '../store/useToast'

export default function Preferences() {
  const t = useT()
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="ACCOUNT" title={t('preferences')} description="Manage your profile, notifications, privacy, security and app preferences. Changes save automatically on this device." />
      <Profile />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
        <Notifications />
        <SecuritySettings />
        <Privacy />
        <AppPrefs />
      </div>
      <DataCard />
    </div>
  )
}

function Row({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-[14px] font-semibold text-charcoal">{title}</p>
        {desc && <p className="text-[12.5px] text-charcoal-500">{desc}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

function Profile() {
  const profile = useEvora(s => s.profile)
  const update = useEvora(s => s.updateProfile)
  const [f, setF] = useState({ name: profile.name, email: profile.email, phone: profile.phone })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const dirty = f.name !== profile.name || f.email !== profile.email || f.phone !== profile.phone
  const [src, setSrc] = useState(profile)
  if (src !== profile) { setSrc(profile); setF({ name: profile.name, email: profile.email, phone: profile.phone }) }

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (f.name.trim().length < 2) errs.name = 'Please enter your full name.'
    if (!isValidEmail(f.email.trim())) errs.email = 'Enter a valid email address.'
    if (!isValidPhone(f.phone.trim())) errs.phone = 'Enter a valid phone number, e.g. +62 811 2233 4455.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    update({ name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim() })
    toast('Profile updated', undefined, 'success')
  }
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => { setF(v => ({ ...v, [k]: e.target.value })); setErrors(x => ({ ...x, [k]: '' })) }

  return (
    <Card>
      <CardHeader title="Profile" subtitle={`EVORA member since ${profile.memberSince}`} icon={<User size={18} />} />
      <form onSubmit={save} noValidate className="p-5 sm:p-6">
        <div className="flex flex-col gap-6 md:flex-row">
          <div className="flex items-center gap-4 md:w-56 md:flex-col md:items-start">
            <Avatar name={f.name.trim() || profile.name} size={72} />
            <div>
              <p className="text-[16px] font-bold text-charcoal">{f.name.trim() || profile.name}</p>
              <p className="text-[13px] text-charcoal-500">Homeowner · EVORA Home</p>
              <Badge tone="green" className="mt-1.5">Verified resident</Badge>
            </div>
          </div>
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Full name" required error={errors.name} className="sm:col-span-2"><Input value={f.name} invalid={!!errors.name} maxLength={60} onChange={set('name')} autoComplete="name" /></Field>
            <Field label="Email" required error={errors.email}><Input type="email" value={f.email} invalid={!!errors.email} maxLength={80} onChange={set('email')} autoComplete="email" /></Field>
            <Field label="Phone" required error={errors.phone}><Input type="tel" value={f.phone} invalid={!!errors.phone} maxLength={18} onChange={set('phone')} autoComplete="tel" /></Field>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2 border-t border-cream-200 pt-4">
          <Button variant="ghost" disabled={!dirty} onClick={() => { setF({ name: profile.name, email: profile.email, phone: profile.phone }); setErrors({}) }}>Discard</Button>
          <Button type="submit" disabled={!dirty} icon={<Save size={15} />}>Save changes</Button>
        </div>
      </form>
    </Card>
  )
}

function useGroup<K extends 'notifications' | 'privacy' | 'security' | 'app'>(key: K) {
  const value = useEvora(s => s.settings[key])
  const update = useEvora(s => s.updateSettings)
  const set = <F extends keyof Settings[K]>(field: F, v: Settings[K][F]) => update(key, { ...value, [field]: v } as Settings[K])
  return [value, set] as const
}

function Notifications() {
  const [n, set] = useGroup('notifications')
  const items: [keyof typeof n, string, string][] = [
    ['security', 'Security alerts', 'Sensors, door lock and SOS updates'],
    ['energy', 'Energy insights', 'Usage spikes and weekly reports'],
    ['routines', 'Automation activity', 'When routines start or stop'],
    ['maintenance', 'EVORA CARE', 'Service updates and reminders'],
    ['community', 'Community', 'Announcements, events and visitors'],
  ]
  return (
    <Card>
      <CardHeader title="Notifications" subtitle="Choose what reaches you" icon={<Bell size={18} />} />
      <div className="divide-y divide-cream-200 px-5 pb-3 pt-2 sm:px-6">
        {items.map(([k, title, desc]) => <Row key={k} title={title} desc={desc}><Toggle label={title} checked={n[k]} onChange={v => set(k, v)} /></Row>)}
        <div className="flex flex-wrap gap-x-6 gap-y-1 py-3">
          <label className="flex items-center gap-2 text-[13.5px] text-charcoal-600"><Toggle size="sm" label="Push notifications" checked={n.push} onChange={v => set('push', v)} /> Push</label>
          <label className="flex items-center gap-2 text-[13.5px] text-charcoal-600"><Toggle size="sm" label="Email digests" checked={n.email} onChange={v => set('email', v)} /> Email digest</label>
        </div>
      </div>
    </Card>
  )
}

function SecuritySettings() {
  const [s, set] = useGroup('security')
  return (
    <Card>
      <CardHeader title="Security" subtitle="Account and door-lock protection" icon={<Lock size={18} />} />
      <div className="divide-y divide-cream-200 px-5 pb-3 pt-2 sm:px-6">
        <Row title="Two-factor authentication" desc="One-time code when signing in on a new device"><Toggle label="Two-factor authentication" checked={s.twoFactor} onChange={v => { set('twoFactor', v); toast(v ? '2FA enabled' : '2FA disabled', undefined, v ? 'success' : 'warning') }} /></Row>
        <Row title="Biometric unlock" desc="Use Face ID / fingerprint to open the app"><Toggle label="Biometric unlock" checked={s.biometric} onChange={v => set('biometric', v)} /></Row>
        <Row title="Confirm before unlocking" desc="Ask for confirmation whenever a door is unlocked"><Toggle label="Confirm before unlocking" checked={s.confirmUnlock} onChange={v => set('confirmUnlock', v)} /></Row>
        <Row title="Auto-lock front door" desc="Re-lock automatically after it was unlocked">
          <Select aria-label="Auto-lock delay" value={s.autoLockMinutes} onChange={e => set('autoLockMinutes', Number(e.target.value))} className="h-10 w-32">
            {[0, 1, 5, 10, 30].map(m => <option key={m} value={m}>{m ? `${m} min` : 'Off'}</option>)}
          </Select>
        </Row>
      </div>
    </Card>
  )
}

function Privacy() {
  const [p, set] = useGroup('privacy')
  return (
    <Card>
      <CardHeader title="Privacy" subtitle="You control how your home data is used" icon={<Eye size={18} />} />
      <div className="divide-y divide-cream-200 px-5 pb-3 pt-2 sm:px-6">
        <Row title="Camera privacy mode" desc="Pause indoor cameras while anyone is home"><Toggle label="Camera privacy mode" checked={p.cameraPrivacy} onChange={v => set('cameraPrivacy', v)} /></Row>
        <Row title="Anonymous energy benchmarking" desc="Compare with similar EVORA homes (aggregated)"><Toggle label="Energy benchmarking" checked={p.shareEnergy} onChange={v => set('shareEnergy', v)} /></Row>
        <Row title="Location-based automation" desc="Run Welcome Home when you're nearby"><Toggle label="Location-based automation" checked={p.locationAutomation} onChange={v => set('locationAutomation', v)} /></Row>
        <Row title="Product analytics" desc="Help improve EVORA with anonymous usage data"><Toggle label="Product analytics" checked={p.analytics} onChange={v => set('analytics', v)} /></Row>
      </div>
    </Card>
  )
}

function AppPrefs() {
  const [a, set] = useGroup('app')
  const lang = useEvora(s => s.settings.language)
  const unit = useEvora(s => s.settings.tempUnit)
  const update = useEvora(s => s.updateSettings)
  return (
    <Card>
      <CardHeader title="Language & app" subtitle="Display preferences" icon={<SlidersHorizontal size={18} />} />
      <div className="divide-y divide-cream-200 px-5 pb-3 pt-2 sm:px-6">
        <Row title="Language" desc="Navigation and greetings">
          <Segmented size="sm" value={lang} onChange={v => { update('language', v); toast(v === 'id' ? 'Bahasa Indonesia dipilih' : 'English selected') }} options={[{ value: 'en', label: 'English', icon: <Globe size={13} /> }, { value: 'id', label: 'Bahasa' }]} />
        </Row>
        <Row title="Temperature unit">
          <Segmented size="sm" value={unit} onChange={v => update('tempUnit', v)} options={[{ value: 'C', label: '°C' }, { value: 'F', label: '°F' }]} />
        </Row>
        <Row title="Reduce motion" desc="Minimise animations and transitions"><Toggle label="Reduce motion" checked={a.reduceMotion} onChange={v => set('reduceMotion', v)} /></Row>
        <Row title="Compact sidebar" desc="Icon-only navigation on desktop"><Toggle label="Compact sidebar" checked={a.compactSidebar} onChange={v => set('compactSidebar', v)} /></Row>
        <Row title="Show simulation labels" desc="Mark demo data and simulated services"><Toggle label="Show simulation labels" checked={a.showSimulationBadges} onChange={v => set('showSimulationBadges', v)} /></Row>
      </div>
    </Card>
  )
}

function DataCard() {
  const reset = useEvora(s => s.resetDemo)
  const [confirm, setConfirm] = useState(false)
  const exportData = () => {
    const s = useEvora.getState()
    const data = { exportedAt: new Date().toISOString(), note: 'EVORA prototype: simulated data', profile: s.profile, devices: s.devices, routines: s.routines, settings: s.settings, incidents: s.incidents, plans: s.plans, inquiries: s.inquiries, service: s.service }
    const json = JSON.stringify(data, null, 2)
    const fallback = () => {
      try {
        const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
        const a = document.createElement('a'); a.href = url; a.download = 'evora-home-data.json'; a.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
        toast('Download started', 'evora-home-data.json', 'success')
      } catch { toast('Export is not available here', undefined, 'danger') }
    }
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(json).then(() => toast('Data copied to clipboard', 'Paste it into any text file to keep a copy', 'success'), fallback)
    else fallback()
  }
  return (
    <Card>
      <CardHeader title="Data & demo" subtitle="This prototype stores everything in your browser (localStorage). No real devices or services are connected." icon={<Database size={18} />} />
      <div className="flex flex-wrap gap-2 p-5 sm:p-6">
        <Button variant="secondary" icon={<Copy size={15} />} onClick={exportData}>Copy my data (JSON)</Button>
        <Button variant="danger" icon={<RotateCcw size={15} />} onClick={() => setConfirm(true)}>Reset demo data</Button>
      </div>
      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} tone="danger" icon={<RotateCcw size={24} />} confirmLabel="Reset everything"
        title="Reset all demo data?" body="Devices, routines, plans, requests and settings return to their original demo state. This cannot be undone."
        onConfirm={() => { reset(); toast('Demo data reset', 'Everything is back to the original state', 'success') }} />
    </Card>
  )
}
