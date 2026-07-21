import { X, PlayCircle } from "@phosphor-icons/react";
import { useI18n } from "../../../lib/i18n";

interface HelpCenterModalProps {
  onClose: () => void;
  onStartTour: () => void;
}

export function HelpCenterModal({ onClose, onStartTour }: HelpCenterModalProps) {
  const { t } = useI18n();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
        <div className="flex items-center justify-between p-6 border-b border-black/5">
          <h2 className="text-xl font-bold text-primary">{t("helpCenter")}</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-black/5 text-secondary transition-colors"
          >
            <X size={20} weight="bold" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-4 bg-primary/5 p-6 rounded-xl border border-primary/10">
            <p className="text-sm font-medium text-primary/80">{t("tourDesc")}</p>
            <button
              onClick={() => {
                onClose();
                onStartTour();
              }}
              className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-full font-bold hover:opacity-90 transition-opacity shadow-md"
            >
              <PlayCircle size={24} weight="fill" />
              {t("interactiveTour")}
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <p className="font-bold text-primary">{t("manualDesc")}</p>
            <div className="text-sm text-secondary whitespace-pre-line leading-relaxed bg-black/5 p-4 rounded-xl">
              {t("manualText")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
