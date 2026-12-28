"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
export default function Login() {
  const [email, setEmail] = useState(""), [password, setPassword] = useState(""), [err, setErr] = useState("");
  const router = useRouter();
  return (<form className="space-y-3" onSubmit={async e => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    error ? setErr("E-mail ou mot de passe incorrect.") : router.push("/add");
  }}>
    <input className="field" type="email" placeholder="E-mail" value={email} onChange={e => setEmail(e.target.value)} />
    <input className="field" type="password" placeholder="Mot de passe" value={password} onChange={e => setPassword(e.target.value)} />
    <p role="alert">{err}</p><button className="btn btn-main w-full">Se connecter</button>
  </form>);
}
