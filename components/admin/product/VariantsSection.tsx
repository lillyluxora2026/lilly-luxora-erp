import React, { useMemo, useState } from 'react'
import Input from '@/components/ui/Input'
import { Plus, Trash2, X, Image as ImageIcon, ChevronRight, RotateCcw } from 'lucide-react'
import { Option, Variant } from './types'

interface VariantsSectionProps {
    options: Option[]
    variants: Variant[]
    addOption: () => void
    removeOption: (index: number) => void
    updateOptionName: (index: number, name: string) => void
    addOptionValue: (index: number, value: string) => void
    removeOptionValue: (optionIndex: number, valueIndex: number) => void
    updateVariant: (index: number, field: keyof Variant, value: Variant[keyof Variant]) => void
    removeVariantRow: (variantId: string) => void
    restoreAllVariants: () => void
    applyToVariants: (field: 'price' | 'quantity', value: number, targetIds?: Set<string>) => void
    openVariantModal: (variantId: string, tab?: 'general' | 'pricing' | 'inventory' | 'shipping') => void
}

export default function VariantsSection({
    options,
    variants,
    addOption,
    removeOption,
    updateOptionName,
    addOptionValue,
    removeOptionValue,
    updateVariant,
    removeVariantRow,
    restoreAllVariants,
    applyToVariants,
    openVariantModal,
}: VariantsSectionProps) {
    const [optionInputs, setOptionInputs] = useState<Record<string, string>>({})
    const [bulkPrice, setBulkPrice] = useState('')
    const [bulkQuantity, setBulkQuantity] = useState('')
    const [activeGroupFilter, setActiveGroupFilter] = useState<string>('__all__')

    const primaryOption = options.find((opt) => opt.name.trim() && opt.values.length > 0)

    const totalPossibleCombinations = useMemo(() => {
        const valid = options.filter((opt) => opt.name.trim() && opt.values.length > 0)
        if (valid.length === 0) return 0
        return valid.reduce((acc, opt) => acc * opt.values.length, 1)
    }, [options])

    const effectiveGroupFilter =
        primaryOption && activeGroupFilter !== '__all__' && primaryOption.values.includes(activeGroupFilter)
            ? activeGroupFilter
            : '__all__'

    const filteredVariants = useMemo(() => {
        if (!primaryOption || effectiveGroupFilter === '__all__') {
            return variants.map((variant, index) => ({ variant, index }))
        }

        return variants
            .map((variant, index) => ({ variant, index }))
            .filter(({ variant }) => variant.options?.[primaryOption.name] === effectiveGroupFilter)
    }, [variants, primaryOption, effectiveGroupFilter])

    const filteredIds = useMemo(
        () => new Set(filteredVariants.map(({ variant }) => variant.id)),
        [filteredVariants]
    )

    const commitOptionValue = (optionIndex: number, optionId: string) => {
        const raw = optionInputs[optionId] || ''
        const parts = raw
            .split(',')
            .map((part) => part.trim())
            .filter(Boolean)

        if (parts.length === 0) return

        parts.forEach((part) => addOptionValue(optionIndex, part))
        setOptionInputs((prev) => ({ ...prev, [optionId]: '' }))
    }

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-4 py-3 md:px-6 md:py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                <h3 className="text-base font-semibold text-gray-900">Variants</h3>
                <button
                    type="button"
                    onClick={addOption}
                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-gray-900 bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 transition-colors"
                >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Option
                </button>
            </div>
            <div className="p-4 md:p-6 space-y-6">

                {/* Options List */}
                {options.length > 0 ? (
                    <div className="space-y-4">
                        {options.map((option, index) => (
                            <div key={option.id} className="relative group bg-white border border-gray-200 rounded-lg p-5 hover:border-gray-400 transition-colors">
                                <div className="absolute top-2 right-2 opacity-70 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                                    <button
                                        type="button"
                                        onClick={() => removeOption(index)}
                                        title="Remove option"
                                        className="text-gray-400 hover:text-red-600 p-1"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                                    <div className="md:col-span-4">
                                        <Input
                                            label="Option Name *"
                                            type="text"
                                            value={option.name}
                                            onChange={(e) => updateOptionName(index, e.target.value)}
                                            placeholder="e.g. Color, Size"
                                        />
                                    </div>
                                    <div className="md:col-span-8">
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Option Values *</label>
                                        <div className="flex flex-wrap items-center gap-2">
                                            {option.values.map((val, vIndex) => (
                                                <span key={vIndex} className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-900 border border-gray-200">
                                                    {val}
                                                    <button
                                                        type="button"
                                                        onClick={() => removeOptionValue(index, vIndex)}
                                                        className="ml-1.5 text-gray-400 hover:text-gray-900"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </span>
                                            ))}

                                            <div className="flex items-center gap-1.5">
                                                <input
                                                    type="text"
                                                    value={optionInputs[option.id] ?? ''}
                                                    onChange={(e) =>
                                                        setOptionInputs((prev) => ({
                                                            ...prev,
                                                            [option.id]: e.target.value,
                                                        }))
                                                    }
                                                    placeholder="Add value (e.g. Gold, Silver)"
                                                    onBlur={() => commitOptionValue(index, option.id)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault()
                                                            commitOptionValue(index, option.id)
                                                        }
                                                    }}
                                                    className="block w-48 bg-white text-gray-900 placeholder:text-gray-400 rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 text-xs py-1.5 px-3"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => commitOptionValue(index, option.id)}
                                                    className="inline-flex items-center px-2.5 py-1.5 rounded-md text-xs font-medium bg-gray-900 text-white hover:bg-black transition-colors"
                                                >
                                                    <Plus className="w-3.5 h-3.5 mr-1" />
                                                    Add
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-lg bg-gray-50">
                        <p className="text-sm text-gray-500">No options added. Add options like Color or Size to generate variants.</p>
                    </div>
                )}

                {/* Generated Variants Table */}
                {options.length > 0 && (variants.length > 0 || totalPossibleCombinations > 0) && (
                    <div className="mt-8 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h4 className="text-sm font-medium text-gray-900 flex items-center">
                                        <ChevronRight className="w-4 h-4 text-gray-900 mr-1" />
                                        Variants ({variants.length} of {totalPossibleCombinations} active)
                                    </h4>
                                    {variants.length < totalPossibleCombinations && (
                                        <button
                                            type="button"
                                            onClick={restoreAllVariants}
                                            className="inline-flex items-center gap-1 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 px-2.5 py-1 rounded-md transition-colors"
                                        >
                                            <RotateCcw className="w-3 h-3" />
                                            Restore missing
                                        </button>
                                    )}
                                </div>
                                <p className="text-xs text-gray-600 mt-0.5">
                                    Remove any combinations you don&apos;t sell (e.g. sizes unavailable in a color), or set stock &amp; price per variant.
                                </p>
                            </div>

                            {filteredVariants.length > 1 && (
                                <div className="flex flex-wrap items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                                    <div className="flex items-center gap-1.5">
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            placeholder="Price"
                                            value={bulkPrice}
                                            onChange={(e) => setBulkPrice(e.target.value)}
                                            className="w-24 rounded-md border-gray-300 text-xs py-1 px-2 focus:border-gray-900 focus:ring-gray-900"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const parsed = parseFloat(bulkPrice)
                                                if (!isNaN(parsed) && parsed >= 0) {
                                                    applyToVariants('price', parsed, effectiveGroupFilter === '__all__' ? undefined : filteredIds)
                                                    setBulkPrice('')
                                                }
                                            }}
                                            className="px-2 py-1 text-xs font-medium rounded border border-gray-300 bg-white hover:bg-gray-100 text-gray-700"
                                        >
                                            Apply Price
                                        </button>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <input
                                            type="number"
                                            min="0"
                                            placeholder="Qty"
                                            value={bulkQuantity}
                                            onChange={(e) => setBulkQuantity(e.target.value)}
                                            className="w-20 rounded-md border-gray-300 text-xs py-1 px-2 focus:border-gray-900 focus:ring-gray-900"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const parsed = parseInt(bulkQuantity, 10)
                                                if (!isNaN(parsed) && parsed >= 0) {
                                                    applyToVariants('quantity', parsed, effectiveGroupFilter === '__all__' ? undefined : filteredIds)
                                                    setBulkQuantity('')
                                                }
                                            }}
                                            className="px-2 py-1 text-xs font-medium rounded border border-gray-300 bg-white hover:bg-gray-100 text-gray-700"
                                        >
                                            Apply Qty
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Group Filter Pills (e.g. All, Blue (10), Green (4), Red (5)) */}
                        {primaryOption && primaryOption.values.length > 1 && (
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setActiveGroupFilter('__all__')}
                                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                                        effectiveGroupFilter === '__all__'
                                            ? 'bg-gray-900 text-white border-gray-900'
                                            : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
                                    }`}
                                >
                                    All ({variants.length})
                                </button>
                                {primaryOption.values.map((val) => {
                                    const count = variants.filter((v) => v.options?.[primaryOption.name] === val).length
                                    return (
                                        <button
                                            key={val}
                                            type="button"
                                            onClick={() => setActiveGroupFilter(val)}
                                            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                                                effectiveGroupFilter === val
                                                    ? 'bg-gray-900 text-white border-gray-900'
                                                    : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
                                            }`}
                                        >
                                            {val} ({count})
                                        </button>
                                    )
                                })}
                            </div>
                        )}

                        {filteredVariants.length > 0 ? (
                            <div className="border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider pl-6">Variant</th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-36">Selling Price *</th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-40">SKU</th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">On-hand Qty *</th>
                                                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Images &amp; Details</th>
                                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider pr-6 w-16">Remove</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {filteredVariants.map(({ variant, index }) => (
                                                <tr key={variant.id || variant.option_signature || index} className="hover:bg-gray-50/50 transition-colors">
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900 pl-6">
                                                        {variant.title}
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                                        <div className="relative rounded-md shadow-sm">
                                                            <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                                                                <span className="text-gray-500 sm:text-xs">₹</span>
                                                            </div>
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                step="0.01"
                                                                value={variant.price}
                                                                onChange={(e) => {
                                                                    const next = e.target.value === '' ? 0 : parseFloat(e.target.value)
                                                                    updateVariant(index, 'price', isNaN(next) ? 0 : next)
                                                                }}
                                                                className="block w-full pl-6 rounded-md border-gray-300 focus:border-gray-900 focus:ring-gray-900 sm:text-sm py-1"
                                                            />
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                                        <input
                                                            type="text"
                                                            value={variant.sku}
                                                            onChange={(e) => updateVariant(index, 'sku', e.target.value)}
                                                            className="block w-full rounded-md border-gray-300 focus:border-gray-900 focus:ring-gray-900 sm:text-sm py-1"
                                                        />
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            value={variant.quantity}
                                                            onChange={(e) => {
                                                                const next = e.target.value === '' ? 0 : parseInt(e.target.value, 10)
                                                                updateVariant(index, 'quantity', isNaN(next) ? 0 : next)
                                                            }}
                                                            className="block w-full rounded-md border-gray-300 focus:border-gray-900 focus:ring-gray-900 sm:text-sm py-1"
                                                        />
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-center">
                                                        <div className="inline-flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => openVariantModal(variant.id, 'general')}
                                                                className={`inline-flex items-center px-2.5 py-1.5 border text-xs font-medium rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 ${variant.images.length > 0
                                                                    ? 'border-transparent text-gray-900 bg-gray-100 hover:bg-gray-200'
                                                                    : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                                                                    }`}
                                                            >
                                                                {variant.images[0] ? (
                                                                    <img
                                                                        src={variant.images[0]}
                                                                        alt={variant.title}
                                                                        className="w-4 h-4 rounded object-cover mr-1.5 border border-gray-300"
                                                                    />
                                                                ) : (
                                                                    <ImageIcon className="w-3.5 h-3.5 mr-1.5" />
                                                                )}
                                                                {variant.images.length > 0 ? `${variant.images.length}` : 'Add'}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => openVariantModal(variant.id, 'pricing')}
                                                                className="text-gray-700 hover:text-black text-xs font-medium underline-offset-2 hover:underline"
                                                            >
                                                                Details
                                                            </button>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap text-right pr-6">
                                                        <button
                                                            type="button"
                                                            onClick={() => removeVariantRow(variant.id)}
                                                            title={`Remove ${variant.title}`}
                                                            className="text-gray-400 hover:text-red-600 p-1 rounded transition-colors"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-6 border border-dashed border-gray-200 rounded-lg bg-gray-50">
                                <p className="text-xs text-gray-500">No active variants in this group. Click &ldquo;Restore missing&rdquo; above if you removed them by mistake.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
