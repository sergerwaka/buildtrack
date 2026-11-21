import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as paymentsService from './payments.service';
import { createPaymentSchema, updatePaymentSchema, listPaymentsQuerySchema } from './payments.validator';
import { AppError } from '../../utils/AppError';

function parse<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (e) {
    throw new AppError(400, 'Validation failed', 'VALIDATION_ERROR', e);
  }
}

export const listPayments = asyncHandler(async (req: Request, res: Response) => {
  const query = parse(listPaymentsQuerySchema, req.query);
  const result = await paymentsService.listPayments(query, req.user!);
  res.status(200).json({ success: true, data: result });
});

export const getPayment = asyncHandler(async (req: Request, res: Response) => {
  const payment = await paymentsService.getPayment(String(req.params.id), req.user!);
  res.status(200).json({ success: true, data: payment });
});

export const createPayment = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(createPaymentSchema, req.body);
  const payment = await paymentsService.createPayment(input, req.user!);
  res.status(201).json({ success: true, message: 'Payment recorded', data: payment });
});

export const updatePayment = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(updatePaymentSchema, req.body);
  const payment = await paymentsService.updatePayment(String(req.params.id), input, req.user!);
  res.status(200).json({ success: true, message: 'Payment updated', data: payment });
});

export const getSummary = asyncHandler(async (req: Request, res: Response) => {
  const summary = await paymentsService.getPaymentSummary(req.user!);
  res.status(200).json({ success: true, data: summary });
});
