import { BrowserRouter } from "react-router-dom";
import { Snackbar } from "./components/Snackbar";
import { AuthProvider } from "./context/AuthContext";
import { AppRoutes } from "./routes/AppRoutes";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Snackbar />
      </AuthProvider>
    </BrowserRouter>
  );
}
