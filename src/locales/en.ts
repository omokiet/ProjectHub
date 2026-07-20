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
  deleteProjectConfirm: "DANGER: Deleting this project will ALSO DELETE ALL ITS TASKS! Are you absolutely sure?",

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
  exportFailed: "Export failed: "
};

export type Translations = typeof en;
