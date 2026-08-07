import { useState } from "react";
import { useNavigate } from "react-router";
import api from "../api/axios";

export default function Signup() {
  const [form,setForm]=useState({
    name:"",
    email:"",
    password:"",
    role:"user"
  })
  const [msg,setMsg]=useState("");
  const navigate = useNavigate();

  const handleChange=(e)=>{
    setForm({
      ...form,
      [e.target.name]:e.target.value
    });
  }

  const handleSubmit=async(e)=>{
    e.preventDefault();

    try{
      const response=await api.post("/auth/signup",form);
      // Save token and user info so the new admin is logged in immediately
      localStorage.setItem("userId", response.data.user.id);
      localStorage.setItem("role", response.data.user.role);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("userName", response.data.user.name || "");

      setMsg("Signup successful");
      setTimeout(() => {
        navigate("/");
      }, 800);
    } catch(err){
      setMsg(err.response?.data?.message || "An error occurred" );
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
      <div  className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm">
        <h2 className="text-2xl font-bold mb-6 text-center">Create Account</h2>

        {msg && (
          <div className="mb-4 text-center text-sm text-blue-600 font-medium">
            {msg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name='name'
            placeholder="Enter Name"
            value={form.name}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            name='email'
            type="email"
            placeholder="Enter Email"
            value={form.email}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            name='password'
            type="password"
            placeholder="Enter Password"
            value={form.password}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />          <label className="flex items-center">
            <input
              type="checkbox"
              checked={form.role === 'admin'}
              onChange={(e) => setForm({ ...form, role: e.target.checked ? 'admin' : 'user' })}
              className="mr-2"
            />
            Register as Admin
          </label>          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 transition-colors"
          >
            Sign Up
          </button>
        </form>
      </div>
    </div>
  );
}