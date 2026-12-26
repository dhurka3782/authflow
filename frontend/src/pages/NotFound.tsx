import { Link } from "react-router-dom";
import { RobotAvatar } from "../components/avatars/RobotAvatar";

export function NotFound() {
  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <div className="flex justify-center">
        <RobotAvatar />
      </div>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">Page not found</h1>
      <p className="mt-2 text-muted">The page you're looking for doesn't exist.</p>
      <Link to="/" className="mt-6 inline-block text-primary transition-colors hover:text-accent hover:underline">
        Back to home
      </Link>
    </div>
  );
}
