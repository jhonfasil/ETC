"use client";

import { useEffect, useState } from "react";
import { db } from "../../lib/firebase";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { Search, Code, ChevronRight, Layers } from "lucide-react";

export default function SourceCodePage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const q = query(collection(db, "projects"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setProjects(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Search Logic
  const filteredProjects = projects.filter(p => 
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.category?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-white">Source Code</h2>
        <p className="text-gray-400">
          Browse and download source code for all available projects.
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-purple-500 transition-colors" size={20} />
        <input 
          type="text" 
          placeholder="Search project by name..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[#15151C] border border-[#2A2A35] rounded-xl pl-12 pr-4 py-4 text-white focus:border-purple-500 outline-none transition-colors placeholder:text-gray-600"
        />
      </div>

      {/* List View */}
      <div className="space-y-3">
        {filteredProjects.map((project) => (
          <div 
            key={project.id}
            className="flex items-center justify-between p-4 rounded-xl bg-[#15151C] border border-[#2A2A35] hover:border-purple-500/30 transition-all group"
          >
            <div className="flex items-center gap-4">
              {/* Icon / Thumbnail */}
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center border border-[#2A2A35] overflow-hidden">
                {project.image ? (
                  <img src={project.image} alt="icon" className="w-full h-full object-cover opacity-80" />
                ) : (
                  <Code size={24} className="text-purple-500" />
                )}
              </div>
              
              {/* Text Info */}
              <div>
                <h4 className="text-white font-semibold group-hover:text-purple-400 transition-colors">
                  {project.title}
                </h4>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="bg-[#1E1E24] px-2 py-0.5 rounded border border-[#2A2A35]">
                    {project.category || "Full Stack"}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Button */}
            <a 
              href={project.link || "#"}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1E1E24] text-gray-300 border border-[#2A2A35] hover:bg-purple-500 hover:text-white hover:border-purple-500 transition-all text-sm font-medium"
            >
              Get Code <ChevronRight size={16} />
            </a>
          </div>
        ))}

        {filteredProjects.length === 0 && (
          <div className="text-center py-10 text-gray-500">
            <Layers size={32} className="mx-auto mb-2 opacity-20" />
            <p>No source code found matching "{search}"</p>
          </div>
        )}
      </div>
    </div>
  );
}