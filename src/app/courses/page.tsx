"use client";

import { useEffect, useState } from "react";
import { db } from "../../lib/firebase";
import { collection, query, orderBy, onSnapshot, where } from "firebase/firestore";
import { MonitorPlay, Layers, ExternalLink, Youtube } from "lucide-react";
import Link from "next/link";

// Helper to extract video ID from any YouTube URL (Standard, Short, Embed)
const getYouTubeId = (url: string) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

export default function CoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Fetch all projects sorted by date
    const q = query(collection(db, "projects"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        // 2. Filter ON CLIENT SIDE to find projects with valid YouTube links
        // (We do this here to avoid complex Firestore indexes for now)
        .filter((proj: any) => proj.youtube && proj.youtube.length > 10); 
      
      setCourses(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center h-[50vh] items-center">
        <div className="animate-spin h-10 w-10 border-2 border-purple-500 rounded-full border-t-transparent"/>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
      <title>Courses & Tutorials | ETCStack</title>
      
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-white flex items-center gap-3">
          <Youtube className="text-red-500" size={32} /> 
          Video Tutorials & Courses
        </h2>
        <p className="text-gray-400">Watch step-by-step guides and full courses for our projects.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {courses.map((course) => {
          const videoId = getYouTubeId(course.youtube);
          return (
            <div key={course.id} className="bg-[#15151C] border border-[#2A2A35] rounded-xl overflow-hidden hover:border-purple-500/30 transition-all shadow-lg hover:shadow-purple-500/10">
              {/* Video Embed Container - 16:9 Aspect Ratio */}
              <div className="relative pt-[56.25%] bg-black">
                {videoId ? (
                  <iframe 
                    src={`https://www.youtube.com/embed/${videoId}`}
                    className="absolute top-0 left-0 w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title={course.title}
                  />
                ) : (
                  <div className="absolute top-0 left-0 w-full h-full flex flex-col items-center justify-center text-gray-500 bg-[#0a0a0e]">
                    <MonitorPlay size={32} className="mb-2 opacity-50"/>
                    <span>Video Unavailable</span>
                  </div>
                )}
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-medium border border-purple-500/50 backdrop-blur-md">
                    {course.category}
                  </span>
                  <Link 
                    href={`/projects/${course.slug || course.id}`} 
                    className="text-gray-400 hover:text-white text-sm flex items-center gap-1 transition-colors"
                  >
                    View Project <ExternalLink size={14}/>
                  </Link>
                </div>
                
                <h3 className="text-xl font-bold text-white mb-2 line-clamp-1">{course.title}</h3>
                <p className="text-gray-400 text-sm line-clamp-2 mb-4">{course.description}</p>
                
                {course.link && (
                   <div className="pt-4 border-t border-[#2A2A35]">
                      <a 
                        href={course.link} 
                        target="_blank" // Open source code in new tab from here
                        className="text-xs font-mono text-gray-500 hover:text-purple-400 flex items-center gap-2"
                      >
                        <Layers size={12} /> Source Code Available
                      </a>
                   </div>
                )}
              </div>
            </div>
          );
        })}

        {courses.length === 0 && (
          <div className="col-span-full text-center py-20 text-gray-500 bg-[#15151C] rounded-xl border border-[#2A2A35] border-dashed">
            <MonitorPlay size={48} className="mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium">No video courses available yet.</p>
            <p className="text-sm mt-2 text-gray-600">
              Go to <Link href="/admin" className="text-purple-400 hover:underline">Admin Panel</Link>, edit a project, and add a YouTube link!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}