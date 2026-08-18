import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Button from "../components/ui/Button";
import { Input } from "../components/ui/Input";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || "Credenciales inválidas.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-app px-4">
      {/* Fondo industrial: cuadrícula técnica */}
      <div aria-hidden="true" className="login-grid pointer-events-none absolute inset-0" />

      <form onSubmit={handleSubmit} className="relative w-full max-w-sm">
        {/* Firma visual: cinta de peligro sobre el panel */}
        <div className="hazard-stripe h-1 rounded-t-lg" />
        <div className="space-y-5 rounded-b-lg border border-t-0 border-line bg-surface p-8 shadow-sm">
          <div>
            <h1 className="font-display text-3xl font-bold uppercase tracking-widest text-ink">
              SSA Manager
            </h1>
            <p className="mt-1 text-sm text-muted">Ingresá con tu cuenta de empresa</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Email</label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Contraseña</label>
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && <p className="text-sm text-danger">{error}</p>}

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Ingresando…" : "Ingresar"}
          </Button>
        </div>
      </form>
    </div>
  );
}