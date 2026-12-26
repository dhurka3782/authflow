interface FormErrorProps {
  message?: string;
  id?: string;
}

// A single consistent way to show a field-level error under an input,
// so every form doesn't reinvent its own error styling.
export function FormError({ message, id }: FormErrorProps) {
  if (!message) return null;
  return (
    <p id={id} className="ml-1 mt-1 text-xs text-red-400" role="alert">
      {message}
    </p>
  );
}
