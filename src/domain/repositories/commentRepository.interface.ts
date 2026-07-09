import { Comment } from '@/domain/model/comment';

export interface ICommentRepository {
  insert(comment: Comment): Promise<Comment>;
  findByIssueId(issueId: string): Promise<Comment[]>;
}
