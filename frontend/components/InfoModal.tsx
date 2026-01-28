import { motion, AnimatePresence } from 'framer-motion';
import { Info, X, AlertCircle } from 'lucide-react';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message?: string;
  type?: 'info' | 'warning';
}

export function InfoModal({ isOpen, onClose, title, message, type = 'info' }: InfoModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', duration: 0.5 }}
              className="bg-[#0A1628] text-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-white/10"
            >
              <div className="p-6">
                {/* Header with Icon */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      type === 'warning' ? 'bg-orange-500/20' : 'bg-blue-500/20'
                    }`}>
                      {type === 'warning' ? (
                        <AlertCircle className="w-5 h-5 text-orange-400" />
                      ) : (
                        <Info className="w-5 h-5 text-blue-400" />
                      )}
                    </div>
                    <h3 
                      className="text-xl font-semibold"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      {title}
                    </h3>
                  </div>
                  <button
                    onClick={onClose}
                    className="text-white/60 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Message */}
                {message && (
                  <p 
                    className="text-white/80 mb-6 leading-relaxed"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    {message}
                  </p>
                )}

                {/* OK Button */}
                <button
                  onClick={onClose}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3 rounded-lg transition-colors font-medium"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  OK
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
