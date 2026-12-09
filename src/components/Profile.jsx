import React, { useEffect, useState } from "react";

const Profile = () => {
    const [profile, setProfile] = useState({
        firstName: "",
        lastName: "",
        login: "",
        email: "",
        phone: "",
        birthdate: "",
        addresses: []
    });
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isPasswordFormValid, setIsPasswordFormValid] = useState(false);
    const token = localStorage.getItem("token");

    const today = new Date();
    const boundaryDate = new Date(today.getFullYear() - 7, today.getMonth(), today.getDate()).toISOString().split('T')[0];

    useEffect(() => {
        fetch("/api/me", {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        })
            .then((res) => res.json())
            .then((data) => {
                const birthdate = data.birthdate ? new Date(data.birthdate).toISOString().split('T')[0] : boundaryDate;
                setProfile({ ...data, birthdate });
            })
            .catch((err) => console.error("Ошибка загрузки профиля:", err));
    }, []);

    useEffect(() => {
        const isValid = oldPassword && newPassword && confirmPassword && newPassword === confirmPassword;
        setIsPasswordFormValid(isValid);
    }, [oldPassword, newPassword, confirmPassword]);

    const handleSave = () => {
        const birthdateLong = profile.birthdate ? new Date(profile.birthdate).getTime() : null;

        fetch("/api/me", {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ ...profile, birthdate: birthdateLong })
        })
            .then((res) => {
                if (res.status === 200) {
                    alert("Изменения сохранены");
                }
            })
            .catch((err) => console.error("Ошибка сохранения профиля:", err));
    };

    const handleChangePassword = () => {
        fetch("/api/me/password", {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                oldPassword: oldPassword,
                newPassword: newPassword
            })
        })
            .then((res) => {
                if (res.status === 200) {
                    alert("Пароль успешно изменен");
                    setShowPasswordModal(false);
                    setOldPassword("");
                    setNewPassword("");
                    setConfirmPassword("");
                }
            })
            .catch((err) => console.error("Ошибка смены пароля:", err));
    };

    return (
        <div className="p-4 max-w-md mx-auto">
            <h2 className="text-2xl font-bold mb-4">Мой профиль</h2>
            <div className="grid grid-cols-2 gap-2 items-center mb-2">
                <span>Имя</span>
                <input type="text" placeholder="First Name" value={profile.firstName}
                       onChange={(e) => setProfile({...profile, firstName: e.target.value})}
                       className="w-full p-2 border rounded"/>
                <span>Фамилия</span>
                <input type="text" placeholder="Last Name" value={profile.lastName}
                       onChange={(e) => setProfile({...profile, lastName: e.target.value})}
                       className="w-full p-2 border rounded"/>
                <span>Логин</span>
                <input type="text" placeholder="Login" value={profile.login} readOnly
                       className="w-full p-2 border rounded bg-gray-200"/>
                <span>Email</span>
                <input type="email" placeholder="Email" value={profile.email}
                       onChange={(e) => setProfile({...profile, email: e.target.value})}
                       className="w-full p-2 border rounded"/>
                <span>Телефон</span>
                <input type="text" placeholder="Phone" value={profile.phone}
                       onChange={(e) => setProfile({...profile, phone: e.target.value})}
                       className="w-full p-2 border rounded"/>
                <span>Дата рождения</span>
                <input
                    type="date"
                    value={profile.birthdate}
                    onChange={(e) => setProfile({...profile, birthdate: e.target.value})}
                    className="w-full p-2 border rounded"
                    max={boundaryDate}
                />
            </div>
            <h3 className="text-lg font-semibold mt-4">Адреса:</h3>
            <div className="grid grid-cols-2 gap-2 items-center">
                {profile.addresses.map((address, index) => (
                    <React.Fragment key={index}>
                        <span>Адрес {index + 1}</span>
                        <input type="text" value={address} onChange={(e) => {
                            const newAddresses = [...profile.addresses];
                            newAddresses[index] = e.target.value;
                            setProfile({...profile, addresses: newAddresses});
                        }} className="w-full p-2 border rounded" />
                    </React.Fragment>
                ))}
            </div>
            <button onClick={handleSave} className="w-full bg-blue-500 text-white p-2 rounded mt-4">Сохранить изменения</button>
            <button onClick={() => setShowPasswordModal(true)} className="w-full bg-red-500 text-white p-2 rounded mt-2">Сменить пароль</button>
            {showPasswordModal && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-white p-4 rounded shadow-lg">
                        <h3 className="text-lg font-bold mb-2">Смена пароля</h3>
                        <div className="grid grid-cols-2 gap-2 items-center">
                            <span>Старый пароль</span>
                            <input type="password" placeholder="Старый пароль" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className="w-full p-2 mb-2 border rounded" />
                            <span>Новый пароль</span>
                            <input type="password" placeholder="Новый пароль" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full p-2 mb-2 border rounded" />
                            <span>Подтвердите пароль</span>
                            <input type="password" placeholder="Подтвердите пароль" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full p-2 mb-2 border rounded" />
                        </div>
                        <button onClick={handleChangePassword} disabled={!isPasswordFormValid} className={`w-full p-2 rounded ${isPasswordFormValid ? "bg-green-500 text-white" : "bg-gray-300 text-gray-500 cursor-not-allowed"}`}>Подтвердить</button>
                        <button onClick={() => setShowPasswordModal(false)} className="w-full bg-gray-500 text-white p-2 rounded mt-2">Отмена</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;