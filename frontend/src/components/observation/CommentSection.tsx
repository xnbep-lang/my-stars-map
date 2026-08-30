import { useState } from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { formatRelativeShort } from '@/lib/utils';
import type { Comment } from '@/types';

interface CommentSectionProps {
  comments: Comment[];
  isLoading: boolean;
  onAdd: (text: string) => void;
  isAdding: boolean;
}

export function CommentSection({ comments, isLoading, onAdd, isAdding }: CommentSectionProps) {
  const [draft, setDraft] = useState('');

  const submit = () => {
    const text = draft.trim();
    if (!text) return;
    onAdd(text);
    setDraft('');
  };

  return (
    <div className="px-4 pb-4">
      <h3 className="mb-2 font-display text-sm text-star-dim">
        Comments{comments.length > 0 && ` (${comments.length})`}
      </h3>

      {isLoading ? (
        <p className="text-sm text-star-dim">Loading comments…</p>
      ) : comments.length === 0 ? (
        <p className="text-sm text-star-dim">No comments yet — be the first to say something.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {comments.map((comment) => (
            <li key={comment.id} className="flex gap-2">
              <Avatar author={comment.author} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-medium text-star">{comment.author.name}</span>
                  <span className="data-readout text-[11px] text-star-dim">{formatRelativeShort(comment.createdAt)}</span>
                </div>
                <p className="text-sm text-star-dim">{comment.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex items-center gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder="Add a comment…"
          className="min-w-0 flex-1 rounded-full border border-space-line bg-space-deep px-3 py-2 text-sm text-star placeholder:text-star-dim focus:outline-none"
        />
        <button
          type="button"
          onClick={submit}
          disabled={isAdding || !draft.trim()}
          className="shrink-0 rounded-full bg-nebula-warm px-4 py-2 text-sm font-medium text-space-void disabled:opacity-40"
        >
          Post
        </button>
      </div>
    </div>
  );
}
