import { useState } from 'react';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../firebase';

function timeAgo(date) {
  if (!date) return '';
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return '방금 전';
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
  return `${Math.floor(diff / 86400)}일 전`;
}

export default function PostCard({ post }) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(post.likes || 0);

  const handleLike = async () => {
    if (liked) return;
    setLiked(true);
    setCount((c) => c + 1);
    await updateDoc(doc(db, 'posts', post.id), { likes: increment(1) });
  };

  return (
    <div className="post-card">
      <div className="post-header">
        <span className="post-nickname">{post.nickname || '익명'}</span>
        <span className="post-time">{timeAgo(post.createdAt?.toDate())}</span>
      </div>
      <p className="post-content">{post.content}</p>
      <div className="post-footer">
        <button
          className={`like-btn${liked ? ' liked' : ''}`}
          onClick={handleLike}
          title={liked ? '이미 좋아요 했어요' : '좋아요'}
        >
          {liked ? '❤️' : '🤍'} {count}
        </button>
      </div>
    </div>
  );
}
