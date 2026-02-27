import React, { useEffect, useState } from "react";
import apiClient from "../utils/apiClient";
import Skeleton from "./SkeletonLayout";

interface Role {
    id: number;
    name: string;
}

interface User {
    id: number;
    first_name: string;
    last_name: string;
    username: string;
    national_id: string;
}

interface Props {
    user: User;
    onClose: () => void;
}

const modalBackdrop: React.CSSProperties = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    background: "rgba(0,0,0,0.4)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
};

const modalStyle: React.CSSProperties = {
    background: "white",
    padding: 24,
    borderRadius: 8,
    width: 400,
    maxHeight: "80vh",
    overflowY: "auto",
};

const AdminPanelUserModal: React.FC<Props> = ({user, onClose}) => {
    const [allRoles, setAllRoles] = useState<Role[]>([]);
    const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [rolesData, userRoles] = await Promise.all([
                    apiClient("/accounts/roles/", {method: "GET"}),
                    apiClient(`/accounts/users/${user.id}/roles/`, {method: "GET"}),
                ]);

                setAllRoles(rolesData);
                setSelectedRoleIds(userRoles.map((r: Role) => r.id));
            } catch (err) {
                console.error("Failed to load roles", err);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [user.id]);

    const toggleRole = (roleId: number) => {
        setSelectedRoleIds((prev) =>
            prev.includes(roleId)
                ? prev.filter((id) => id !== roleId)
                : [...prev, roleId]
        );
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await apiClient(`/accounts/users/${user.id}/roles/`, {
                method: "PATCH",
                data: selectedRoleIds,
            });

            onClose();
        } catch (err) {
            console.error("Failed to update roles", err);
            alert("خطا در تغییر نقش‌های کاربر: " + err);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div style={modalBackdrop}>
                <div style={modalStyle}>
                    <Skeleton width="80%" height={24} />
                    <Skeleton width="60%" height={20} style={{ marginTop: 12 }} />
                    <Skeleton width="100%" height={40} style={{ marginTop: 12 }} />
                    <Skeleton width="100%" height={40} style={{ marginTop: 12 }} />
                    <Skeleton width="100%" height={20} style={{ marginTop: 12 }} />
                    <Skeleton width="60%" height={40} style={{ marginTop: 16 }} />
                </div>
            </div>
        );
    }

    return (
        <div style={modalBackdrop} onClick={onClose}>
            <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
                <h2>اطلاعات کاربر</h2>

                <div style={{marginBottom: 12}}>
                    <strong>شناسه:</strong> {user.id}
                </div>

                <div style={{marginBottom: 12}}>
                    <strong>نام و نام خانوادگی:</strong> {user.first_name} {user.last_name}
                </div>
                <div style={{marginBottom: 12}}>
                    <strong>نام کاربری:</strong> {user.username}
                </div>
                <div style={{marginBottom: 12}}>
                    <strong>کد ملی:</strong> {user.national_id}
                </div>

                <div style={{marginBottom: 12}}>
                    <strong>نقش‌ها:</strong>
                    <div style={{marginTop: 8}}>
                        {allRoles.map((role) => (
                            <label
                                key={role.id}
                                style={{display: "block", marginBottom: 4}}
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedRoleIds.includes(role.id)}
                                    onChange={() => toggleRole(role.id)}
                                />{" "}
                                {role.name}
                            </label>
                        ))}
                    </div>
                </div>

                <div style={{marginTop: 16, textAlign: "right"}}>
                    <button
                        onClick={onClose}
                        style={{marginRight: 8}}
                        disabled={saving}
                    >
                        لغو
                    </button>

                    <button onClick={handleSave} disabled={saving}>
                        {saving ? "در حال ذخیره..." : "ذخیره"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminPanelUserModal;