"use client";

import { useState } from "react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../../lib/firebase"; // Correct relative path from src/app/auth to src/lib
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { Lock, Mail, User, ArrowRight, Key } from "lucide-react";
import Link from "next/link";
// The problematic import line has been permanently REMOVED.

// Helper function to map technical Firebase error codes to user-friendly messages
const mapAuthError = (errorCode: string) => {
  switch (errorCode) {
    case 'auth/email-already-in-use':
      return 'This email address is already registered. Try logging in or use a different email.';
    case 'auth/invalid-email':
      return 'The email address format is invalid.';
    case 'auth/weak-password':
      return 'Your password is too weak. Please choose one with at least 6 characters.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Incorrect email or password. Please check your credentials.';
    case 'auth/operation-not-allowed':
      return 'Account creation is temporarily disabled. Please contact support.';
    default:
      // Fallback for unexpected errors
      return 'An unexpected error occurred. Please try again later.';
  }
};

export default function AuthPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminSecret, setAdminSecret] = useState(""); 

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        // --- LOGIN ---
        await signInWithEmailAndPassword(auth, email, password);
        router.push("/"); 
      } else {
        // --- REGISTER ---
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        const role = adminSecret === "DEVSTACK_ADMIN" ? "admin" : "user";

        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          email: user.email,
          role: role,
          createdAt: serverTimestamp(),
          lastSeen: serverTimestamp(),
        });

        router.push(role === "admin" ? "/admin" : "/");
      }
    } catch (err: any) {
      // Map the technical error to a friendly message
      const friendlyError = mapAuthError(err.code);
      setError(friendlyError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      {/* TITLE FOR BROWSER TAB (ETCstack) */}
      <title>{isLogin ? "Login" : "Sign Up"} | ETCstack</title>
      <div className="w-full max-w-md bg-[#15151C] border border-[#2A2A35] rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            {isLogin ? "Welcome Back" : "Join ETCstack"}
          </h1>
          <p className="text-gray-400">
            {isLogin ? "Sign in to access your account" : "Create an account to comment and download"}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-400 uppercase">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input 
                type="email" 
                required
                className="w-full bg-[#0F0F15] border border-[#2A2A35] rounded-lg py-3 pl-10 pr-4 text-white focus:border-purple-500 outline-none transition-colors"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-400 uppercase">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input 
                type="password" 
                required
                className="w-full bg-[#0F0F15] border border-[#2A2A35] rounded-lg py-3 pl-10 pr-4 text-white focus:border-purple-500 outline-none transition-colors"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {!isLogin && (
            <>
              <div className="space-y-1 pt-2 border-t border-[#2A2A35]">
                <label className="text-xs font-medium text-gray-500 uppercase flex items-center gap-1">
                  Admin Key <span className="text-[10px] normal-case opacity-50">(Optional)</span>
                </label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input 
                    type="text" 
                    className="w-full bg-[#0F0F15] border border-[#2A2A35] rounded-lg py-3 pl-10 pr-4 text-white focus:border-purple-500 outline-none transition-colors"
                    placeholder="Enter secret to become admin"
                    value={adminSecret}
                    onChange={(e) => setAdminSecret(e.target.value)}
                  />
                </div>
              </div>
              
              {/* Privacy Policy Disclaimer */}
              <p className="text-xs text-gray-500 text-center px-2">
                By clicking Create Account, you agree to our <Link href="/privacy" className="text-purple-400 hover:underline">Privacy Policy</Link>.
              </p>
            </>
          )}

          {error && (
            <p className="text-red-400 text-sm bg-red-500/10 p-3 rounded border border-red-500/20">
              {error}
            </p>
          )}

          <button 
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 mt-4"
          >
            {loading ? "Processing..." : (isLogin ? "Sign In" : "Create Account")} 
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            {isLogin ? "New here? Create an account" : "Already have an account? Sign In"}
          </button>
        </div>
      </div>
    </div>
  );
}