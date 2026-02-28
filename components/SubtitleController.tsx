'use client';

import { useState, useEffect } from 'react';
import { Settings, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SubtitleSettings {
  fontSize: number;
  color: string;
  backgroundColor: string;
  backgroundOpacity: number;
  bottomOffset: number;
  textShadow: boolean;
}

const DEFAULT_SETTINGS: SubtitleSettings = {
  fontSize: 24,
  color: '#ffffff',
  backgroundColor: '#000000',
  backgroundOpacity: 0.5,
  bottomOffset: 40,
  textShadow: true,
};

export default function SubtitleController({
  onUpdate,
}: {
  onUpdate: (settings: SubtitleSettings) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState<SubtitleSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    const saved = localStorage.getItem('subtitle-settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      setSettings(parsed);
      onUpdate(parsed);
    }
  }, [onUpdate]);

  const updateSetting = (key: keyof SubtitleSettings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    onUpdate(newSettings);
    localStorage.setItem('subtitle-settings', JSON.stringify(newSettings));
  };

  return (
    <div className="relative z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-full bg-black/50 hover:bg-black/80 text-white transition-colors backdrop-blur-sm"
        aria-label="Subtitle Settings"
      >
        <Settings size={20} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-12 right-0 w-72 bg-neutral-900/95 backdrop-blur-md border border-white/10 rounded-xl p-4 shadow-2xl text-xs text-white"
          >
            <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-2">
              <h3 className="font-medium text-neutral-400 uppercase tracking-wider">
                Subtitle Appearance
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-neutral-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Font Size */}
              <div className="space-y-1">
                <label className="flex justify-between">
                  <span>Size</span>
                  <span className="text-neutral-400">{settings.fontSize}px</span>
                </label>
                <input
                  type="range"
                  min="12"
                  max="48"
                  value={settings.fontSize}
                  onChange={(e) => updateSetting('fontSize', Number(e.target.value))}
                  className="w-full accent-white h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* Bottom Offset */}
              <div className="space-y-1">
                <label className="flex justify-between">
                  <span>Position</span>
                  <span className="text-neutral-400">{settings.bottomOffset}px</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="200"
                  value={settings.bottomOffset}
                  onChange={(e) => updateSetting('bottomOffset', Number(e.target.value))}
                  className="w-full accent-white h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* Colors */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block mb-1">Text Color</label>
                  <input
                    type="color"
                    value={settings.color}
                    onChange={(e) => updateSetting('color', e.target.value)}
                    className="w-full h-8 rounded cursor-pointer bg-transparent border border-neutral-700"
                  />
                </div>
                <div>
                  <label className="block mb-1">Background</label>
                  <input
                    type="color"
                    value={settings.backgroundColor}
                    onChange={(e) => updateSetting('backgroundColor', e.target.value)}
                    className="w-full h-8 rounded cursor-pointer bg-transparent border border-neutral-700"
                  />
                </div>
              </div>

              {/* Opacity */}
              <div className="space-y-1">
                <label className="flex justify-between">
                  <span>Background Opacity</span>
                  <span className="text-neutral-400">
                    {Math.round(settings.backgroundOpacity * 100)}%
                  </span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={settings.backgroundOpacity}
                  onChange={(e) => updateSetting('backgroundOpacity', Number(e.target.value))}
                  className="w-full accent-white h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* Shadow Toggle */}
              <div className="flex items-center justify-between pt-2">
                <span>Text Shadow</span>
                <button
                  onClick={() => updateSetting('textShadow', !settings.textShadow)}
                  className={`w-10 h-5 rounded-full transition-colors relative ${
                    settings.textShadow ? 'bg-white' : 'bg-neutral-700'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-3 h-3 rounded-full bg-black transition-transform ${
                      settings.textShadow ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
