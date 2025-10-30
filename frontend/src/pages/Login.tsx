import React, { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';

const Login = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [err, setErr] = useState("");
    const { login } = useAuth();
    const navigate = useNavigate();

    async function handleLogin(e: FormEvent) {
        e.preventDefault();
        setErr("");
        try {
            const res = await axiosClient.post('/auth/login', { username, password });
            login(res.data.token);
            navigate("/");
        } catch (err: any) {
            setErr(err.response?.data?.message || "Login failed");
        }
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen">
            <h2 className="text-xl mb-4 font-semibold">Login</h2>
            <form onSubmit={handleLogin} className="p-6 border rounded-lg">
                <input
                    className="border p-2 mb-3 w-full"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                />
                <br />
                <input
                    className="border p-2 mb-3 w-full"
                    placeholder="Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                <p className='mb-3'>Bạn chưa có tài khoản ? <Link className='text-blue-500' to="/signup">Đăng ký ngay</Link></p>
                {err && <p className="error">{err}</p>}
                <button type="submit" className="bg-blue-500 text-white p-2 rounded w-full">Login</button>
            </form>
        </div>
    );
}

export default Login