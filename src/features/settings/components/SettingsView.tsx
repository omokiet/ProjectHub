import { useState } from "react";
import { Database, DownloadSimple, CheckCircle, Translate } from "@phosphor-icons/react";
import { invoke } from "@tauri-apps/api/core";
import { save } from "@tauri-apps/plugin-dialog";
import { useI18n } from "../../../lib/i18n";

export function SettingsView() {
  const { t, lang, setLang } = useI18n();
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const handleExport = async () => {
    try {
      const filePath = await save({
        filters: [{
          name: 'JSON',
          extensions: ['json']
        }],
        defaultPath: 'projecthub_backup.json'
      });

      if (filePath) {
        setIsExporting(true);
        await invoke("export_database", { filePath });
        setExportSuccess(true);
        setTimeout(() => setExportSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
      alert(t("exportFailed") + err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700 ease-fluid max-w-2xl">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold tracking-tight text-primary">{t("settings")}</h2>
        <p className="text-secondary">{t("managePrefs")}</p>
      </div>

      <div className="bezel-outer">
        <div className="bezel-inner p-6 flex flex-col gap-6">
          <div className="flex items-center gap-3 text-primary">
            <Database weight="bold" size={24} />
            <h3 className="font-bold text-lg">{t("dataManagement")}</h3>
          </div>

          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 p-4 bg-black/5 rounded-xl">
            <div className="flex flex-col">
              <span className="font-bold text-primary">{t("exportBackup")}</span>
              <span className="text-sm text-secondary">{t("exportDesc")}</span>
            </div>
            <button 
              onClick={handleExport}
              disabled={isExporting}
              className="px-6 py-2 bg-primary text-white rounded-full font-semibold hover:scale-[0.98] transition-transform flex items-center gap-2 disabled:opacity-50 min-w-max justify-center"
            >
              {isExporting ? (
                <span className="animate-pulse">{t("exporting")}</span>
              ) : exportSuccess ? (
                <>
                  <CheckCircle weight="bold" />
                  {t("saved")}
                </>
              ) : (
                <>
                  <DownloadSimple weight="bold" />
                  {t("exportJson")}
                </>
              )}
            </button>
          </div>
          
          <div className="w-full h-[1px] bg-black/5 my-2"></div>

          <div className="flex items-center gap-3 text-primary">
            <Translate weight="bold" size={24} />
            <h3 className="font-bold text-lg">{t("language")}</h3>
          </div>

          <div className="flex justify-between items-center p-4 bg-black/5 rounded-xl">
            <div className="flex flex-col">
              <span className="font-bold text-primary">{t("language")}</span>
              <span className="text-sm text-secondary">{t("languageDesc")}</span>
            </div>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as "en" | "vi")}
              className="px-4 py-2 rounded-full font-bold bg-white text-primary shadow-sm focus:outline-none cursor-pointer border border-black/5 hover:border-black/10 transition-colors"
            >
              <option value="en">English</option>
              <option value="vi">Tiếng Việt</option>
            </select>
          </div>

        </div>
      </div>
    </div>
  );
}
