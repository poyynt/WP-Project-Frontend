import React, { useEffect, useState } from "react";
import apiClient from "../utils/apiClient";
import AdminPanelUserModal from "./AdminPanelUserModal";

interface Role {
    id: number;
    name: string;
}

interface User {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    email: string;
    roles: Role[];
}

interface PaginatedResponse {
    count: number;
    next: string | null;
    previous: string | null;
    results: User[];
}

const tableStyle: React.CSSProperties = {
    width: "100%",
    borderCollapse: "collapse",
};

const thtdStyle: React.CSSProperties = {
    border: "1px solid #ddd",
    padding: 8,
    textAlign: "left",
};

const AdminPanelUsersView: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    const fetchUsers = async (url: string = "/accounts/users/") => {
        setLoading(true);
        try {
            const data: User[] = await apiClient(url, { method: "GET" });

            setUsers(data);
        } catch (err) {
            console.error(err);
            alert("Error loading users.")
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    if (loading) return <div>Loading users...</div>;

    return (
        <div>
            <h1>Admin Panel – Users</h1>

            <table style={tableStyle}>
                <thead>
                <tr>
                    <th style={thtdStyle}>ID</th>
                    <th style={thtdStyle}>Username</th>
                    <th style={thtdStyle}>Name</th>
                    <th style={thtdStyle}>Email</th>
                    <th style={thtdStyle}>Roles</th>
                    <th style={thtdStyle}>Actions</th>
                </tr>
                </thead>
                <tbody>
                {users.map((user) => (
                    <tr key={user.id}>
                        <td style={thtdStyle}>{user.id}</td>
                        <td style={thtdStyle}>{user.username}</td>
                        <td style={thtdStyle}>
                            {user.first_name} {user.last_name}
                        </td>
                        <td style={thtdStyle}>{user.email}</td>
                        <td style={thtdStyle}>
                            {user.roles.map((r) => r.name).join(", ")}
                        </td>
                        <td style={thtdStyle}>
                            <button onClick={() => setSelectedUser(user)}>
                                Edit Roles
                            </button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>

            {selectedUser && (
                <AdminPanelUserModal
                    user={selectedUser}
                    onClose={() => {
                        setSelectedUser(null)
                        fetchUsers()
                    }}
                />
            )}
        </div>
    );
};

export default AdminPanelUsersView;