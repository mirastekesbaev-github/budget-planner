import { useState } from 'react'
import { applyKey } from '@/shared/lib/amount-input'
import { Keypad } from '@/shared/ui/keypad'

/** Screen for entering a new expense, income or transfer. */
export function AddTransactionPage() {
  const [amount, setAmount] = useState('')

  return (
    <main>
      <output aria-label="Сумма">₸ {amount || '0'}</output>
      <Keypad onKey={(key) => setAmount((prev) => applyKey(prev, key))} />
    </main>
  )
}
