'use client'

import { useId, useMemo, useState } from 'react'
import { ArrowRight, BellRing, ChevronLeft, ChevronRight, ImagePlus, Plus, Save, Trash2 } from 'lucide-react'
import Input from '@/components/ui/Input'
import ImageUpload from '@/components/admin/ImageUpload'
import { type BannerSettings, type HomepageSlide, updateBannerSettings } from '@/lib/actions/banner-actions'

type BannerManagerProps = {
    initialSettings: BannerSettings
}

type TextareaProps = {
    label: string
    name: string
    value: string
    onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void
    rows?: number
    helperText?: string
}

function Textarea({ label, name, value, onChange, rows = 4, helperText }: TextareaProps) {
    const id = useId()
    const helperId = helperText ? `${id}-help` : undefined

    return (
        <div className="w-full">
            <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-gray-700">
                {label}
            </label>
            <textarea
                id={id}
                name={name}
                rows={rows}
                aria-describedby={helperId}
                className="block w-full rounded-lg border-[1.5px] border-gray-300 px-4 py-3 text-sm shadow-sm focus:border-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/25"
                value={value}
                onChange={onChange}
            />
            {helperText ? (
                <p id={helperId} className="mt-1.5 text-xs text-gray-500">
                    {helperText}
                </p>
            ) : null}
        </div>
    )
}

function createEmptySlide(nextIndex: number): HomepageSlide {
    return {
        id: `hero-${Date.now()}-${nextIndex}`,
        badgeText: 'New Collection',
        title: 'Fresh Drop',
        highlightText: 'Live Now.',
        description: 'Add slide copy, mobile image, and CTAs for your next campaign.',
        ctaLabel: 'Shop Now',
        ctaHref: '/category',
        secondaryCtaLabel: 'Collections',
        secondaryCtaHref: '/category',
        imageUrl: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1600&q=80',
        mobileImageUrl: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=900&q=80',
    }
}

