"use client";

import { useEffect, useState } from "react";
import { db } from "../lib/firebase";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { Github, ExternalLink, ArrowRight, Layers } from "lucide-react";
import Link from "next/link"; 

export default function HomePage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    try {
      const q = query(collection(db, "projects"), orderBy("createdAt", "desc"));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setProjects(data);
        setLoading(false);
      }, (err) => { setError(err.message); setLoading(false); });
      return () => unsubscribe();
    } catch (err: any) { setError(err.message); setLoading(false); }
  }, []);

  // Dynamic Category Extraction
  // This automatically finds all unique categories from your database
  const allCategories = ["All", ...Array.from(new Set(projects.map(p => p.category).filter(Boolean)))];

  if (loading) return <div className="flex justify-center h-[50vh] items-center"><div className="animate-spin h-10 w-10 border-2 border-purple-500 rounded-full border-t-transparent"/></div>;

  // Filter Logic
  const filteredProjects = filter === "All" ? projects : projects.filter(p => p.category === filter);

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-fade-in">
      <title>ETCStack | Web Development Tutorials & Source Codes</title>
      
      {/* Hero / Filter Section */}
      <div className="space-y-6">
        <div className="text-center md:text-left">
          <h2 className="text-4xl font-bold text-white mb-2">Web Development Projects</h2>
          <p className="text-gray-400">Discover full-stack projects with source code.</p>
        </div>
        
        {/* Beautiful Filter Tabs */}
        <div className="flex flex-wrap gap-3 pb-2 border-b border-[#2A2A35]">
          {allCategories.map((cat) => (
            <button 
              key={cat} 
              onClick={() => setFilter(cat)} 
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                filter === cat 
                  ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/20 scale-105" 
                  : "bg-[#15151C] text-gray-400 border border-[#2A2A35] hover:bg-[#1E1E24] hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredProjects.map((project) => (
          <div key={project.id} className="group bg-[#15151C] border border-[#2A2A35] rounded-2xl overflow-hidden hover:border-purple-500/30 hover:shadow-2xl hover:shadow-purple-500/10 transition-all duration-500 flex flex-col h-full">
            
            {/* Image Link - Uses Slug if available, otherwise ID */}
            <Link href={`/projects/${project.slug || project.id}`} className="relative h-56 overflow-hidden block cursor-pointer">
              <img 
                src={project.image || "https://placehold.co/600x400/1e1e24/FFF?text=No+Image"} 
                alt={project.title} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-transparent transition-colors" />
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-black/50 text-white backdrop-blur-md border border-white/10">
                  {project.category}
                </span>
              </div>
            </Link>

            <div className="p-6 flex flex-col flex-1">
              {/* Title Link */}
              <Link href={`/projects/${project.slug || project.id}`}>
                 <h3 className="text-xl font-bold text-white mb-3 group-hover:text-purple-400 transition-colors cursor-pointer line-clamp-1">
                   {project.title}
                 </h3>
              </Link>
              
              <p className="text-gray-400 text-sm mb-6 line-clamp-2 flex-1 leading-relaxed">
                {project.description}
              </p>
              
              {/* Footer */}
              <div className="flex items-center justify-between mt-auto pt-4 border-t border-[#2A2A35]">
                <Link 
                  href={`/projects/${project.slug || project.id}`} 
                  className="flex items-center gap-2 text-xs font-bold text-purple-400 hover:text-white transition-colors uppercase tracking-wider"
                >
                  View Details <ArrowRight size={14} />
                </Link>
                <div className="flex gap-3">
                  {project.link && (
                    <a href={project.link} className="text-gray-500 hover:text-white transition-colors" aria-label="Source Code">
                      <Github size={18} />
                    </a>
                  )}
                  {project.liveLink && (
                    <a href={project.liveLink} className="text-gray-500 hover:text-white transition-colors" aria-label="Live Demo">
                      <ExternalLink size={18} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Empty State */}
        {filteredProjects.length === 0 && (
          <div className="col-span-full text-center py-20 text-gray-500 bg-[#15151C] rounded-xl border border-[#2A2A35] border-dashed">
            <Layers size={48} className="mx-auto mb-4 opacity-20" />
            <p>No projects found in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
}