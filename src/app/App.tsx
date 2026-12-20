import { AddTransactionPage } from '@/pages/add-transaction'
import { BottomNav } from '@/widgets/bottom-nav'
import styles from './App.module.css'

function App() {
  return (
    <div className={styles.screen}>
      <AddTransactionPage />
      <div className={styles.nav}>
        <BottomNav current="add" />
      </div>
    </div>
  )
}

export default App
