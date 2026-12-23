import { GojuonMatrix } from '@/components/matrix/GojuonMatrix';

export default function MatrixPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Living Gojūon Matrix</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Toggle between Hiragana and Katakana, inspect mastery auras, and explore visual morphing mnemonics.
        </p>
      </div>
      <GojuonMatrix />
    </div>
  );
}
