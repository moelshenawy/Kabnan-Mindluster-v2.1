"use client";

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from "@mui/material";
import { useState } from "react";

import { TASK_COLUMNS, TASK_PRIORITIES } from "@/types/task";

const TITLE_MAX_LENGTH = 120;
const DESCRIPTION_MAX_LENGTH = 500;

const COLUMN_LABELS = {
  backlog: "Backlog",
  in_progress: "In Progress",
  review: "Review",
  done: "Done",
};

const PRIORITY_LABELS = {
  low: "Low",
  medium: "Medium",
  hard: "Hard",
};

function buildInitialValues(mode, task, defaultColumn) {
  if (mode === "edit" && task) {
    return {
      title: task.title,
      description: task.description,
      column: task.column,
      priority: task.priority,
    };
  }

  return {
    title: "",
    description: "",
    column: defaultColumn,
    priority: "medium",
  };
}

export default function TaskDialog({
  open,
  mode,
  task,
  defaultColumn,
  isSubmitting = false,
  onClose,
  onSubmit,
}) {
  const [values, setValues] = useState(() => buildInitialValues(mode, task, defaultColumn));
  const [showErrors, setShowErrors] = useState(false);

  let titleError = "";
  if (showErrors) {
    if (!values.title.trim()) {
      titleError = "Title is required.";
    } else if (values.title.length > TITLE_MAX_LENGTH) {
      titleError = `Title must be ${TITLE_MAX_LENGTH} characters or less.`;
    }
  }

  let descriptionError = "";
  if (showErrors && values.description.length > DESCRIPTION_MAX_LENGTH) {
    descriptionError = `Description must be ${DESCRIPTION_MAX_LENGTH} characters or less.`;
  }

  const handleColumnChange = (event) => {
    setValues((current) => ({ ...current, column: event.target.value }));
  };

  const handlePriorityChange = (event) => {
    setValues((current) => ({ ...current, priority: event.target.value }));
  };

  const handleSubmit = () => {
    setShowErrors(true);
    const title = values.title.trim();
    const description = values.description.trim();

    if (!title || title.length > TITLE_MAX_LENGTH || description.length > DESCRIPTION_MAX_LENGTH) {
      return;
    }

    onSubmit({
      title,
      description,
      column: values.column,
      priority: values.priority,
    });
  };

  return (
    <Dialog open={open} onClose={isSubmitting ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{mode === "create" ? "Add Task" : "Edit Task"}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            autoFocus
            required
            label="Title"
            value={values.title}
            onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))}
            error={Boolean(titleError)}
            helperText={titleError || `${values.title.length}/${TITLE_MAX_LENGTH}`}
          />

          <TextField
            multiline
            minRows={3}
            maxRows={6}
            label="Description"
            value={values.description}
            onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))}
            error={Boolean(descriptionError)}
            helperText={descriptionError || `${values.description.length}/${DESCRIPTION_MAX_LENGTH}`}
          />

          <FormControl>
            <InputLabel id="task-column-label">Column</InputLabel>
            <Select
              labelId="task-column-label"
              label="Column"
              value={values.column}
              onChange={handleColumnChange}
            >
              {TASK_COLUMNS.map((column) => (
                <MenuItem key={column} value={column}>
                  {COLUMN_LABELS[column]}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl>
            <InputLabel id="task-priority-label">Priority</InputLabel>
            <Select
              labelId="task-priority-label"
              label="Priority"
              value={values.priority}
              onChange={handlePriorityChange}
            >
              {TASK_PRIORITIES.map((priority) => (
                <MenuItem key={priority} value={priority}>
                  {PRIORITY_LABELS[priority]}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} variant="contained" disabled={isSubmitting}>
          {mode === "create" ? "Create Task" : "Save Changes"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
