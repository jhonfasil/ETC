"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import { db, auth } from "../../lib/firebase";
import { collection, addDoc, deleteDoc, updateDoc, doc, serverTimestamp, query, orderBy, onSnapshot, limit, getDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { Plus, LogOut, Layout, FileText, Users, Trash2, ShieldAlert, Pencil, Heart, Save, Youtube } from "lucide-react";

// Predefined Categories for Consistency
const CATEGORIES = ["Full Stack", "React", "Next.js", "JavaScript", "UI/UX", "Backend", "Mobile", "DevOps"];

// Helper to create URL-friendly slugs
const createSlug = (title: string) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove non-word chars
    .replace(/[\s_-]+/g, '-') // Replace spaces with -
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing -
};

export default function AdminPage() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  
  // Dashboard State
  const [activeTab, setActiveTab] = useState("create"); // create | manage | users | comments | likes
  const [subTab, setSubTab] = useState("project"); // project | post

  // Data State
  const [contentList, setContentList] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [commentsList, setCommentsList] = useState<any[]>([]);
  const [likesList, setLikesList] = useState<any[]>([]); // New Likes State
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit Mode State
  const [editId, setEditId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    title: "", description: "", category: "Full Stack", image: "", link: "", liveLink: "", youtube: "", content: ""
  });

  // 1. SECURITY GUARD
  useEffect(() => {
    if (!loading && (!user || profile?.role !== "admin")) router.push("/");
  }, [user, profile, loading, router]);

  // 2. FETCH DATA BASED ON ACTIVE TAB
  useEffect(() => {
    if (activeTab === "users") {
      const q = query(collection(db, "users"), orderBy("lastSeen", "desc"));
      return onSnapshot(q, (snap) => setUsersList(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    } 
    else if (activeTab === "manage") {
      const collectionName = subTab === "project" ? "projects" : "posts";
      const q = query(collection(db, collectionName), orderBy("createdAt", "desc"));
      return onSnapshot(q, (snap) => setContentList(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    }
    else if (activeTab === "comments") {
      const q = query(collection(db, "comments"), orderBy("createdAt", "desc"), limit(50));
      return onSnapshot(q, (snap) => setCommentsList(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    }
    else if (activeTab === "likes") {
      const q = query(collection(db, "likes"), orderBy("createdAt", "desc"), limit(50));
      return onSnapshot(q, (snap) => setLikesList(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    }
  }, [activeTab, subTab]);

  // 3. HANDLE SUBMIT (Create OR Update)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const collectionName = subTab === "project" ? "projects" : "posts";
      
      // Create Slug from Title
      const slug = createSlug(formData.title);

      const payload = subTab === "project"
        ? { 
            title: formData.title, 
            slug, // Store the slug
            description: formData.description, 
            category: formData.category, 
            image: formData.image, 
            link: formData.link, 
            liveLink: formData.liveLink,
            youtube: formData.youtube 
          }
        : { 
            title: formData.title, 
            slug, // Store the slug
            content: formData.content 
          };

      if (editId) {
        // Update
        await updateDoc(doc(db, collectionName, editId), { ...payload, updatedAt: serverTimestamp() });
        alert("Updated successfully!");
        setEditId(null);
      } else {
        // Create
        await addDoc(collection(db, collectionName), { ...payload, createdAt: serverTimestamp(), views: 0 });
        alert("Created successfully!");
      }
      
      // Reset
      setFormData({ title: "", description: "", category: "Full Stack", image: "", link: "", liveLink: "", youtube: "", content: "" });
      if (editId) setActiveTab("manage"); // Go back to list if editing
      
    } catch (err) {
      console.error(err);
      alert("Error saving content.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Enter Edit Mode
  const handleEdit = (item: any) => {
    setEditId(item.id);
    setFormData({
      title: item.title || "",
      description: item.description || "",
      category: item.category || "Full Stack",
      image: item.image || "",
      link: item.link || "",
      liveLink: item.liveLink || "",
      youtube: item.youtube || "",
      content: item.content || ""
    });
    setActiveTab("create");
  };

  const handleDelete = async (id: string, collectionName: string) => {
    if (confirm("Are you sure you want to delete this?")) {
      await deleteDoc(doc(db, collectionName, id));
    }
  };

  if (loading || !profile) return <div className="p-10 text-center">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto animate-fade-in pb-20">
      {/* TITLE CHANGE */}
      <title>Admin Dashboard | ETCstack</title>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => { setActiveTab("create"); setEditId(null); }} className={`px-3 py-2 rounded-lg text-sm font-medium ${activeTab === "create" ? "bg-purple-600 text-white" : "bg-[#15151C] text-gray-400"}`}>Create/Edit</button>
          <button onClick={() => setActiveTab("manage")} className={`px-3 py-2 rounded-lg text-sm font-medium ${activeTab === "manage" ? "bg-purple-600 text-white" : "bg-[#15151C] text-gray-400"}`}>Content</button>
          <button onClick={() => setActiveTab("comments")} className={`px-3 py-2 rounded-lg text-sm font-medium ${activeTab === "comments" ? "bg-purple-600 text-white" : "bg-[#15151C] text-gray-400"}`}>Comments</button>
          <button onClick={() => setActiveTab("likes")} className={`px-3 py-2 rounded-lg text-sm font-medium ${activeTab === "likes" ? "bg-purple-600 text-white" : "bg-[#15151C] text-gray-400"}`}>Likes</button>
          <button onClick={() => setActiveTab("users")} className={`px-3 py-2 rounded-lg text-sm font-medium ${activeTab === "users" ? "bg-purple-600 text-white" : "bg-[#15151C] text-gray-400"}`}>Users</button>
          <button onClick={() => { signOut(auth); router.push("/auth"); }} className="px-3 py-2 bg-red-500/10 text-red-400 rounded-lg"><LogOut size={16} /></button>
        </div>
      </div>

      <div className="bg-[#15151C] border border-[#2A2A35] rounded-xl overflow-hidden min-h-[500px]">
        
        {/* --- CREATE / EDIT TAB --- */}
        {activeTab === "create" && (
          <div className="p-6">
             <div className="flex justify-between items-center border-b border-[#2A2A35] pb-4 mb-6">
                <div className="flex gap-4">
                  <button onClick={() => setSubTab("project")} className={`flex items-center gap-2 ${subTab === "project" ? "text-purple-400 font-bold" : "text-gray-500"}`}><Layout size={18}/> Project</button>
                  <button onClick={() => setSubTab("post")} className={`flex items-center gap-2 ${subTab === "post" ? "text-purple-400 font-bold" : "text-gray-500"}`}><FileText size={18}/> Post</button>
                </div>
                {editId && <span className="text-yellow-500 text-sm font-bold flex items-center gap-2"><Pencil size={14}/> Editing Mode</span>}
             </div>
             
             <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
                <input type="text" placeholder="Title" required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="w-full bg-[#0F0F15] border border-[#2A2A35] p-3 rounded-lg outline-none focus:border-purple-500"/>

                {subTab === "project" ? (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      {/* CATEGORY DROPDOWN */}
                      <select 
                        value={formData.category} 
                        onChange={(e) => setFormData({...formData, category: e.target.value})} 
                        className="w-full bg-[#0F0F15] border border-[#2A2A35] p-3 rounded-lg outline-none focus:border-purple-500 text-gray-300"
                      >
                        {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>

                      <input type="text" placeholder="Image URL" value={formData.image} onChange={(e) => setFormData({...formData, image: e.target.value})} className="w-full bg-[#0F0F15] border border-[#2A2A35] p-3 rounded-lg outline-none"/>
                    </div>

                    {/* YOUTUBE LINK */}
                    <div className="relative">
                      <Youtube className="absolute left-3 top-1/2 -translate-y-1/2 text-red-500" size={18} />
                      <input type="text" placeholder="YouTube Link (e.g., https://youtube.com/watch?v=...)" value={formData.youtube} onChange={(e) => setFormData({...formData, youtube: e.target.value})} className="w-full bg-[#0F0F15] border border-[#2A2A35] pl-10 p-3 rounded-lg outline-none focus:border-red-500"/>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <input type="text" placeholder="Github Link" value={formData.link} onChange={(e) => setFormData({...formData, link: e.target.value})} className="w-full bg-[#0F0F15] border border-[#2A2A35] p-3 rounded-lg outline-none"/>
                      <input type="text" placeholder="Live Demo Link" value={formData.liveLink} onChange={(e) => setFormData({...formData, liveLink: e.target.value})} className="w-full bg-[#0F0F15] border border-[#2A2A35] p-3 rounded-lg outline-none focus:border-purple-500"/>
                    </div>
                    <textarea placeholder="Description" required value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full bg-[#0F0F15] border border-[#2A2A35] p-3 rounded-lg outline-none h-32"/>
                  </>
                ) : (
                  <textarea placeholder="Content (Markdown supported)" required value={formData.content} onChange={(e) => setFormData({...formData, content: e.target.value})} className="w-full bg-[#0F0F15] border border-[#2A2A35] p-3 rounded-lg outline-none h-64 font-mono text-sm"/>
                )}

                <button disabled={isSubmitting} className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-bold w-full hover:opacity-90 flex items-center justify-center gap-2">
                  {editId ? <Save size={18} /> : <Plus size={18} />}
                  {isSubmitting ? "Saving..." : (editId ? "Update Content" : "Publish Content")}
                </button>
                {editId && <button type="button" onClick={() => { setEditId(null); setFormData({ title: "", description: "", category: "Full Stack", image: "", link: "", liveLink: "", youtube: "", content: "" }); }} className="w-full text-gray-500 text-sm hover:text-white">Cancel Edit</button>}
             </form>
          </div>
        )}

        {/* --- MANAGE TAB --- */}
        {activeTab === "manage" && (
          <div className="p-6 space-y-2">
             <div className="flex gap-4 mb-4">
                <button onClick={() => setSubTab("project")} className={`text-sm font-bold ${subTab === "project" ? "text-white" : "text-gray-500"}`}>Projects</button>
                <button onClick={() => setSubTab("post")} className={`text-sm font-bold ${subTab === "post" ? "text-white" : "text-gray-500"}`}>Posts</button>
             </div>
             {contentList.map(item => (
                <div key={item.id} className="flex justify-between bg-[#0F0F15] p-4 rounded-lg border border-[#2A2A35]">
                   <div><h4 className="text-white">{item.title}</h4><span className="text-xs text-gray-500">{item.createdAt?.toDate().toLocaleDateString()}</span></div>
                   <div className="flex gap-2">
                      <button onClick={() => handleEdit(item)} className="p-2 text-yellow-500 hover:bg-yellow-500/10 rounded"><Pencil size={18}/></button>
                      <button onClick={() => handleDelete(item.id, subTab === 'project' ? 'projects' : 'posts')} className="p-2 text-red-400 hover:bg-red-500/10 rounded"><Trash2 size={18}/></button>
                   </div>
                </div>
             ))}
          </div>
        )}

        {/* --- COMMENTS TAB --- */}
        {activeTab === "comments" && (
          <div className="p-6 space-y-4">
             <h3 className="text-lg font-bold text-white mb-4">Recent Comments</h3>
             {commentsList.map(c => (
                <div key={c.id} className="bg-[#0F0F15] p-4 rounded-lg border border-[#2A2A35]">
                   <div className="flex justify-between mb-2">
                      <span className="text-purple-400 font-bold text-sm">{c.userEmail}</span>
                      <span className="text-xs text-gray-500">{c.createdAt?.toDate().toLocaleString()}</span>
                   </div>
                   <p className="text-gray-300 text-sm mb-2">"{c.content}"</p>
                   <div className="flex justify-between items-center border-t border-[#2A2A35] pt-2">
                      <span className="text-xs text-gray-500 uppercase">On {c.targetType}</span>
                      <button onClick={() => handleDelete(c.id, "comments")} className="text-red-400 text-xs hover:underline">Delete</button>
                   </div>
                </div>
             ))}
             {commentsList.length === 0 && <p className="text-gray-500">No comments found.</p>}
          </div>
        )}

        {/* --- LIKES TAB --- */}
        {activeTab === "likes" && (
          <div className="p-6 space-y-4">
             <h3 className="text-lg font-bold text-white mb-4">Recent Likes</h3>
             {likesList.map(like => (
                <div key={like.id} className="flex items-center justify-between bg-[#0F0F15] p-4 rounded-lg border border-[#2A2A35]">
                   <div className="flex items-center gap-3">
                      <Heart size={18} className="text-pink-500" fill="currentColor" />
                      <div>
                        <p className="text-white text-sm">
                          <span className="text-purple-400 font-bold">{like.userEmail}</span> liked a {like.targetType}
                        </p>
                        <span className="text-xs text-gray-600">{like.createdAt?.toDate().toLocaleString()}</span>
                      </div>
                   </div>
                </div>
             ))}
             {likesList.length === 0 && <p className="text-gray-500">No likes found.</p>}
          </div>
        )}

        {/* --- USERS TAB --- */}
        {activeTab === "users" && (
          <div className="p-6">
            <table className="w-full text-left text-sm text-gray-300">
              <thead><tr className="text-gray-500 border-b border-[#2A2A35]"><th className="py-2">Email</th><th className="py-2">Role</th><th className="py-2">Last Seen</th></tr></thead>
              <tbody>
                {usersList.map(u => (
                  <tr key={u.id} className="border-b border-[#2A2A35]">
                    <td className="py-3">{u.email}</td>
                    <td className="py-3"><span className={`px-2 py-0.5 rounded text-xs ${u.role==='admin'?'bg-purple-500/20 text-purple-400':'bg-gray-800 text-gray-500'}`}>{u.role}</span></td>
                    <td className="py-3 text-gray-500">{u.lastSeen?.toDate().toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}