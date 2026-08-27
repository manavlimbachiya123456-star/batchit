import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(name, email, password);
      navigate("/chat");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0b141a] text-gray-200">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-72 h-72 bg-emerald-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl" />
      </div>

      <div className="flex-1 flex items-center justify-center px-4 relative z-10">
        <div className="w-full max-w-sm">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-emerald-600 flex items-center justify-center text-3xl mb-3 shadow-lg shadow-emerald-600/30">
              🦇
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white">BatChit</h1>
            <p className="text-sm text-gray-400 mt-1">PERSONAL CHAT APP TO TALK WITH SIR MANAV</p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-[#111b21] border border-[#222d34] rounded-2xl p-6 sm:p-8 shadow-2xl"
          >
            <h2 className="text-xl font-semibold text-white mb-1">Create account</h2>
            <p className="text-sm text-gray-400 mb-6">Join BatChit in seconds</p>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-3 py-2 rounded-lg mb-4">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Name</label>
                <input
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full bg-[#202c33] text-sm text-gray-100 px-4 py-2.5 rounded-lg outline-none border border-transparent focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition placeholder-gray-500"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">Email</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-[#202c33] text-sm text-gray-100 px-4 py-2.5 rounded-lg outline-none border border-transparent focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition placeholder-gray-500"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-[#202c33] text-sm text-gray-100 px-4 py-2.5 rounded-lg outline-none border border-transparent focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition placeholder-gray-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg mt-6 transition shadow-lg shadow-emerald-600/20"
            >
              {loading ? "Creating account..." : "Register"}
            </button>

            <p className="text-sm text-center text-gray-400 mt-6">
              Already have an account?{" "}
              <Link to="/login" className="text-emerald-500 hover:text-emerald-400 font-medium">
                Login
              </Link>
            </p>
          </form>
        </div>
      </div>

      <footer className="relative z-10 text-center py-4 text-xs text-gray-500">
        Built with <span className="text-emerald-500">♥</span> by{" "}
        <span className="text-gray-300 font-medium">Manav Limbachiya</span>
      </footer>
    </div>
  );
};

export default Register;