import { Injectable } from '@nestjs/common';
import { QuestionPriority } from '../enums/question-priority.enum';

export const PRIORITY_RULES = {
  keywords: [
    {
      points: 50,
      terms: [
        'no recibi mi pedido',
        'compra desconocida',
        'fraude',
        'pedido no entregado',
        'cobro duplicado',
      ],
    },
    {
      points: 30,
      terms: [
        'producto roto',
        'defectuoso',
        'reclamo',
        'devolucion',
        'reembolso',
        'producto incorrecto',
      ],
    },
    { points: 10, terms: ['cambio de talle', 'consulta de envio', 'demora'] },
  ],
  waiting: [
    { hours: 48, points: 40 },
    { hours: 24, points: 25 },
    { hours: 12, points: 15 },
    { hours: 6, points: 5 },
  ],
  value: [
    { amount: 500000, points: 20 },
    { amount: 200000, points: 10 },
    { amount: 100000, points: 5 },
  ],
} as const;

@Injectable()
export class QuestionPriorityService {
  // The highest matching keyword and exactly one wait/value range prevent score inflation.
  evaluate(body: string, createdAt: Date, orderAmount: number, now = new Date()) {
    const text = body
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('es-AR');
    const keyword =
      PRIORITY_RULES.keywords.find((rule) => rule.terms.some((term) => text.includes(term)))
        ?.points ?? 0;
    const hours = Math.max(0, now.getTime() - createdAt.getTime()) / 3_600_000;
    const waiting = PRIORITY_RULES.waiting.find((rule) => hours > rule.hours)?.points ?? 0;
    const value = PRIORITY_RULES.value.find((rule) => orderAmount >= rule.amount)?.points ?? 0;
    const score = keyword + waiting + value;
    return {
      score,
      priority:
        score >= 70
          ? QuestionPriority.CRITICAL
          : score >= 40
            ? QuestionPriority.HIGH
            : score >= 20
              ? QuestionPriority.MEDIUM
              : QuestionPriority.LOW,
    };
  }
}
