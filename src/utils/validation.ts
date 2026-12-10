import type { OrderForm } from '../types/app'
import { MAX_ORDER_QUANTITY } from '../types/app'

/** Maximum order quantity shared with the order form. */
export { MAX_ORDER_QUANTITY }

/** Minimum acceptable length for a customer name. */
export const MIN_NAME_LENGTH = 2

/** Accepted file extensions per print service. */
export interface FileAcceptOptions {
  accepted: string[]
  maxSize: number
}

/** Result of running a single validation rule. */
export interface RuleResult {
  valid: boolean
  error?: string
}

/** Map of field name to its first error message. */
export type FieldErrors = Record<string, string>

/** Run a list of rules and return the first failure. */
export function runRules(rules: { test: () => boolean; message: string }[]): RuleResult {
  for (const rule of rules) {
    if (!rule.test()) return { valid: false, error: rule.message }
  }
  return { valid: true }
}

/** Value is present and not whitespace-only. */
export function requiredValue(value: unknown): boolean {
  if (value === null || value === undefined) return false
  if (typeof value === 'string') return value.trim().length > 0
  return Number.isFinite(value)
}

/** Customer name: not empty, at least 2 characters, valid characters only. */
export function validCustomerName(value: unknown): boolean {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (trimmed.length < MIN_NAME_LENGTH) return false
  return /^[\p{L}\s.'-]+$/u.test(trimmed)
}

/** Contact number: 7 to 15 digits (spaces, dashes, plus ignored). */
export function validContactNumber(value: unknown): boolean {
  if (typeof value !== 'string') return false
  const digits = String(value).replace(/\D/g, '')
  return digits.length >= 7 && digits.length <= 15
}

/** Email address: optional, but valid format when provided. */
export function validEmailAddress(value: unknown): boolean {
  if (typeof value !== 'string') return true
  if (!value.trim()) return true
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

/** Quantity: positive integer within application limits. */
export function validQuantity(value: unknown): boolean {
  if (typeof value !== 'number' || !Number.isInteger(value)) return false
  return value >= 1 && value <= MAX_ORDER_QUANTITY
}

/** Non-negative finite number (used for prices/rates). */
export function validNonNegativeNumber(value: unknown): boolean {
  const number = Number(value)
  return Number.isFinite(number) && number >= 0
}

/** File upload: presence, supported format, and size limit. */
export function validFileSelection(
  file: File | null,
  options: FileAcceptOptions,
): { valid: boolean; error?: string } {
  if (!file) return { valid: false, error: 'Choose a file to upload.' }
  const extension = `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`
  if (!options.accepted.includes(extension)) {
    return { valid: false, error: 'This file format is not supported.' }
  }
  if (file.size > options.maxSize) {
    return { valid: false, error: 'This file is too large. Maximum size is 10 MB.' }
  }
  return { valid: true }
}

/**
 * Validate every field of the print order form.
 * Returns a map of field name to error message. Empty map means valid.
 */
export function validateOrderForm(form: OrderForm, unitPrice: number | null): FieldErrors {
  const errors: FieldErrors = {}

  if (!requiredValue(form.customerName)) {
    errors.customerName = 'Full name is required.'
  } else if (!validCustomerName(form.customerName)) {
    errors.customerName = 'Enter a valid full name using letters, spaces, hyphens, or apostrophes.'
  }

  if (!requiredValue(form.contactNumber)) {
    errors.contactNumber = 'Contact number is required.'
  } else if (!validContactNumber(form.contactNumber)) {
    errors.contactNumber = 'Enter a valid contact number (7 to 15 digits).'
  }

  if (!validEmailAddress(form.email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!validQuantity(form.quantity)) {
    errors.quantity = `Quantity must be between 1 and ${MAX_ORDER_QUANTITY}.`
  }

  if (unitPrice === null) {
    errors.service = 'This printing option is currently unavailable. Choose another print specification.'
  }

  return errors
}

/**
 * Validate the price acceptance and file attachment cross-cutting rules.
 * Returns the first error message, or an empty string when valid.
 */
export function validateOrderSubmission({
  acceptedPrice,
  unitPrice,
  uploadedFile,
}: {
  acceptedPrice: boolean
  unitPrice: number | null
  uploadedFile: File | null
}): string {
  if (!acceptedPrice || unitPrice === null) {
    return 'Review the final price and accept it before submitting.'
  }
  if (!uploadedFile) {
    return 'Upload a file to continue.'
  }
  return ''
}

