/** 技能详情下的公开评论（localStorage） */
export type SkillComment = {
  id: string;
  skillTargetId: string;
  /** 回复哪一条评论；为 null 表示顶层评论 */
  parentId: string | null;
  body: string;
  createdAt: number;
  authorUserLabel: string;
  authorDisplayName: string;
  authorAvatarDataUrl: string | null;
};

/** 站内通知 */
export type InboxItem = {
  id: string;
  type: 'comment_on_skill';
  recipientLabel: string;
  skillId: string;
  skillTitle: string;
  commentId: string;
  preview: string;
  fromDisplayName: string;
  createdAt: number;
  read: boolean;
};
