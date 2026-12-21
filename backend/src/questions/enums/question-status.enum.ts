export enum QuestionStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
}

export function canTransitionQuestionStatus(from: QuestionStatus, to: QuestionStatus): boolean {
  return (
    from === to ||
    (from === QuestionStatus.OPEN &&
      [QuestionStatus.IN_PROGRESS, QuestionStatus.RESOLVED].includes(to)) ||
    (from === QuestionStatus.IN_PROGRESS &&
      [QuestionStatus.OPEN, QuestionStatus.RESOLVED].includes(to)) ||
    (from === QuestionStatus.RESOLVED &&
      [QuestionStatus.OPEN, QuestionStatus.IN_PROGRESS].includes(to))
  );
}
