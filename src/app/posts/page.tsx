"use client";

import { useEffect, useState } from "react";
import { db } from "../../lib/firebase";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { FileText, Calendar, ArrowRight, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function PostsPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate().toLocaleDateString() || "Recently",
        }));
        setPosts(data);
        setLoading(false);
      }, (err) => { setError(err.message); setLoading(false); });
      return () => unsubscribe();
    } catch (err: any) { setError(err.message); setLoading(false); }
  }, []);

  if (loading) return <div className="flex justify-center h-[50vh] items-center"><div className="animate-spin h-10 w-10 border-2 border-purple-500 rounded-full border-t-transparent"/></div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-white">Latest Articles</h2>
        <p className="text-gray-400">Insights, tutorials, and updates from the developer world.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {posts.map((post) => (
          <article key={post.id} className="group bg-[#15151C] border border-[#2A2A35] rounded-xl p-6 hover:border-purple-500/30 transition-all duration-300">
            <div className="flex items-center gap-3 text-xs text-purple-400 mb-3 font-medium tracking-wider uppercase">
              <FileText size={14} /><span>Blog Post</span><span className="text-gray-600">•</span><span className="flex items-center gap-1 text-gray-500"><Calendar size={12} /> {post.createdAt}</span>
            </div>
            
            {/* Link using Slug if available */}
            <Link href={`/posts/${post.slug || post.id}`}>
              <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-purple-400 transition-colors cursor-pointer">{post.title}</h3>
            </Link>
            
            <p className="text-gray-400 leading-relaxed mb-6 line-clamp-3">{post.content}</p>

            <Link href={`/posts/${post.slug || post.id}`} className="text-sm font-medium text-white flex items-center gap-2 group-hover:text-purple-400 transition-colors w-fit">
              Read Full Article <ArrowRight size={16} />
            </Link>
          </article>
        ))}
        
        {posts.length === 0 && (
          <div className="text-center py-20 text-gray-500 bg-[#15151C] rounded-xl border border-[#2A2A35] border-dashed">
            <p>No posts yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}