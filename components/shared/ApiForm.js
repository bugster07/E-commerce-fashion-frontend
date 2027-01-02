"use client";

import { useState } from "react";
import { apiRequest } from "../../lib/api";
import Button from "../ui/Button";
import Input from "../ui/Input";

export default function ApiForm({ fields, submitLabel, path, authenticated = true, onSubmit, success }) {
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setDone(false);
    try {
      if (onSubmit) await onSubmit(form);
      else await apiRequest(path, { method: "POST", body: form, authenticated });
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-md space-y-3">
      {fields.map(([name, label, type = "text"]) => (
        <Input key={name} label={label} type={type} required value={form[name] || ""} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
      ))}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {done && success && <p role="status" className="text-sm text-green-600">{success}</p>}
      <Button type="submit" disabled={busy}>{busy ? "Please wait..." : submitLabel}</Button>
    </form>
  );
}
