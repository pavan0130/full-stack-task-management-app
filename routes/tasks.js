// ============================================
// Task Routes - CRUD operations for tasks
// All routes are protected by authMiddleware
// ============================================

const express = require("express");
const { query } = require("../db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Apply auth middleware to ALL routes in this file
router.use(authMiddleware);

// ------------------------------------------
// GET /api/tasks
// Get all tasks for the logged-in user
// Supports filtering by status and priority
// ------------------------------------------
router.get("/", async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, priority } = req.query;

    // Build the query dynamically based on filters
    let sql = "SELECT * FROM tasks WHERE user_id = $1";
    const params = [userId];

    // Add status filter if provided
    if (status && (status === "pending" || status === "completed")) {
      params.push(status);
      sql += ` AND status = $${params.length}`;
    }

    // Add priority filter if provided
    if (priority && (priority === "Low" || priority === "Medium" || priority === "High")) {
      params.push(priority);
      sql += ` AND priority = $${params.length}`;
    }

    // Sort by newest first
    sql += " ORDER BY created_at DESC";

    const result = await query(sql, params);

    res.json({
      tasks: result.rows,
      count: result.rows.length,
    });
  } catch (err) {
    console.error("Get tasks error:", err.message);
    res.status(500).json({ error: "Failed to fetch tasks." });
  }
});

// ------------------------------------------
// POST /api/tasks
// Create a new task
// ------------------------------------------
router.post("/", async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, description, priority } = req.body;

    // --- Validation ---
    if (!title || title.trim() === "") {
      return res.status(400).json({ error: "Task title is required." });
    }

    // Validate priority if provided
    const validPriorities = ["Low", "Medium", "High"];
    const taskPriority = priority && validPriorities.includes(priority) ? priority : "Medium";

    // --- Insert the new task ---
    const result = await query(
      "INSERT INTO tasks (user_id, title, description, priority) VALUES ($1, $2, $3, $4) RETURNING *",
      [userId, title.trim(), description || null, taskPriority]
    );

    res.status(201).json({
      message: "Task created successfully!",
      task: result.rows[0],
    });
  } catch (err) {
    console.error("Create task error:", err.message);
    res.status(500).json({ error: "Failed to create task." });
  }
});

// ------------------------------------------
// PUT /api/tasks/:id
// Update an existing task (title, description, status, priority)
// ------------------------------------------
router.put("/:id", async (req, res) => {
  try {
    const userId = req.user.id;
    const taskId = parseInt(req.params.id, 10);

    if (isNaN(taskId)) {
      return res.status(400).json({ error: "Invalid task ID." });
    }

    // --- Check if the task exists and belongs to this user ---
    const taskResult = await query(
      "SELECT * FROM tasks WHERE id = $1 AND user_id = $2",
      [taskId, userId]
    );

    if (taskResult.rows.length === 0) {
      return res.status(404).json({ error: "Task not found." });
    }

    const existingTask = taskResult.rows[0];
    const { title, description, status, priority } = req.body;

    // Use existing values if new ones aren't provided
    const updatedTitle = title !== undefined ? title.trim() : existingTask.title;
    const updatedDescription = description !== undefined ? description : existingTask.description;
    const updatedStatus = status !== undefined ? status : existingTask.status;
    const updatedPriority = priority !== undefined ? priority : existingTask.priority;

    // Validate status
    if (updatedStatus && !["pending", "completed"].includes(updatedStatus)) {
      return res.status(400).json({ error: "Status must be 'pending' or 'completed'." });
    }

    // Validate priority
    if (updatedPriority && !["Low", "Medium", "High"].includes(updatedPriority)) {
      return res.status(400).json({ error: "Priority must be 'Low', 'Medium', or 'High'." });
    }

    // --- Update the task ---
    const result = await query(
      "UPDATE tasks SET title = $1, description = $2, status = $3, priority = $4 WHERE id = $5 AND user_id = $6 RETURNING *",
      [updatedTitle, updatedDescription, updatedStatus, updatedPriority, taskId, userId]
    );

    res.json({
      message: "Task updated successfully!",
      task: result.rows[0],
    });
  } catch (err) {
    console.error("Update task error:", err.message);
    res.status(500).json({ error: "Failed to update task." });
  }
});

// ------------------------------------------
// DELETE /api/tasks/:id
// Delete a task
// ------------------------------------------
router.delete("/:id", async (req, res) => {
  try {
    const userId = req.user.id;
    const taskId = parseInt(req.params.id, 10);

    if (isNaN(taskId)) {
      return res.status(400).json({ error: "Invalid task ID." });
    }

    // --- Check if the task exists and belongs to this user ---
    const result = await query(
      "DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id",
      [taskId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Task not found." });
    }

    res.json({
      message: "Task deleted successfully!",
      taskId: result.rows[0].id,
    });
  } catch (err) {
    console.error("Delete task error:", err.message);
    res.status(500).json({ error: "Failed to delete task." });
  }
});

module.exports = router;
