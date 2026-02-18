import React, { useState } from "react";
import { Edit2, X } from "lucide-react";
import type { User } from "../types/user";
import styles from '../style/ProfileModal.module.css';
import { API_BASE_URL } from "../config";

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

  const [preview, setPreview] = useState(
    user.avatarUrl ? `${API_BASE_URL}${user.avatarUrl}` : "/assets/avatar-placeholder.png"
  );
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const displayedAvatar = preview // local preview first
    ? preview
    : user.avatarUrl
    ? `${API_BASE_URL}/${user.avatarUrl}` // backend avatar
    : "/assets/avatar-placeholder.png"; // frontend placeholder


  const [errorMessage, setErrorMessage] = useState<string | null>(null);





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
  if (!avatarFile) return user.avatarUrl || "/assets/avatar-placeholder.png"; // fallback

  const formData = new FormData();
  formData.append("avatar", avatarFile);

  const token = localStorage.getItem("token");
  if (!token) {
    setErrorMessage("Vous devez être connecté pour mettre à jour votre avatar");
    return user.avatarUrl || "/assets/avatar-placeholder.png";
  }

  const res = await fetch(`${API_BASE_URL}/api/users/${user.id}/avatar`, {
    method: "POST",
    body: formData,
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Erreur upload avatar" }));
    throw new Error(err.message || "Erreur upload avatar");
  }

  const result = await res.json();

  // IMPORTANT: store relative path only
  const relativePath = result.user.avatarUrl.replace(/^https?:\/\/[^/]+/, "");
  return relativePath;
};



  const handleSave = async () => {
  setLoading(true);
  try {
    // Only upload new avatar if file selected
    const avatarUrl = avatarFile ? await handleUploadAvatar() : user.avatarUrl;

    const token = localStorage.getItem("token");

    const res = await fetch(`${API_BASE_URL}/api/users/${user.id}`, {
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

    // Update preview for display only
    setPreview(updatedUser.avatarUrl ? `${API_BASE_URL}${updatedUser.avatarUrl}` : "/assets/avatar-placeholder.png");

    setEditing(false); // disable inputs
    onClose();
  } catch (err: any) {
    console.error(err);
    setErrorMessage("Erreur lors de la mise à jour du profil");
  } finally {
    setLoading(false);
  }
};



  return (
<div className={styles.modalOverlay} onClick={onClose}>
  <div className={styles.modalContainer} onClick={(e) => e.stopPropagation()}>
    <div className={styles.modalHeader}>
        <h2>Mon profil</h2>
            <button onClick={onClose}><X size={24} /></button>
    </div>

{/* Avatar */}
<div className={`${styles.avatarCircle} ${user.role === "enseignant" ? styles.teacherAvatar : styles.studentAvatar}`} 
  onClick={() => document.getElementById("avatar-upload")?.click()} >
            <img src={displayedAvatar} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />

            <button
              className={`${styles.avatarEditBtn} ${user.role === "enseignant" ? styles.teacherBtn : styles.studentBtn}`}
              type="button"
              onClick={() => document.getElementById("avatar-upload")?.click()}
              title="Modifier l'image"
            >
              <Edit2 size={20} color="white" />
            </button>
</div>

<input id="avatar-upload" type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: "none" }} />

{/* Edit button */}
            <button type="button" className={styles.modalEditBtn} onClick={() => setEditing(true)} disabled={editing} >Modifier mes informations</button>
{/* Reset button */}
            <button
              id={user.role === "enseignant" ? "teacher-reset-btn" : "student-reset-btn"} type="button"
              className={styles.modalResetBtn}
              onClick={() => {
                setFirstName(user.firstName);
                setLastName(user.lastName);
                setEmail(user.email);
                setPreview(user.avatarUrl ? `${API_BASE_URL}${user.avatarUrl}` : "/assets/avatar-placeholder.png");
              }}
              disabled={!editing}
            >
              Réinitialiser
            </button>


{/* Inputs */}
<div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
  <input className={styles.modalInput} placeholder="Prénom" value={firstName} onChange={(e) => setFirstName(e.target.value)} disabled={!editing} />
  <input className={styles.modalInput} placeholder="Nom" value={lastName} onChange={(e) => setLastName(e.target.value)} disabled={!editing} />
  <input className={styles.modalInput} type="email"placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={!editing} />

  {/* Buttons in one line */}
  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>

    {/* Cancel Button */}
            <button
              className={styles.modalCancelBtn}
              onClick={onClose}
              disabled={loading}
              style={{ flex: 1 }}
            >
              Annuler
            </button>

    {/* Save Button */}
            <button
              id={user.role === "enseignant" ? "teacher-save-btn" : "student-save-btn"}
              className={styles.modalSaveBtn}
              onClick={handleSave}
              disabled={loading}
              style={{ flex: 1 }}
            >
              {loading ? "Mise à jour..." : "Sauvegarder"}
            </button>
        </div>
      </div>


        {errorMessage && (
        <div className="quiz-error">
          {errorMessage}
        </div>
)}
  </div>
</div>
  );
}

