import {useState} from "react"; import {Link,useNavigate,useLocation} from "react-router-dom"; import {apiRequest} from "../api";
export default function Login(){
 const [role,setRole]=useState("user"),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[error,setError]=useState(""),[loading,setLoading]=useState(false);
 const nav=useNavigate(),loc=useLocation();
 async function submit(e){e.preventDefault();setError("");setLoading(true);try{const d=await apiRequest("/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password,role})});localStorage.setItem("token",d.token);localStorage.setItem("user",JSON.stringify(d.user));nav("/dashboard",{replace:true});}catch(e){setError(e.message)}finally{setLoading(false)}}
 return <main className="auth-page"><section className="auth-card"><div className="brand-mark">LS</div><p className="eyebrow">WELCOME TO LUX SPACE</p><h1>Welcome back</h1><p className="muted">Sign in to continue to your space.</p>{loc.state?.message&&<div className="notice success">{loc.state.message}</div>}
 <div className="role-switch"><button type="button" className={`role-option ${role==="user"?"active":""}`} onClick={()=>{setRole("user");setError("")}}>User Login</button><button type="button" className={`role-option ${role==="admin"?"active":""}`} onClick={()=>{setRole("admin");setError("")}}>Admin Login</button></div>
 {error&&<div className="notice error" role="alert">{error}</div>}<form onSubmit={submit}><label>Email address</label><input type="email" autoComplete="username" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} required/><label>Password</label><input type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)} required/><button className="primary-button" disabled={loading}>{loading?"Signing in...":`Sign in as ${role==="admin"?"Admin":"User"}`}</button></form>
 {role==="user"&&<p className="auth-footer">New customer? <Link to="/register">Create an account</Link></p>}
 </section></main>;
}
