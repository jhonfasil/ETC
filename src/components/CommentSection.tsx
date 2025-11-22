"use client";

import { useState, useEffect } from "react";
import { db } from "../lib/firebase";
import { collection, addDoc, query, where, orderBy, onSnapshot, deleteDoc, doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { useAuth } from "../context/AuthContext";
import { Heart, MessageSquare, Send, Trash2, Reply, User } from "lucide-react";
import Link from "next/link";

interface CommentSectionProps {
  targetId: string;
  targetType: "project" | "post";
}

export default function CommentSection({ targetId, targetType }: CommentSectionProps) {
  const { user, profile } = useAuth();
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");
  const [replyText, setReplyText] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [likes, setLikes] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);

  // 1. Fetch Comments & Likes
  useEffect(() => {
    if (!targetId) return;

    // Query comments for this specific post/project
    const q = query(
      collection(db, "comments"), 
      where("targetId", "==", targetId),
      orderBy("createdAt", "asc")
    );
    
    const unsubComments = onSnapshot(q, (snapshot) => {
      setComments(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    // Query likes
    const likesQuery = query(collection(db, "likes"), where("targetId", "==", targetId));
    const unsubLikes = onSnapshot(likesQuery, (snap) => {
      setLikes(snap.size);
      if (user) {
        const userLike = snap.docs.find(d => d.data().userId === user.uid);
        setHasLiked(!!userLike);
      }
    });

    return () => {
      unsubComments();
      unsubLikes();
    };
  }, [targetId, user]);

  // 2. Handle Like
  const handleLike = async () => {
    if (!user) return alert("Please login to like!");
    const likeId = `${targetId}_${user.uid}`;
    const likeRef = doc(db, "likes", likeId);

    if (hasLiked) {
      await deleteDoc(likeRef);
    } else {
      await setDoc(likeRef, { targetId, userId: user.uid, userEmail: user.email, targetType, createdAt: serverTimestamp() });
    }
  };

  // 3. Handle Comment Submit
  const handleComment = async (e: React.FormEvent, parentId: string | null = null) => {
    e.preventDefault();
    if (!user) return alert("Please login to comment!");
    const text = parentId ? replyText : newComment;
    if (!text.trim()) return;

    await addDoc(collection(db, "comments"), {
      content: text,
      targetId,
      targetType,
      userId: user.uid,
      userEmail: user.email,
      userRole: profile?.role || "user",
      parentId, // If replying, link to parent
      createdAt: serverTimestamp()
    });

    setNewComment("");
    setReplyText("");
    setReplyingTo(null);
  };

  // 4. Handle Delete (Admin or Owner)
  const handleDelete = async (commentId: string) => {
    if (confirm("Delete this comment?")) await deleteDoc(doc(db, "comments", commentId));
  };

  const rootComments = comments.filter(c => !c.parentId);
  const getReplies = (parentId: string) => comments.filter(c => c.parentId === parentId);

  return (
    <div className="mt-12 pt-8 border-t border-[#2A2A35]">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-2xl font-bold text-white flex items-center gap-2">
          <MessageSquare size={24} className="text-purple-500"/> Discussion ({comments.length})
        </h3>
        
        <button 
          onClick={handleLike} 
          className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${hasLiked ? "bg-pink-500/20 text-pink-500 border border-pink-500/50" : "bg-[#1E1E24] text-gray-400 border border-[#2A2A35] hover:text-white"}`}
        >
          <Heart size={20} fill={hasLiked ? "currentColor" : "none"} />
          <span>{likes} Likes</span>
        </button>
      </div>

      {/* New Comment Form */}
      {user ? (
        <form onSubmit={(e) => handleComment(e)} className="mb-10 flex gap-4">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex-shrink-0 flex items-center justify-center font-bold text-white">
            {user.email?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <textarea 
              value={newComment} 
              onChange={(e) => setNewComment(e.target.value)} 
              placeholder="Add to the discussion..." 
              className="w-full bg-[#15151C] border border-[#2A2A35] rounded-xl p-4 text-white focus:border-purple-500 outline-none min-h-[100px]"
            />
            <button className="mt-2 px-6 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-500 transition-colors flex items-center gap-2">
              <Send size={16} /> Post Comment
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-10 p-6 bg-[#15151C] rounded-xl border border-[#2A2A35] text-center">
          <p className="text-gray-400 mb-4">Join the community to leave a comment.</p>
          <Link href="/auth" className="px-6 py-2 bg-[#2A2A35] text-white rounded-lg hover:bg-purple-600 transition-colors">Login / Register</Link>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-6">
        {rootComments.map(comment => (
          <div key={comment.id} className="group animate-fade-in">
            <div className="flex gap-4">
              {/* Avatar */}
              <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-white ${comment.userRole === 'admin' ? 'bg-gradient-to-r from-yellow-500 to-orange-500' : 'bg-[#2A2A35]'}`}>
                {comment.userRole === 'admin' ? <User size={18} /> : comment.userEmail?.[0].toUpperCase()}
              </div>
              
              <div className="flex-1">
                <div className="bg-[#15151C] border border-[#2A2A35] rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      {/* Name Badge */}
                      <span className={`text-sm font-bold ${comment.userRole === 'admin' ? 'text-yellow-500' : 'text-white'}`}>
                        {comment.userRole === 'admin' ? 'Admin' : comment.userEmail?.split('@')[0]}
                      </span>
                      <span className="text-xs text-gray-500 ml-2">
                        {comment.createdAt?.toDate().toLocaleDateString()}
                      </span>
                    </div>
                    {/* Delete Button (Admin or Owner) */}
                    {(profile?.role === 'admin' || user?.uid === comment.userId) && (
                      <button onClick={() => handleDelete(comment.id)} className="text-gray-600 hover:text-red-400">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <p className="text-gray-300">{comment.content}</p>
                </div>

                {/* Reply Button (Anyone can reply) */}
                <div className="flex items-center gap-4 mt-2 ml-2">
                  {user && (
                    <button onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)} className="text-xs text-gray-500 hover:text-purple-400 flex items-center gap-1">
                      <Reply size={12} /> Reply
                    </button>
                  )}
                </div>

                {/* Reply Input */}
                {replyingTo === comment.id && (
                  <form onSubmit={(e) => handleComment(e, comment.id)} className="mt-4 flex gap-3 ml-4">
                     <input autoFocus type="text" value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Write a reply..." className="flex-1 bg-[#0F0F15] border border-[#2A2A35] rounded-lg px-4 py-2 text-sm text-white focus:border-purple-500 outline-none"/>
                     <button className="px-4 py-2 bg-purple-600 text-white rounded-lg text-xs font-bold">Reply</button>
                  </form>
                )}

                {/* Nested Replies */}
                <div className="ml-8 mt-4 space-y-4 border-l-2 border-[#2A2A35] pl-4">
                  {getReplies(comment.id).map(reply => (
                    <div key={reply.id} className="bg-[#15151C]/50 border border-[#2A2A35] rounded-lg p-3">
                      <div className="flex justify-between items-start mb-1">
                        <span className={`text-xs font-bold flex items-center gap-1 ${reply.userRole === 'admin' ? 'text-yellow-500' : 'text-gray-400'}`}>
                           {reply.userRole === 'admin' ? 'Admin Reply' : reply.userEmail?.split('@')[0]}
                        </span>
                        {(profile?.role === 'admin' || user?.uid === reply.userId) && (
                          <button onClick={() => handleDelete(reply.id)} className="text-gray-600 hover:text-red-400">
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                      <p className="text-sm text-gray-300">{reply.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}