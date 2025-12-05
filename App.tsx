import { Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import { AuthProvider } from "@/contexts/authContext.tsx";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </AuthProvider>
  );
}
