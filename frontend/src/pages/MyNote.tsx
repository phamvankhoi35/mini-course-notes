import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

type Note = {
    id: number;
    title: string;
    content: string;
    image_url?: string | null;
    is_public: number;
    public_token: string;
    created_at?: string;
    updated_at?: string;
};

const MyNote = () => {

    const [notes, setNotes] = useState<Note[]>([]);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(1);
    const [limit] = useState(3);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    async function loadNotes() {
        try {
            const res = await axiosClient.get('/notes/mynotes', { params: { search, page, limit } });
            setNotes(res.data.data);
            setTotal(res.data.meta.total || 1);
        } catch (err: any) {
            if (err.response?.status === 401) {
                localStorage.removeItem('token');
            } else console.error(err);
        }
    }

    useEffect(() => {
        setPage(1);
    }, [search]);

    useEffect(() => {
        loadNotes();
    }, [search, page]);

    return (
        <div>
            <div className="flex gap-2 mb-4">
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title" className="border p-2 rounded flex-1" />
                <Link to="/note/new" className="bg-green-500 text-white px-4 py-2 rounded">New</Link>
            </div>

            <div className="grid grid-cols-3 gap-4">
                {notes.map(n => (
                    <div key={n.id} className="border p-4 rounded">
                        <div className="flex justify-between">
                            <h3 className="font-semibold">{n.title}</h3>
                            <Link to={`/note/${n.id}`} className="text-sm text-blue-600">Edit</Link>
                        </div>
                        <div className='flex items-center justify-center w-full h-40 mt-2'>
                            {n.image_url &&
                                <img src={n.image_url} alt="" className="object-cover w-40 h-40" />
                            }
                        </div>
                        <p className="mt-2 text-sm">{n.content?.slice(0, 150)}</p>
                        {
                            n.is_public ? <></> : <><p className='text-right text-red-500'>Đang ẩn</p></>
                        }
                    </div>
                ))}
            </div>

            <div className="flex items-center gap-2 mt-4">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1} className="px-3 py-1 border rounded">Prev</button>
                <span>Page {page}/{totalPages}</span>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="px-3 py-1 border rounded">Next</button>
            </div>
        </div>
    );
}

export default MyNote