import { Link } from "react-router-dom";

export function BackToSignIn() {
  return (
    <p className="mt-8 text-center text-sm">
      <Link to="/login" className="font-medium text-primary transition-colors hover:text-accent hover:underline">
        Back to Sign In
      </Link>
    </p>
  );
}
