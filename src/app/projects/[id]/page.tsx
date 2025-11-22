"use client";

import { useEffect, useState } from "react";
import { db } from "../../../lib/firebase";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { useParams, useRouter } from "next/navigation";
import { Github, ExternalLink, ArrowLeft, Calendar, Layers } from "lucide-react";
import CommentSection from "../../../components/CommentSection";

// Helper: Ensures links work even if Admin forgot "https://"
const ensureAbsoluteUrl = (url: string) => {
  if (!url) return '#';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `https://${url}`;
};

export default function ProjectDetailPage() {
  const { id } = useParams(); 
  const router = useRouter();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchProject = async () => {
      setLoading(true);
      try {
        // 1. Try fetching by SLUG first
        const q = query(collection(db, "projects"), where("slug", "==", id));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const docData = querySnapshot.docs[0];
          setProject({ id: docData.id, ...docData.data() });
        } else {
          // 2. Fallback: Try fetching by Doc ID
          const docRef = doc(db, "projects", id as string);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setProject({ id: docSnap.id, ...docSnap.data() });
          }
        }
      } catch (error) {
        console.error("Error fetching project:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProject();
  }, [id]);

  if (loading) return <div className="text-center py-20">Loading Project...</div>;
  if (!project) return <div className="text-center py-20">Project not found.</div>;

  return (
    <div className="max-w-4xl mx-auto animate-fade-in pb-20">
      <title>{project.title} | Project Details</title>
      <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-400 hover:text-white mb-6">
        <ArrowLeft size={20} /> Back to Projects
      </button>

      <article className="bg-[#15151C] border border-[#2A2A35] rounded-2xl overflow-hidden">
        <div className="h-64 md:h-96 w-full relative">
          <img 
            src={project.image || "https://placehold.co/800x400/1e1e24/FFF?text=No+Image"} 
            alt={project.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#15151C] via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6">
            <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/50 text-sm font-medium mb-3 inline-block">
              {project.category}
            </span>
            <h1 className="text-3xl md:text-5xl font-bold text-white">{project.title}</h1>
          </div>
        </div>

        <div className="p-8">
          {/* Links Section */}
          <div className="flex flex-wrap gap-4 mb-8 border-b border-[#2A2A35] pb-8">
             {project.link && (
               <a 
                 href={ensureAbsoluteUrl(project.link)} 
                 className="flex items-center gap-2 px-6 py-3 bg-[#1E1E24] text-white rounded-xl border border-[#2A2A35] hover:bg-gray-800 transition-colors"
               >
                 <Github size={20} /> Source Code
               </a>
             )}
             {project.liveLink && (
               <a 
                 href={ensureAbsoluteUrl(project.liveLink)} 
                 className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold shadow-lg hover:opacity-90 transition-opacity"
               >
                 <ExternalLink size={20} /> Live Demo
               </a>
             )}
          </div>

          <div className="prose prose-invert max-w-none text-gray-300 leading-relaxed whitespace-pre-wrap mb-8">
            {project.description}
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1"><Calendar size={14} /> Added {project.createdAt?.toDate().toLocaleDateString()}</span>
            <span className="flex items-center gap-1"><Layers size={14} /> {project.category}</span>
          </div>
        </div>
      </article>

      <CommentSection targetId={project.id} targetType="project" />
    </div>
  );
}