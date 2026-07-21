export const en = {
  // App
  appName: "ProjectHub",
  menu: "Menu",
  dashboard: "Dashboard",
  projects: "Projects",
  tasks: "Tasks",
  settings: "Settings",
  overview: "Overview",
  allTasks: "All Tasks",
  board: "Board",
  list: "List",
  calendar: "Calendar",

  // Dashboard
  todo: "To Do",
  inProgress: "In Progress",
  done: "Done",
  projectProgress: "Project Progress",
  noProjects: "No projects found. Create one to see progress here.",
  completion: "Completion",

  // Projects
  allProjects: "All Projects",
  newProject: "New Project",
  enterProjectName: "Enter project name...",
  cancel: "Cancel",
  create: "Create",
  noGoal: "No goal set.",
  created: "Created",
  deleteProjectConfirm:
    "DANGER: Deleting this project will ALSO DELETE ALL ITS TASKS! Are you absolutely sure?",

  // Project Details
  projectDetails: "Project Details",
  notes: "Notes",
  noNotes: "No notes yet.",
  edit: "Edit",
  save: "Save",
  delete: "Delete",
  deleteNoteConfirm: "Delete this note?",
  writeMarkdown: "Write your markdown here...",
  noContent: "*No content*",
  selectNote: "Select a note or create a new one to start writing.",
  enterNoteTitle: "Enter note title:",

  // Tasks
  description: "Description",
  addDescription: "Add a detailed description...",
  attachments: "Attachments",
  addFile: "Add File",
  removeAttachmentConfirm: "Remove attachment?",
  noFiles: "No files attached.",
  comments: "Comments",
  deleteCommentConfirm: "Delete comment?",
  noComments: "No comments yet.",
  writeComment: "Write a comment...",
  post: "Post",
  project: "Project",
  status: "Status",
  priority: "Priority",
  low: "Low",
  medium: "Medium",
  high: "High",
  deadline: "Deadline",
  none: "None",
  deleteTaskConfirm: "Delete this task?",

  // Settings
  managePrefs: "Manage your application preferences and data.",
  dataManagement: "Data Management",
  exportBackup: "Export Backup",
  exportDesc: "Save a JSON copy of all your projects, tasks, and notes.",
  exporting: "Exporting...",
  saved: "Saved",
  exportJson: "Export JSON",
  language: "Language",
  languageDesc: "Choose your preferred language.",

  // Tasks Boards
  newTask: "New Task",
  deleteTask: "Delete Task",
  title: "Title",
  titlePlaceholder: "Task Title...",
  open: "Open",

  // Errors
  cannotOpenFile: "Cannot open file: ",
  exportFailed: "Export failed: ",

  // Guide
  help: "Help",
  helpCenter: "Help Center",
  interactiveTour: "Hướng dẫn từng phần",
  tourDesc: "Start an interactive step-by-step tour to learn how to use ProjectHub.",
  manualDesc: "Or read the quick manual below:",
  manualText:
    "1. Create a Project in the Projects tab.\n2. Add Tasks to your Project.\n3. Manage Tasks using Kanban, List, or Calendar views.\n4. Write notes and attach files directly inside Tasks.",
  tourDashboardDesc: "View the overall progress of your projects and tasks.",
  tourProjectsDesc: "Manage and create new projects here.",
  tourTasksDesc: "Switch to the tasks management tab.",
  tourViewsDesc: "Seamlessly switch between Board, List, and Calendar views.",
};

export type Translations = typeof en;
