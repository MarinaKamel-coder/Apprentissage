import React, { useState } from "react";
import { Edit2, X } from "lucide-react";
import type { User } from "../types/user";
import { updateUser } from "../services/api"; // your existing function

interface ProfileModalProps {
  user: User;
  onClose: () => void;
  onUpdate: (user: User) => void;
}

export function ProfileModal({ user, onClose, onUpdate }: ProfileModalProps) {
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [email, setEmail] = useState(user.email);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(user.avatarUrl || "/uploads/default.jpg");
  const [loading, setLoading] = useState(false);

  // Handle file selection locally
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const file = e.target.files[0];
    setAvatarFile(file);

    // Local preview
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  // Upload avatar to backend
  const handleUploadAvatar = async (): Promise<string> => {
  if (!avatarFile) return preview;

  const formData = new FormData();
  formData.append("avatar", avatarFile);

  const token = localStorage.getItem("token"); 
  if (!token) {
        alert("Vous devez être connecté pour mettre à jour votre avatar");
        return preview;
    }

  const res = await fetch(`http://localhost:3000/users/${user.id}/avatar`, {
    method: "POST",
    body: formData,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Erreur upload avatar" }));
    throw new Error(err.message || "Erreur upload avatar");
  }

  const result = await res.json();
  return result.user.avatarUrl; 
};

  const handleSave = async () => {
  setLoading(true);
  try {
    let avatarUrl = preview;

    if (avatarFile) {
      avatarUrl = await handleUploadAvatar(); // upload first
      setPreview(avatarUrl); // update preview immediately
    }

    const token = localStorage.getItem("token");

    // Update user data (firstName, lastName, email, avatarUrl)
    const res = await fetch(`http://localhost:3000/users/${user.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ firstName, lastName, email, avatarUrl }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: "Erreur mise à jour" }));
      throw new Error(err.message || "Erreur mise à jour");
    }

    const data = await res.json();
    const updatedUser: User = data.user;

    onUpdate(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
    onClose();
  } catch (err: any) {
    alert(err.message || "Erreur lors de la mise à jour du profil");
  } finally {
    setLoading(false);
  }
};

  return (
<div
  style={{
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2000,
  }}
  onClick={onClose}
>
  <div
    style={{
      backgroundColor: "white",
      borderRadius: "16px",
      padding: "2rem",
      maxWidth: "420px",
      width: "90%",
      boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
    }}
    onClick={(e) => e.stopPropagation()}
  >
    {/* Header */}
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
      <h2 style={{ margin: 0 }}>Mon profil</h2>
      <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer" }}>
        <X size={24} />
      </button>
    </div>

    {/* Avatar */}
    <div style={{ textAlign: "center", marginBottom: "1.5rem", position: "relative" }}>
      <div
        style={{
          width: "100px",
          height: "100px",
          borderRadius: "50%",
          border: "2px solid #059669",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f3f4f6",
          fontSize: "2rem",
          color: "#059669",
          overflow: "hidden",
          margin: "0 auto",
          cursor: "pointer",
          boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
        }}
        onClick={() => document.getElementById("avatar-upload")?.click()}
      >
        {preview ? (
          <img
            src={preview}
            alt="Avatar"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <>+</>
        )}
      </div>

      {/* Edit icon */}
      <button
        type="button"
        onClick={() => document.getElementById("avatar-upload")?.click()}
        style={{
          position: "absolute",
          bottom: "-10px",
          right: "calc(50% - 12px)",
          backgroundColor: "#059669",
          borderRadius: "50%",
          border: "none",
          padding: "4px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        title="Modifier l'image"
      >
        <Edit2 size={20} color="white" />
      </button>

      {/* Hidden file input */}
      <input
        id="avatar-upload"
        type="file"
        accept="image/*"
        onChange={handleAvatarChange}
        style={{ display: "none" }}
      />
    </div>

    {/* Inputs */}
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <input
        type="text"
        placeholder="Prénom"
        value={firstName}
        onChange={(e) => setFirstName(e.target.value)}
        style={{ padding: "0.5rem", borderRadius: "8px", border: "1px solid #d1d5db" }}
      />
      <input
        type="text"
        placeholder="Nom"
        value={lastName}
        onChange={(e) => setLastName(e.target.value)}
        style={{ padding: "0.5rem", borderRadius: "8px", border: "1px solid #d1d5db" }}
      />
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ padding: "0.5rem", borderRadius: "8px", border: "1px solid #d1d5db" }}
      />

      <button
        onClick={handleSave}
        disabled={loading}
        style={{
          padding: "0.75rem",
          borderRadius: "8px",
          border: "none",
          backgroundColor: "#059669",
          color: "white",
          fontWeight: 600,
          cursor: loading ? "not-allowed" : "pointer",
          transition: "background-color 0.2s",
        }}
        onMouseEnter={(e) => !loading && (e.currentTarget.style.backgroundColor = "#047857")}
        onMouseLeave={(e) => !loading && (e.currentTarget.style.backgroundColor = "#059669")}
      >
        {loading ? "Mise à jour..." : "Sauvegarder"}
      </button>
    </div>
  </div>
</div>

  );
}

