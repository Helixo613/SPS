interface FormErrorProps {
  message?: string;
}

export function FormError({ message }: FormErrorProps) {
  if (!message) return null;
  return (
    <div className="p-3 rounded-lg bg-brand-insecure/10 border border-brand-insecure/30">
      <p className="text-sm text-brand-insecure">{message}</p>
    </div>
  );
}
