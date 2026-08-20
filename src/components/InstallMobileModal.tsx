import React, { useState, useEffect } from 'react';
import {
  X,
  Smartphone,
  QrCode,
  Download,
  Copy,
  Check,
  Share2,
  Sparkles,
  Zap,
  ShieldCheck,
  Layers,
  ArrowUpRight,
  PlusSquare,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

interface InstallMobileModalProps {
  isOpen: boolean;
  onClose: () => void;
  deferredPrompt: any;
  onTriggerInstall: () => void;
  isInstalled?: boolean;
  onMarkInstalled?: () => void;
}

export const InstallMobileModal: React.FC<InstallMobileModalProps> = ({
  isOpen,
  onClose,
  deferredPrompt,
  onTriggerInstall,
  isInstalled = false,
  onMarkInstalled,
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'qr' | 'ios' | 'chrome' | 'samsung'>('qr');
  const [isIOSDevice, setIsIOSDevice] = useState(false);

  const liveUrl =
    typeof window !== 'undefined'
      ? window.location.href.split('#')[0]
      : 'https://ais-pre-mt3cziwq2dgkre7nojijxb-365385745435.europe-west2.run.app';

  // Detect user's device OS on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ua = window.navigator.userAgent.toLowerCase();
    const isIOS =
      /iphone|ipad|ipod/.test(ua) ||
      (ua.includes('mac') && window.navigator.maxTouchPoints > 1);
    const isAndroid = /android/.test(ua);

    setIsIOSDevice(isIOS);

    if (isIOS) {
      setActiveTab('ios');
    } else if (isAndroid) {
      setActiveTab('chrome');
    } else {
      setActiveTab('qr');
    }
  }, [isOpen]);

  const handleCopy = () => {
    navigator.clipboard.writeText(liveUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Personal Spending Tracker',
          text: 'Open and install Personal Spending Tracker on your iPhone or Android!',
          url: liveUrl,
        });
      } catch (err) {
        // User cancelled share
      }
    } else {
      handleCopy();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div
        className="bg-[#111111] rounded-2xl sm:rounded-3xl border border-[#222222] shadow-2xl w-full max-w-xl overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[92vh]"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#1c1c1c] flex items-center justify-between flex-shrink-0 bg-[#141414]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-950/60 border border-emerald-800/60 text-emerald-400 flex items-center justify-center shadow-xs">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-gray-100">
                  Get on iPhone & Android
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  iOS & PWA Ready
                </span>
              </div>
              <p className="text-xs text-gray-400">
                Install as a full-screen native-style app on your home screen
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-100 hover:bg-[#1f1f1f] rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 custom-scrollbar">
          {/* Direct Install Banner for browsers with beforeinstallprompt */}
          {deferredPrompt && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/70 to-[#141414] border border-emerald-600/50 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500 text-black flex items-center justify-center flex-shrink-0 font-bold">
                  <Download className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-white">
                    One-Tap Quick Install
                  </h3>
                  <p className="text-[11px] text-emerald-200/80">
                    Your current browser is ready to install the app directly.
                  </p>
                </div>
              </div>
              <button
                onClick={onTriggerInstall}
                className="w-full sm:w-auto px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold rounded-xl shadow-md transition-all whitespace-nowrap active:scale-95 cursor-pointer"
              >
                Install App Now
              </button>
            </div>
          )}

          {/* Navigation Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 bg-[#141414] rounded-xl border border-[#222222]">
            <button
              onClick={() => setActiveTab('ios')}
              className={`py-2 px-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'ios'
                  ? 'bg-[#202020] text-emerald-400 border border-[#2e2e2e] shadow-xs'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <span>🍎 iPhone / iPad</span>
            </button>
            <button
              onClick={() => setActiveTab('chrome')}
              className={`py-2 px-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'chrome'
                  ? 'bg-[#202020] text-emerald-400 border border-[#2e2e2e] shadow-xs'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <span>🤖 Android</span>
            </button>
            <button
              onClick={() => setActiveTab('qr')}
              className={`py-2 px-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'qr'
                  ? 'bg-[#202020] text-emerald-400 border border-[#2e2e2e] shadow-xs'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Scan QR</span>
            </button>
            <button
              onClick={() => setActiveTab('samsung')}
              className={`py-2 px-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'samsung'
                  ? 'bg-[#202020] text-emerald-400 border border-[#2e2e2e] shadow-xs'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <span>Samsung</span>
            </button>
          </div>

          {/* TAB 1: iOS iPhone & iPad Guide */}
          {activeTab === 'ios' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-800/40 flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-emerald-300">
                    Works on all iOS & iPadOS devices
                  </h4>
                  <p className="text-[11px] text-gray-300 mt-0.5 leading-relaxed">
                    Apple Safari allows you to save any web app directly as an icon on your home screen that launches full-screen without Safari browser toolbars.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {/* Step 1 */}
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#151515] border border-[#222222]">
                  <div className="w-7 h-7 rounded-full bg-emerald-950 border border-emerald-700/60 text-emerald-400 text-xs font-bold flex items-center justify-center flex-shrink-0">
                    1
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-gray-100 flex items-center gap-1.5">
                      Open link in Safari
                    </h5>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Ensure you are viewing this app inside the <strong>Apple Safari</strong> browser on your iPhone or iPad.
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#151515] border border-[#222222]">
                  <div className="w-7 h-7 rounded-full bg-emerald-950 border border-emerald-700/60 text-emerald-400 text-xs font-bold flex items-center justify-center flex-shrink-0">
                    2
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-gray-100 flex items-center gap-2">
                      <span>Tap the Share button</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#252525] border border-[#333333] text-gray-200 text-[10px] font-mono">
                        <Share2 className="w-3 h-3 text-blue-400" /> Share icon
                      </span>
                    </h5>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Tap the square icon with an arrow pointing up at the bottom toolbar (iPhone) or top toolbar (iPad).
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#151515] border border-[#222222]">
                  <div className="w-7 h-7 rounded-full bg-emerald-950 border border-emerald-700/60 text-emerald-400 text-xs font-bold flex items-center justify-center flex-shrink-0">
                    3
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-gray-100 flex items-center gap-2">
                      <span>Select "Add to Home Screen"</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#252525] border border-[#333333] text-gray-200 text-[10px] font-mono">
                        <PlusSquare className="w-3 h-3 text-emerald-400" /> [+]
                      </span>
                    </h5>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Scroll down through the share options and tap <strong>"Add to Home Screen"</strong>.
                    </p>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#151515] border border-[#222222]">
                  <div className="w-7 h-7 rounded-full bg-emerald-950 border border-emerald-700/60 text-emerald-400 text-xs font-bold flex items-center justify-center flex-shrink-0">
                    4
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-gray-100">
                      Tap "Add" in top-right
                    </h5>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Confirm by tapping <strong>Add</strong>. SpendTracker will appear on your iPhone home screen with its custom green icon!
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Link sharing */}
              <div className="p-3.5 rounded-xl bg-[#161616] border border-[#262626]">
                <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                  Send Link to iPhone / iPad
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={liveUrl}
                    className="flex-1 px-3 py-2 text-xs font-mono text-gray-300 bg-[#111111] border border-[#2c2c2c] rounded-xl focus:outline-hidden select-all"
                  />
                  <button
                    onClick={handleCopy}
                    className="px-3.5 py-2 text-xs font-semibold text-gray-200 bg-[#202020] hover:bg-[#282828] border border-[#333333] rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleShare}
                    className="p-2 text-gray-300 bg-[#202020] hover:bg-[#282828] border border-[#333333] rounded-xl transition-colors cursor-pointer"
                    title="AirDrop / Share link"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Android Chrome Step by Step */}
          {activeTab === 'chrome' && (
            <div className="space-y-3 animate-in fade-in">
              <div className="space-y-2.5">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-[#151515] border border-[#222222]">
                  <div className="w-6 h-6 rounded-full bg-emerald-950 border border-emerald-700/50 text-emerald-400 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-gray-200">Open in Chrome on Android</h5>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Open this URL in Google Chrome or Edge on your Android smartphone.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-[#151515] border border-[#222222]">
                  <div className="w-6 h-6 rounded-full bg-emerald-950 border border-emerald-700/50 text-emerald-400 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-gray-200">
                      Tap the Menu (Three Dots <span className="font-mono text-emerald-400">⋮</span>)
                    </h5>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Tap the 3 dots in the top right corner of the Chrome browser.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-[#151515] border border-[#222222]">
                  <div className="w-6 h-6 rounded-full bg-emerald-950 border border-emerald-700/50 text-emerald-400 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    3
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-gray-200">
                      Select "Install app" or "Add to Home screen"
                    </h5>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Chrome will create a native app icon in your app drawer and home screen.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Scan QR Code */}
          {activeTab === 'qr' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-[#151515] border border-[#222222]">
                <div className="p-3 bg-white rounded-2xl shadow-md flex-shrink-0 flex items-center justify-center">
                  <QRCodeSVG
                    value={liveUrl}
                    size={135}
                    bgColor="#ffffff"
                    fgColor="#000000"
                    level="Q"
                    includeMargin={false}
                  />
                </div>
                <div className="space-y-2 text-center sm:text-left">
                  <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Quick Scan</span>
                  </div>
                  <h4 className="text-sm font-semibold text-gray-100">
                    Open Camera on iPhone or Android
                  </h4>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Point your camera at the QR code above. Tap the link to open on Safari (iOS) or Chrome (Android), then tap <strong>"Add to Home Screen"</strong>.
                  </p>
                </div>
              </div>

              {/* Share / Copy Link Box */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                  Direct Mobile Link
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={liveUrl}
                    className="flex-1 px-3 py-2 text-xs font-mono text-gray-300 bg-[#161616] border border-[#282828] rounded-xl focus:outline-hidden select-all"
                  />
                  <button
                    onClick={handleCopy}
                    className="px-3.5 py-2 text-xs font-semibold text-gray-200 bg-[#1f1f1f] hover:bg-[#282828] border border-[#2c2c2c] rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleShare}
                    className="p-2 text-gray-300 bg-[#1f1f1f] hover:bg-[#282828] border border-[#2c2c2c] rounded-xl transition-colors cursor-pointer"
                    title="Share link"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Samsung Internet Step by Step */}
          {activeTab === 'samsung' && (
            <div className="space-y-3 animate-in fade-in">
              <div className="space-y-2.5">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-[#151515] border border-[#222222]">
                  <div className="w-6 h-6 rounded-full bg-emerald-950 border border-emerald-700/50 text-emerald-400 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-gray-200">
                      Open in Samsung Internet
                    </h5>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Load this link in Samsung Internet on your Galaxy device.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-[#151515] border border-[#222222]">
                  <div className="w-6 h-6 rounded-full bg-emerald-950 border border-emerald-700/50 text-emerald-400 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-gray-200">
                      Tap the Menu (☰ bottom right)
                    </h5>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Tap the three lines icon at the bottom right.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-[#151515] border border-[#222222]">
                  <div className="w-6 h-6 rounded-full bg-emerald-950 border border-emerald-700/50 text-emerald-400 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    3
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-gray-200">
                      Tap "+ Add page to" → "App screen"
                    </h5>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      The app will install directly alongside your other apps.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* App Capabilities */}
          <div className="pt-2 border-t border-[#1c1c1c]">
            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2.5">
              Mobile App Features
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-[#151515] border border-[#222222]">
                <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold mb-1">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Instant Full-Screen</span>
                </div>
                <p className="text-[11px] text-gray-400 leading-tight">
                  Runs in standalone mode with no browser search bars or navigation clutter.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#151515] border border-[#222222]">
                <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold mb-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Offline Ready</span>
                </div>
                <p className="text-[11px] text-gray-400 leading-tight">
                  Works offline without WiFi or mobile data using cached service workers.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#151515] border border-[#222222]">
                <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold mb-1">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Persistent Storage</span>
                </div>
                <p className="text-[11px] text-gray-400 leading-tight">
                  Logged expenses, budget thresholds, and recurring bills stay securely on your phone.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-[#1c1c1c] bg-[#0e0e0e] flex flex-col sm:flex-row items-center justify-between gap-3 flex-shrink-0">
          <span className="text-[11px] text-gray-500 hidden sm:inline">
            Compatible with iOS 14+ (Safari) & Android 8+ (Chrome / Samsung)
          </span>
          <div className="flex items-center gap-2 w-full sm:w-auto ml-auto justify-end">
            {!isInstalled && onMarkInstalled && (
              <button
                onClick={() => {
                  onMarkInstalled();
                  onClose();
                }}
                className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-800/60 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>I've Added to Home Screen</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-2 text-xs font-semibold text-gray-300 bg-[#1c1c1c] hover:bg-[#252525] border border-[#2c2c2c] rounded-xl transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
