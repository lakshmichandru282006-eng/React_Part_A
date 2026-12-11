import {BrowserRouter,Routes,Route,Navigate,NavLink,useNavigate} from "react-router-dom";
import Login from "./pages/Login.jsx"; import Register from "./pages/Register.jsx"; import Dashboard from "./pages/Dashboard.jsx";
import Products from "./pages/Products.jsx"; import ProductDetails from "./pages/ProductDetails.jsx"; import AddProduct from "./pages/AddProduct.jsx";
import Profile from "./pages/Profile.jsx"; import Cart from "./pages/Cart.jsx"; import Checkout from "./pages/Checkout.jsx"; import Orders from "./pages/Orders.jsx";
import {getStoredUser,getToken,logout} from "./api"; import "./App.css";
function Guard({children,admin=false,userOnly=false}) {
 const user=getStoredUser();
 if(!getToken()||!user) return <Navigate to="/login" replace/>;
 if(admin&&user.role!=="admin") return <Navigate to="/dashboard" replace/>;
 if(userOnly&&user.role!=="user") return <Navigate to="/dashboard" replace/>;
 return children;
}
function Layout({children}) {
 const user=getStoredUser(), nav=useNavigate();
 const links=[{to:"/dashboard",label:"Home",icon:"⌂",roles:["user","admin"]},{to:"/products",label:"Products",icon:"▦",roles:["user","admin"]},...(user?.role==="admin"?[{to:"/admin/add-product",label:"Add Product",icon:"+",roles:["admin"]}]:[{to:"/cart",label:"Cart",icon:"🛒",roles:["user"]}]),{to:"/orders",label:"Orders",icon:"▤",roles:["user","admin"]},{to:"/profile",label:"Profile",icon:"◉",roles:["user","admin"]}];
 return <div className="app-shell"><header className="topbar"><NavLink className="wordmark" to="/dashboard"><span className="brand-dot">LS</span><span>LUX SPACE</span></NavLink><div className="topbar-note">{user?.role==="admin"?"ADMIN WORKSPACE":"YOUR PERSONAL SPACE"}</div><button className="mobile-profile" onClick={()=>nav("/profile")}>{(user?.name||"U").slice(0,1).toUpperCase()}</button></header><main className="page-content">{children}</main><nav className="bottom-nav" aria-label="Main navigation">{links.map(item=><NavLink key={item.to} to={item.to} className={({isActive})=>`bottom-link ${isActive?"active":""}`}><span className="bottom-icon">{item.icon}</span><span>{item.label}</span></NavLink>)}</nav></div>;
}
function Protected({children,...props}) { return <Guard {...props}><Layout>{children}</Layout></Guard>; }
function LoginRoute(){return <Login/>}
export default function App(){return <BrowserRouter><Routes>
 <Route path="/" element={<Navigate to="/login" replace/>}/><Route path="/login" element={<LoginRoute/>}/><Route path="/register" element={<Register/>}/>
 <Route path="/dashboard" element={<Protected><Dashboard/></Protected>}/><Route path="/profile" element={<Protected><Profile/></Protected>}/>
 <Route path="/products" element={<Protected><Products/></Protected>}/><Route path="/products/:id" element={<Protected><ProductDetails/></Protected>}/>
 <Route path="/cart" element={<Protected userOnly><Cart/></Protected>}/><Route path="/checkout" element={<Protected userOnly><Checkout/></Protected>}/><Route path="/orders" element={<Protected><Orders/></Protected>}/><Route path="/admin/add-product" element={<Protected admin><AddProduct/></Protected>}/>
 <Route path="*" element={<Navigate to="/" replace/>}/>
</Routes></BrowserRouter>}
