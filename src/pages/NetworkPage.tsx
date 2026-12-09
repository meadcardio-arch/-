import { motion } from 'motion/react';
import { Header } from '../components/Header';
import { NeuralNetworkMap } from '../components/NeuralNetworkMap';

export function NetworkPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0C0C0E] text-[#F2EFE9]">
      <Header />
      <motion.main
        initial={{ opacity: 0.45 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1"
      >
        <NeuralNetworkMap fullViewport={true} />
      </motion.main>
    </div>
  );
}
