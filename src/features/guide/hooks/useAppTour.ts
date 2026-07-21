import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import { useI18n } from "../../../lib/i18n";

export const useAppTour = (setActiveTab: (tab: any) => void) => {
  const { t } = useI18n();

  const startTour = () => {
    const driverObj = driver({
      showProgress: true,
      animate: true,
      steps: [
        {
          element: "#menu-DASHBOARD",
          popover: {
            title: t("dashboard"),
            description: t("tourDashboardDesc"),
            side: "right",
            align: "start",
          },
        },
        {
          element: "#menu-PROJECTS",
          popover: {
            title: t("projects"),
            description: t("tourProjectsDesc"),
            side: "right",
            align: "start",
          },
        },
        {
          element: "#menu-TASKS",
          popover: {
            title: t("tasks"),
            description: t("tourTasksDesc"),
            side: "right",
            align: "start",
            onNextClick: () => {
              setActiveTab("TASKS");
              setTimeout(() => {
                driverObj.moveNext();
              }, 300);
            },
          },
        },
        {
          element: "#task-view-toggles",
          popover: {
            title: t("board"),
            description: t("tourViewsDesc"),
            side: "bottom",
            align: "center",
          },
        },
      ],
      onDestroyStarted: () => {
        if (driverObj.hasNextStep() || !driverObj.hasNextStep()) {
          driverObj.destroy();
        }
      },
    });

    // Đảm bảo bắt đầu ở Dashboard để flow tour không bị gãy
    setActiveTab("DASHBOARD");
    setTimeout(() => {
      driverObj.drive();
    }, 300);
  };

  return { startTour };
};