export default function BannerManager({ initialSettings }: BannerManagerProps) {
    const [settings, setSettings] = useState(initialSettings)
    const [selectedSlideIndex, setSelectedSlideIndex] = useState(0)
    const [saving, setSaving] = useState(false)
    const [feedback, setFeedback] = useState<{ tone: 'success' | 'warning' | 'error'; text: string } | null>(null)

    const selectedSlide = settings.slides[selectedSlideIndex] || settings.slides[0]

    const activeAnnouncementPreview = useMemo(() => ({
        text: settings.announcement_text || 'Use the announcement bar to highlight shipping, offers, or launch messages.',
        label: settings.announcement_link_label || 'Learn More',
    }), [settings.announcement_link_label, settings.announcement_text])

    const updateSlide = (index: number, patch: Partial<HomepageSlide>) => {
        setSettings((current) => ({
            ...current,
            slides: current.slides.map((slide, slideIndex) =>
                slideIndex === index ? { ...slide, ...patch } : slide
            ),
        }))
    }

    const handleSave = async () => {
        setSaving(true)
        setFeedback(null)

        const formData = new FormData()
        formData.append('homepage_slides', JSON.stringify(settings.slides))
        formData.append('announcement_bar_enabled', String(settings.announcement_bar_enabled))
        formData.append('announcement_text', settings.announcement_text)
        formData.append('announcement_link_label', settings.announcement_link_label)
        formData.append('announcement_link_href', settings.announcement_link_href)
        formData.append('announcement_background', settings.announcement_background)
        formData.append('announcement_text_color', settings.announcement_text_color)
        formData.append('promise_kicker_text', settings.promise_kicker_text)
        formData.append('promise_title', settings.promise_title)
        formData.append('promise_description', settings.promise_description)
        formData.append('promise_image_url', settings.promise_image_url)
        formData.append('promise_cta_label', settings.promise_cta_label)
        formData.append('promise_cta_href', settings.promise_cta_href)
        formData.append('promise_secondary_cta_label', settings.promise_secondary_cta_label)
        formData.append('promise_secondary_cta_href', settings.promise_secondary_cta_href)

        const result = await updateBannerSettings(formData)
        setSaving(false)

        if (!result.success) {
            setFeedback({ tone: 'error', text: result.error || 'Could not save banner settings.' })
            return
        }

        if (result.warning) {
            setFeedback({ tone: 'warning', text: result.warning })
            return
        }

        setFeedback({ tone: 'success', text: 'Banner settings updated.' })
    }

    return (
        <form
            className="space-y-6"
            onSubmit={(event) => {
                event.preventDefault()
                void handleSave()
            }}
        >
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-gray-900 p-3 text-white">
                        <ImagePlus className="h-6 w-6" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Banner Management</h1>
                        <p className="text-sm text-gray-500">
                            Manage the announcement bar, homepage carousel slides, CTAs, and brand promise section.
                        </p>
                    </div>
                </div>
                <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-black disabled:opacity-50"
                >
                    <Save className="mr-2 h-4 w-4" />
                    {saving ? 'Saving...' : 'Save Banner Settings'}
                </button>
            </div>

            {feedback ? (
                <div
                    role="status"
                    aria-live="polite"
                    className={`rounded-xl border px-4 py-3 text-sm ${
                        feedback.tone === 'success'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : feedback.tone === 'warning'
                                ? 'border-amber-200 bg-amber-50 text-amber-800'
                                : 'border-rose-200 bg-rose-50 text-rose-700'
                    }`}
                >
                    {feedback.text}
                </div>
            ) : null}

            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 px-5 py-4">
                    <div className="flex items-center gap-3">
                        <BellRing className="h-5 w-5 text-gray-700" />
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">Announcement Bar</h2>
                            <p className="text-sm text-gray-500">Optional top strip for offers, delivery messages, or launches.</p>
                        </div>
                    </div>
                </div>
                <div className="grid gap-6 p-5 xl:grid-cols-[1.2fr,0.8fr]">
                    <div className="space-y-5">
                        <label className="flex items-center gap-3 rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-700">
                            <input
                                type="checkbox"
                                name="announcement_bar_enabled"
                                checked={settings.announcement_bar_enabled}
                                onChange={(event) => setSettings((current) => ({ ...current, announcement_bar_enabled: event.target.checked }))}
                            />
                            Show announcement bar on storefront
                        </label>
                        <Textarea
                            label="Announcement Text"
                            name="announcement_text"
                            value={settings.announcement_text}
                            onChange={(event) => setSettings((current) => ({ ...current, announcement_text: event.target.value }))}
                            rows={3}
                        />
                        <div className="grid gap-4 md:grid-cols-2">
                            <Input
                                label="Link Label"
                                name="announcement_link_label"
                                value={settings.announcement_link_label}
                                onChange={(event) => setSettings((current) => ({ ...current, announcement_link_label: event.target.value }))}
                                placeholder="Shop now"
                            />
                            <Input
                                label="Link Href"
                                name="announcement_link_href"
                                value={settings.announcement_link_href}
                                onChange={(event) => setSettings((current) => ({ ...current, announcement_link_href: event.target.value }))}
                                placeholder="/category/new-arrivals"
                                autoCorrect="off"
                                autoCapitalize="none"
                                spellCheck={false}
                            />
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <Input
                                label="Background Color"
                                name="announcement_background"
                                value={settings.announcement_background}
                                onChange={(event) => setSettings((current) => ({ ...current, announcement_background: event.target.value }))}
                                placeholder="#561E26"
                                autoCorrect="off"
                                autoCapitalize="none"
                                spellCheck={false}
                            />
                            <Input
                                label="Text Color"
                                name="announcement_text_color"
                                value={settings.announcement_text_color}
                                onChange={(event) => setSettings((current) => ({ ...current, announcement_text_color: event.target.value }))}
                                placeholder="#F9F7F0"
                                autoCorrect="off"
                                autoCapitalize="none"
                                spellCheck={false}
                            />
                        </div>
                    </div>
                    <div className="overflow-hidden rounded-2xl border border-gray-200">
                        <div
                            className="flex min-h-[124px] flex-col items-center justify-center gap-2 px-6 py-5 text-center"
                            style={{
                                backgroundColor: settings.announcement_background || '#561E26',
                                color: settings.announcement_text_color || '#F9F7F0',
                            }}
                        >
                            <span className="text-xs uppercase tracking-[0.3em] opacity-70">Announcement Preview</span>
                            <p className="max-w-md text-sm font-medium">{activeAnnouncementPreview.text}</p>
                            {settings.announcement_link_label ? (
                                <span className="text-xs uppercase tracking-[0.25em] underline underline-offset-4">
                                    {activeAnnouncementPreview.label}
                                </span>
                            ) : null}
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.05fr,0.95fr]">
                <div className="space-y-6">
                    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">Homepage Carousel</h2>
                                <p className="text-sm text-gray-500">Up to 5 slides. The first slide stays synced with the legacy hero fields.</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    if (settings.slides.length >= 5) return
                                    const nextSlides = [...settings.slides, createEmptySlide(settings.slides.length + 1)]
                                    setSettings((current) => ({ ...current, slides: nextSlides }))
                                    setSelectedSlideIndex(nextSlides.length - 1)
                                }}
                                disabled={settings.slides.length >= 5}
                                className="inline-flex items-center rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                            >
                                <Plus className="mr-2 h-3.5 w-3.5" />
                                Add Slide
                            </button>
                        </div>
                        <div className="space-y-5 p-5">
                            <div className="space-y-3">
                                {settings.slides.map((slide, index) => (
                                    <div
                                        key={slide.id}
                                        className={`flex items-start justify-between rounded-xl border px-4 py-3 transition-colors ${selectedSlideIndex === index ? 'border-gray-900 bg-gray-50' : 'border-gray-200 hover:bg-gray-50'}`}
                                    >
                                        <div>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedSlideIndex(index)}
                                                className="text-left"
                                            >
                                                <div className="text-xs uppercase tracking-[0.25em] text-gray-400">Slide {index + 1}</div>
                                                <div className="mt-1 text-sm font-semibold text-gray-900">{slide.title}</div>
                                                <div className="mt-1 text-xs text-gray-500">
                                                    {slide.ctaLabel || 'No primary CTA'} {'->'} {slide.ctaHref || '-'}
                                                    {slide.secondaryCtaLabel ? ` · ${slide.secondaryCtaLabel}` : ''}
                                                </div>
                                            </button>
                                        </div>
                                        {settings.slides.length > 1 ? (
                                            <button
                                                type="button"
                                                aria-label={`Remove slide ${index + 1}`}
                                                onClick={() => {
                                                    const nextSlides = settings.slides.filter((_, slideIndex) => slideIndex !== index)
                                                    setSettings((current) => ({ ...current, slides: nextSlides }))
                                                    setSelectedSlideIndex((current) => Math.max(0, Math.min(current, nextSlides.length - 1)))
                                                }}
                                                className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        ) : null}
                                    </div>
                                ))}
                            </div>

                            {selectedSlide ? (
                                <div className="space-y-5 rounded-2xl border border-gray-200 p-5">
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <Input
                                            label="Badge Text"
                                            name={`slide-${selectedSlideIndex}-badge`}
                                            value={selectedSlide.badgeText}
                                            onChange={(event) => updateSlide(selectedSlideIndex, { badgeText: event.target.value })}
                                            helperText="Leave blank to hide badge."
                                        />
                                        <Input
                                            label="Title"
                                            name={`slide-${selectedSlideIndex}-title`}
                                            value={selectedSlide.title}
                                            onChange={(event) => updateSlide(selectedSlideIndex, { title: event.target.value })}
                                        />
                                        <Input
                                            label="Highlight Text"
                                            name={`slide-${selectedSlideIndex}-highlight`}
                                            value={selectedSlide.highlightText}
                                            onChange={(event) => updateSlide(selectedSlideIndex, { highlightText: event.target.value })}
                                            helperText="Optional second headline line. Leave blank to hide."
                                        />
                                    </div>
                                    <Textarea
                                        label="Description"
                                        name={`slide-${selectedSlideIndex}-description`}
                                        value={selectedSlide.description}
                                        onChange={(event) => updateSlide(selectedSlideIndex, { description: event.target.value })}
                                        helperText="Leave blank to hide description copy."
                                    />
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <Input
                                            label="Primary CTA Label"
                                            name={`slide-${selectedSlideIndex}-cta-label`}
                                            value={selectedSlide.ctaLabel}
                                            onChange={(event) => updateSlide(selectedSlideIndex, { ctaLabel: event.target.value })}
                                            helperText="Leave blank to hide primary CTA."
                                        />
                                        <Input
                                            label="Primary CTA Link"
                                            name={`slide-${selectedSlideIndex}-cta-href`}
                                            value={selectedSlide.ctaHref}
                                            onChange={(event) => updateSlide(selectedSlideIndex, { ctaHref: event.target.value })}
                                            autoCorrect="off"
                                            autoCapitalize="none"
                                            spellCheck={false}
                                        />
                                        <Input
                                            label="Secondary CTA Label"
                                            name={`slide-${selectedSlideIndex}-secondary-cta-label`}
                                            value={selectedSlide.secondaryCtaLabel}
                                            onChange={(event) => updateSlide(selectedSlideIndex, { secondaryCtaLabel: event.target.value })}
                                            helperText="Leave blank to hide secondary button."
                                        />
                                        <Input
                                            label="Secondary CTA Link"
                                            name={`slide-${selectedSlideIndex}-secondary-cta-href`}
                                            value={selectedSlide.secondaryCtaHref}
                                            onChange={(event) => updateSlide(selectedSlideIndex, { secondaryCtaHref: event.target.value })}
                                            placeholder="/category"
                                            autoCorrect="off"
                                            autoCapitalize="none"
                                            spellCheck={false}
                                        />
                                    </div>
                                    <div className="space-y-5">
                                        <div className="space-y-3">
                                            <label className="block text-sm font-medium text-gray-700">Desktop Banner Image</label>
                                            <ImageUpload
                                                value={selectedSlide.imageUrl ? [selectedSlide.imageUrl] : []}
                                                onChange={(url) => updateSlide(selectedSlideIndex, { imageUrl: url })}
                                                onRemove={() => updateSlide(selectedSlideIndex, { imageUrl: '' })}
                                            />
                                            <Input
                                                label="Desktop Image URL"
                                                name={`slide-${selectedSlideIndex}-image-url`}
                                                value={selectedSlide.imageUrl}
                                                onChange={(event) => updateSlide(selectedSlideIndex, { imageUrl: event.target.value })}
                                                placeholder="https://res.cloudinary.com/..."
                                                autoCorrect="off"
                                                autoCapitalize="none"
                                                spellCheck={false}
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="block text-sm font-medium text-gray-700">Mobile Banner Image</label>
                                            <ImageUpload
                                                value={selectedSlide.mobileImageUrl ? [selectedSlide.mobileImageUrl] : []}
                                                onChange={(url) => updateSlide(selectedSlideIndex, { mobileImageUrl: url })}
                                                onRemove={() => updateSlide(selectedSlideIndex, { mobileImageUrl: '' })}
                                            />
                                            <Input
                                                label="Mobile Image URL"
                                                name={`slide-${selectedSlideIndex}-mobile-image-url`}
                                                value={selectedSlide.mobileImageUrl}
                                                onChange={(event) => updateSlide(selectedSlideIndex, { mobileImageUrl: event.target.value })}
                                                placeholder="https://res.cloudinary.com/..."
                                                helperText="Used below the `md` breakpoint. Defaults to desktop image when empty."
                                                autoCorrect="off"
                                                autoCapitalize="none"
                                                spellCheck={false}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div className="border-b border-gray-200 px-5 py-4">
                            <h2 className="text-lg font-semibold text-gray-900">Brand Promise Banner</h2>
                        </div>
                        <div className="space-y-5 p-5">
                            <div className="grid gap-4 md:grid-cols-2">
                                <Input
                                    label="Kicker"
                                    name="promise_kicker_text"
                                    value={settings.promise_kicker_text}
                                    onChange={(event) => setSettings((current) => ({ ...current, promise_kicker_text: event.target.value }))}
                                    helperText="Leave blank to hide kicker."
                                />
                                <Input
                                    label="Title"
                                    name="promise_title"
                                    value={settings.promise_title}
                                    onChange={(event) => setSettings((current) => ({ ...current, promise_title: event.target.value }))}
                                />
                            </div>
                            <Textarea
                                label="Description"
                                name="promise_description"
                                value={settings.promise_description}
                                onChange={(event) => setSettings((current) => ({ ...current, promise_description: event.target.value }))}
                                helperText="Leave blank to hide body copy."
                            />
                            <div className="grid gap-4 md:grid-cols-2">
                                <Input
                                    label="Primary CTA Label"
                                    name="promise_cta_label"
                                    value={settings.promise_cta_label}
                                    onChange={(event) => setSettings((current) => ({ ...current, promise_cta_label: event.target.value }))}
                                    helperText="Leave blank to hide primary CTA."
                                />
                                <Input
                                    label="Primary CTA Link"
                                    name="promise_cta_href"
                                    value={settings.promise_cta_href}
                                    onChange={(event) => setSettings((current) => ({ ...current, promise_cta_href: event.target.value }))}
                                    placeholder="/products?sort=new"
                                    autoCorrect="off"
                                    autoCapitalize="none"
                                    spellCheck={false}
                                />
                                <Input
                                    label="Secondary CTA Label"
                                    name="promise_secondary_cta_label"
                                    value={settings.promise_secondary_cta_label}
                                    onChange={(event) => setSettings((current) => ({ ...current, promise_secondary_cta_label: event.target.value }))}
                                    helperText="Leave blank to hide secondary CTA."
                                />
                                <Input
                                    label="Secondary CTA Link"
                                    name="promise_secondary_cta_href"
                                    value={settings.promise_secondary_cta_href}
                                    onChange={(event) => setSettings((current) => ({ ...current, promise_secondary_cta_href: event.target.value }))}
                                    placeholder="/about"
                                    autoCorrect="off"
                                    autoCapitalize="none"
                                    spellCheck={false}
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="block text-sm font-medium text-gray-700">Promise Banner Image</label>
                                <ImageUpload
                                    value={settings.promise_image_url ? [settings.promise_image_url] : []}
                                    onChange={(url) => setSettings((current) => ({ ...current, promise_image_url: url }))}
                                    onRemove={() => setSettings((current) => ({ ...current, promise_image_url: '' }))}
                                />
                                <Input
                                    label="Promise Image URL"
                                    name="promise_image_url"
                                    value={settings.promise_image_url}
                                    onChange={(event) => setSettings((current) => ({ ...current, promise_image_url: event.target.value }))}
                                    placeholder="https://res.cloudinary.com/..."
                                    autoCorrect="off"
                                    autoCapitalize="none"
                                    spellCheck={false}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
                            <h2 className="text-lg font-semibold text-gray-900">Carousel Preview (Regal Split)</h2>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    aria-label="Previous slide preview"
                                    onClick={() => setSelectedSlideIndex((current) => Math.max(0, current - 1))}
                                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    aria-label="Next slide preview"
                                    onClick={() => setSelectedSlideIndex((current) => Math.min(settings.slides.length - 1, current + 1))}
                                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"
                                >
                                    <ChevronRight className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                        {selectedSlide ? (
                            <div className="p-5">
                                <div className="overflow-hidden rounded-2xl border border-[#B99A64]/45 bg-gradient-to-r from-[#F9F7F0] via-[#F2E9E1] to-[#E8D7CC] p-6">
                                    <div className="grid items-center gap-6 md:grid-cols-2">
                                        <div className="space-y-3 text-left">
                                            {selectedSlide.badgeText ? (
                                                <div className="flex items-center gap-2">
                                                    <span className="inline-block h-[1px] w-6 bg-[#B99A64]" />
                                                    <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#863D46]">
                                                        {selectedSlide.badgeText}
                                                    </span>
                                                </div>
                                            ) : null}
                                            <div className="font-serif text-2xl leading-tight text-[#271D1E]">
                                                {selectedSlide.title}
                                                {selectedSlide.highlightText ? (
                                                    <>
                                                        <br />
                                                        <span className="text-[#561E26]">{selectedSlide.highlightText}</span>
                                                    </>
                                                ) : null}
                                            </div>
                                            {selectedSlide.description ? (
                                                <p className="text-xs leading-relaxed text-[#5D4A4B]">
                                                    {selectedSlide.description}
                                                </p>
                                            ) : null}
                                            <div className="flex flex-wrap gap-2 pt-1">
                                                {selectedSlide.ctaLabel && selectedSlide.ctaHref ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#863D46] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F9F7F0]">
                                                        {selectedSlide.ctaLabel}
                                                        <ArrowRight className="h-3 w-3" />
                                                    </span>
                                                ) : null}
                                                {selectedSlide.secondaryCtaLabel && selectedSlide.secondaryCtaHref ? (
                                                    <span className="inline-flex items-center rounded-full border border-[#B99A64] bg-[#F9F7F0]/90 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#271D1E]">
                                                        {selectedSlide.secondaryCtaLabel}
                                                    </span>
                                                ) : null}
                                            </div>
                                        </div>
                                        <div className="relative aspect-square overflow-hidden rounded-2xl border border-[#B99A64]/45 bg-[#E8D7CC]">
                                            {selectedSlide.imageUrl ? (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img
                                                    src={selectedSlide.imageUrl}
                                                    alt="Slide preview"
                                                    className="hidden h-full w-full object-cover md:block"
                                                />
                                            ) : null}
                                            {selectedSlide.mobileImageUrl || selectedSlide.imageUrl ? (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img
                                                    src={selectedSlide.mobileImageUrl || selectedSlide.imageUrl}
                                                    alt="Mobile slide preview"
                                                    className="h-full w-full object-cover md:hidden"
                                                />
                                            ) : null}
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-4 flex justify-center gap-2">
                                    {settings.slides.map((slide, index) => (
                                        <button
                                            key={slide.id}
                                            type="button"
                                            aria-label={`Select slide ${index + 1}`}
                                            onClick={() => setSelectedSlideIndex(index)}
                                            className={`h-2 rounded-full transition-all ${index === selectedSlideIndex ? 'w-7 bg-[#863D46]' : 'w-2 bg-[#B99A64]/60'}`}
                                        />
                                    ))}
                                </div>
                            </div>
                        ) : null}
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div className="border-b border-gray-200 px-5 py-4">
                            <h2 className="text-lg font-semibold text-gray-900">Promise Preview</h2>
                        </div>
                        <div className="p-5">
                            <div className="grid overflow-hidden rounded-2xl border border-[#B99A64]/45 bg-[#E8D7CC]/80 md:grid-cols-2">
                                <div className="relative aspect-square md:aspect-auto md:min-h-[240px]">
                                    {settings.promise_image_url ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={settings.promise_image_url}
                                            alt="Promise preview"
                                            className="absolute inset-0 h-full w-full object-cover"
                                        />
                                    ) : null}
                                </div>
                                <div className="flex flex-col justify-center gap-3 p-6">
                                    {settings.promise_kicker_text ? (
                                        <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#863D46]">
                                            {settings.promise_kicker_text}
                                        </span>
                                    ) : null}
                                    <h3 className="font-serif text-2xl leading-tight text-[#271D1E]">{settings.promise_title}</h3>
                                    {settings.promise_description ? (
                                        <p className="text-xs leading-relaxed text-[#5D4A4B]">{settings.promise_description}</p>
                                    ) : null}
                                    <div className="flex flex-wrap gap-2 pt-1">
                                        {settings.promise_cta_label && settings.promise_cta_href ? (
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#863D46] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F9F7F0]">
                                                {settings.promise_cta_label}
                                                <ArrowRight className="h-3 w-3" />
                                            </span>
                                        ) : null}
                                        {settings.promise_secondary_cta_label && settings.promise_secondary_cta_href ? (
                                            <span className="inline-flex items-center rounded-full border border-[#B99A64] bg-[#F9F7F0]/85 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#271D1E]">
                                                {settings.promise_secondary_cta_label}
                                            </span>
                                        ) : null}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center rounded-lg bg-gray-900 px-5 py-3 text-sm font-medium text-white hover:bg-black disabled:opacity-50"
                >
                    <Save className="mr-2 h-4 w-4" />
                    {saving ? 'Saving...' : 'Save Banner Settings'}
                </button>
            </div>
        </form>
    )
}
