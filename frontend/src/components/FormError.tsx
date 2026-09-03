interface FormErrorProps {
  message?: string;
}

// A single consistent way to show a field-level error under an input,
// so every form doesn't reinvent its own error styling.
export function FormError({ message }: FormErrorProps) {
  if (!message) return null;
  return (
    <p className="mt-1 text-sm text-red-600" role="alert">
      {message}
    </p>
  );
}
