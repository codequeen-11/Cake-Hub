import { z } from 'zod';

export const USER_ROLES = [
  'SUPER_ADMIN',
  'BAKERY_OWNER',
  'BAKERY_STAFF',
  'CUSTOMER',
] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ORDER_STATUSES = [
  'PENDING',
  'DEPOSIT_SUBMITTED',
  'CONFIRMED',
  'IN_PREPARATION',
  'READY',
  'COMPLETED',
  'CANCELLED',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const FULFILLMENT_TYPES = ['PICKUP', 'DELIVERY'] as const;
export type FulfillmentType = (typeof FULFILLMENT_TYPES)[number];

export const DEPOSIT_STATUSES = ['PENDING', 'VERIFIED', 'REJECTED'] as const;
export type DepositStatus = (typeof DEPOSIT_STATUSES)[number];

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});
export type LoginInput = z.infer<typeof LoginSchema>;

export const RegisterBakerySchema = z.object({
  bakeryName: z.string().min(2).max(100),
  slug: z
    .string()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain lowercase letters, numbers, and hyphens only'),
  phone: z.string().min(7).max(20),
  city: z.string().min(2).max(60).default('Addis Ababa'),
  ownerName: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(6),
});
export type RegisterBakeryInput = z.infer<typeof RegisterBakerySchema>;

export const SelectedOptionSchema = z.object({
  groupName: z.string(),
  optionLabel: z.string(),
  priceDelta: z.number().nonnegative(),
});

export const CreateOrderItemSchema = z.object({
  cakeId: z.string().min(1),
  quantity: z.number().int().min(1).max(20).default(1),
  selectedOptions: z.array(SelectedOptionSchema).default([]),
  customText: z.string().max(200).optional(),
  referenceImageUrl: z.string().min(1).optional(),
});

export const CreateOrderSchema = z.object({
  customerName: z.string().min(2).max(100),
  customerPhone: z.string().min(7).max(25),
  fulfillmentType: z.enum(FULFILLMENT_TYPES),
  deliveryAddress: z.string().max(250).optional(),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  notes: z.string().max(500).optional(),
  items: z.array(CreateOrderItemSchema).min(1),
});
export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;

export const SubmitDepositSchema = z.object({
  orderNumber: z.string().min(3),
  customerPhone: z.string().min(7),
  amount: z.number().positive(),
  method: z.string().min(2).max(50),
  referenceCode: z.string().max(100).optional(),
  receiptImageUrl: z.string().optional(),
});
export type SubmitDepositInput = z.infer<typeof SubmitDepositSchema>;

export function formatETB(amount: number | string): string {
  const num = typeof amount === 'string' ? Number(amount) : amount;
  return `${num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ETB`;
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const cleaned = phone.replace(/[^\d]/g, '');
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}

export function buildTelegramLink(username: string, message?: string): string {
  const handle = username.replace(/^@/, '');
  return message
    ? `https://t.me/${handle}?text=${encodeURIComponent(message)}`
    : `https://t.me/${handle}`;
}
