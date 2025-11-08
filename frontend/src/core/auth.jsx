import React, {createContext, useContext, useEffect, useState} from "react";
import api from "./fetch.js";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({children}){
  const [user,setUser]=useState(null);
  const [loading,setLoading]=useState(true);

  useEffect(()=>{
    const token = localStorage.getItem('token');
    if(!token){ setLoading(false); return; }
    api.get('/profile', { headers: { Authorization: `Bearer ${token}` } })
      .then(res=>setUser(res.data.user))
      .catch(()=>localStorage.removeItem('token'))
      .finally(()=>setLoading(false));
  },[]);

  const login = async (email,password)=>{
    const {data}=await api.post('/login',{email,password});
    localStorage.setItem('token', data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload)=>{
    const {data}=await api.post('/register', payload);
    localStorage.setItem('token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = ()=>{ localStorage.removeItem('token'); setUser(null); };

  return <Ctx.Provider value={{user,loading,login,register,logout}}>{children}</Ctx.Provider>
}