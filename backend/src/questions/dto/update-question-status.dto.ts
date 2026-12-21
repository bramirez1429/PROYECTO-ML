import { IsEnum } from 'class-validator';
import { QuestionStatus } from '../enums/question-status.enum';
export class UpdateQuestionStatusDto {
  @IsEnum(QuestionStatus) status!: QuestionStatus;
}
