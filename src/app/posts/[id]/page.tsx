"use client";

import { useEffect, useState } from "react";
import { db } from "../../../lib/firebase";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { useParams, useRouter } from "next/navigation";
import { Calendar, ArrowLeft, Share2 } from "lucide-react";
import CommentSection from "../../../components/CommentSection";

export default function SinglePostPage() {
  const { id } = useParams(); // This 'id' param will now hold the slug (e.g., "my-first-post")
  const router = useRouter();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchPost = async () => {
      setLoading(true);
      try {
        // 1. Try fetching by SLUG first (Clean URLs)
        const q = query(collection(db, "posts"), where("slug", "==", id));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const docData = querySnapshot.docs[0];
          setPost({ 
            id: docData.id, 
            ...docData.data(), 
            createdAt: docData.data().createdAt?.toDate().toLocaleDateString() 
          });
        } else {
          // 2. Fallback: Try fetching by Doc ID (for older posts)
          const docRef = doc(db, "posts", id as string);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setPost({ 
              id: docSnap.id, 
              ...docSnap.data(), 
              createdAt: docSnap.data().createdAt?.toDate().toLocaleDateString() 
            });
          }
        }
      } catch (error) {
        console.error("Error fetching post:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  if (loading) return <div className="text-center py-20">Loading Article...</div>;
  if (!post) return <div className="text-center py-20">Article not found.</div>;

  return (
    <article className="max-w-3xl mx-auto animate-fade-in pb-20">
      {/* Dynamic Title for Browser Tab */}
      <title>{post.title} | ETCstack Blog</title>
      
      <button 
        onClick={() => router.back()} 
        className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"
      >
        <ArrowLeft size={20} /> Back to Articles
      </button>

      <header className="mb-8 border-b border-[#2A2A35] pb-8">
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
            Blog
          </span>
          <span className="flex items-center gap-1">
            <Calendar size={14} /> {post.createdAt}
          </span>
        </div>
        <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight mb-6">
          {post.title}
        </h1>
      </header>

      <div className="prose prose-invert prose-lg max-w-none text-gray-300 leading-relaxed whitespace-pre-wrap">
        {post.content}
      </div>

      <div className="mt-12 pt-8 border-t border-[#2A2A35] flex items-center justify-between">
        <p className="text-gray-400 text-sm">Thanks for reading!</p>
        <button className="flex items-center gap-2 text-purple-400 hover:text-white transition-colors">
          <Share2 size={18} /> Share Article
        </button>
      </div>

      {/* --- COMMENT SECTION --- */}
      <CommentSection targetId={post.id} targetType="post" />
    </article>
  );
}