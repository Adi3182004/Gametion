import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const DialogueOverlay = ({ isOpen, stage, onChoice }) => {
    const [currentText, setCurrentText] = useState('');
    const [showOptions, setShowOptions] = useState(false);
    const [selectedChoice, setSelectedChoice] = useState(null);

    useEffect(() => {
        let interval;
        let timeout;

        if (isOpen && stage) {
            setCurrentText('');
            setShowOptions(false);
            setSelectedChoice(null);
            
            let i = 0;
            const text = stage.checkpoint.narrative || '';
            interval = setInterval(() => {
                if (i < text.length) {
                    setCurrentText(prev => prev + text[i]);
                    i++;
                } else {
                    clearInterval(interval);
                    timeout = setTimeout(() => setShowOptions(true), 500);
                }
            }, 30);
        }

        return () => {
            if (interval) clearInterval(interval);
            if (timeout) clearTimeout(timeout);
        };
    }, [isOpen, stage]);

    if (!isOpen || !stage) return null;

    return (
        <AnimatePresence>
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="dialogue-overlay"
            >
                <motion.div 
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="dialogue-box"
                >
                    <div className="npc-portrait-container">
                        <div className="npc-portrait">
                            {/* Placeholder for NPC Portrait */}
                        </div>
                        <div className="npc-name">
                            {stage.checkpoint.title}
                        </div>
                    </div>

                    <div className="dialogue-content">
                        <p className="dialogue-text">{currentText}</p>
                        
                        <AnimatePresence>
                            {showOptions && (
                                <motion.div 
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="dialogue-options"
                                >
                                    {stage.checkpoint.options.map((option) => (
                                        <motion.button
                                            key={option.id}
                                            whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,255,255,0.1)' }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => {
                                                setSelectedChoice(option.id);
                                                onChoice(option);
                                            }}
                                            className={`dialogue-option ${selectedChoice === option.id ? 'selected' : ''}`}
                                        >
                                            {option.text}
                                        </motion.button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default DialogueOverlay;
