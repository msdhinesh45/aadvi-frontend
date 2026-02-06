import { BASE_URL } from "../api";

export async function login({ email, password }) {
    const res = await fetch(`${BASE_URL}/api/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || res.statusText);
    if (data.token) localStorage.setItem("token", data.token);
    return data;
}

export async function signup({ firstName, lastName, phone, email, password, confirmPassword }) {
    const res = await fetch(`${BASE_URL}/api/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, phone, email, password, confirmPassword }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || res.statusText);
    if (data.token) localStorage.setItem("token", data.token);
    return data;
}

export function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    // Clear persisted redux state
    if (window.store) {
        window.store.dispatch({ type: 'persist/PURGE', key: 'root', result: () => null });
    }
    window.location.href = "/login";
}
