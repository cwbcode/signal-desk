import { z } from 'zod';
import {
  SOURCE_TYPES,
  LEAD_STATUSES,
  JOB_STATUSES,
  URGENCY_LEVELS,
  BUDGET_SIGNALS,
} from '@/lib/types';

export const createLeadSchema = z.object({
  customerName: z.string().min(1, 'Customer name is required').max(200),
  customerContact: z.string().max(200).default(''),
  sourceType: z.enum(SOURCE_TYPES).default('OTHER'),
  sourceLabel: z.string().max(200).default(''),
  title: z.string().min(1, 'Title is required').max(300),
  rawMessage: z.string().max(5000).default(''),
  requestedServiceType: z.string().max(200).default(''),
  urgency: z.enum(URGENCY_LEVELS).default('MEDIUM'),
  budgetSignal: z.enum(BUDGET_SIGNALS).default('UNKNOWN'),
  locationText: z.string().max(500).default(''),
  estimatedValue: z.coerce.number().positive().optional().nullable(),
  notes: z.string().max(5000).default(''),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;

export const updateLeadSchema = z.object({
  customerName: z.string().min(1).max(200).optional(),
  customerContact: z.string().max(200).optional(),
  sourceType: z.enum(SOURCE_TYPES).optional(),
  sourceLabel: z.string().max(200).optional(),
  title: z.string().min(1).max(300).optional(),
  rawMessage: z.string().max(5000).optional(),
  requestedServiceType: z.string().max(200).optional(),
  urgency: z.enum(URGENCY_LEVELS).optional(),
  budgetSignal: z.enum(BUDGET_SIGNALS).optional(),
  locationText: z.string().max(500).optional(),
  estimatedValue: z.coerce.number().positive().optional().nullable(),
  notes: z.string().max(5000).optional(),
  normalizedSummary: z.string().max(2000).optional(),
  aiDraftReply: z.string().max(5000).optional(),
  status: z.enum(LEAD_STATUSES).optional(),
  followUpDate: z.coerce.date().optional().nullable(),
});

export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;

export const createJobSchema = z.object({
  leadId: z.string().optional().nullable(),
  title: z.string().min(1, 'Title is required').max(300),
  serviceType: z.string().max(200).default(''),
  customerName: z.string().min(1, 'Customer name is required').max(200),
  locationText: z.string().max(500).default(''),
  status: z.enum(JOB_STATUSES).default('QUOTED'),
  quotedAmount: z.coerce.number().positive().optional().nullable(),
  finalAmount: z.coerce.number().positive().optional().nullable(),
  scheduledDate: z.coerce.date().optional().nullable(),
  completedDate: z.coerce.date().optional().nullable(),
  notes: z.string().max(5000).default(''),
});

export type CreateJobInput = z.infer<typeof createJobSchema>;

export const updateJobSchema = z.object({
  leadId: z.string().optional().nullable(),
  title: z.string().min(1).max(300).optional(),
  serviceType: z.string().max(200).optional(),
  customerName: z.string().min(1).max(200).optional(),
  locationText: z.string().max(500).optional(),
  status: z.enum(JOB_STATUSES).optional(),
  quotedAmount: z.coerce.number().positive().optional().nullable(),
  finalAmount: z.coerce.number().positive().optional().nullable(),
  scheduledDate: z.coerce.date().optional().nullable(),
  completedDate: z.coerce.date().optional().nullable(),
  notes: z.string().max(5000).optional(),
});

export type UpdateJobInput = z.infer<typeof updateJobSchema>;

export const updateSettingsSchema = z.object({
  businessName: z.string().min(1).max(200).optional(),
  defaultReplyTone: z.string().min(1).max(100).optional(),
  defaultFollowUpDays: z.coerce.number().int().min(1).max(30).optional(),
  currencySymbol: z.string().min(1).max(5).optional(),
  theme: z.string().min(1).max(50).optional(),
});

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
