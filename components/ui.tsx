export const formatCurrency = (amount: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);

export function ErrorState({ message }: { message: string }) {
  return <div className="panel"><p className="negative">{message}</p><p className="muted">Pastikan backend berjalan dan token login masih valid.</p></div>;
}
