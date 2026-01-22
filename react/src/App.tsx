import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Box,
  Checkbox,
  CircularProgress,
  Alert
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';

// Define the todo type
type TodoType = {
  id: number;
  title: string;
  dueDate: string;
  completed: boolean;
};

// Main component
const App = () => {
  const [todos, setTodos] = useState<TodoType[]>([]);
  const [newTodo, setNewTodo] = useState({
    title: '',
    dueDate: '',
    completed: false
  });
  const [editMode, setEditMode] = useState(false);
  const [currentEditId, setCurrentEditId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // API base URL
  const API_URL = 'http://localhost:3001/todos';

  // Fetch todos on component mount
  useEffect(() => {
    fetchTodos();
  }, []);

  // Fetch todos from API
  const fetchTodos = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(API_URL);
      setTodos(response.data);
    } catch (err) {
      console.error('Failed to load todos:', err);
      setError('Could not load todos. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setNewTodo(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  console.log(todos)
  // Handle form submission (add or edit)
  const handleSubmit = async () => {
    // Basic validation
    if (!newTodo.title.trim()) {
      setError('Todo title is required');
      return;
    }

    setError('');

    try {
      if (editMode && currentEditId) {
        // Update existing todo
        await axios.put(`${API_URL}/${currentEditId}`, {
          ...newTodo,
          id: currentEditId
        });
        
        // Update local state
        setTodos(prev => prev.map(todo => 
          todo.id === currentEditId ? { ...newTodo, id: currentEditId } : todo
        ));
        
        // Reset edit mode
        setEditMode(false);
        setCurrentEditId(null);
      } else {
        // Create new todo
        const todoToCreate = {
          ...newTodo,
          id: Date.now() // Using timestamp as ID
        };
        
        const response = await axios.post(API_URL, todoToCreate);
        
        // Add to local state
        setTodos(prev => [...prev, response.data]);
      }
      
      // Reset form
      setNewTodo({
        title: '',
        dueDate: '',
        completed: false
      });
      
    } catch (err) {
      console.error('Failed to save todo:', err);
      setError('Failed to save todo. Please try again.');
    }
  };

  //edit todo
  const startEdit = (todo:any) => {
    setNewTodo({
      title: todo.title,
      dueDate: todo.dueDate,
      completed: todo.completed
    });
    setEditMode(true);
    setCurrentEditId(todo.id);
  };

  // Cancel edit mode
  const cancelEdit = () => {
    setEditMode(false);
    setCurrentEditId(null);
    setNewTodo({
      title: '',
      dueDate: '',
      completed: false
    });
  };

  // Delete a todo
  const tododelete = async (id: number) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setTodos(prev => prev.filter(todo => todo.id !== id));
      
      // If we're deleting the todo we were editing, cancel edit mode
      if (editMode && currentEditId === id) {
        cancelEdit();
      }
    } catch (err) {
      console.error('Failed to delete todo:', err);
      setError('Failed to delete todo. Please try again.');
    }
  };

  // Update ToDo
  const todoUpdate = async (todo: TodoType) => {
    const updatedTodo = {
      ...todo,
      completed: !todo.completed
    };

    try {
      await axios.patch(`${API_URL}/${todo.id}`, updatedTodo);
      setTodos(prev => prev.map(t => 
        t.id === todo.id ? updatedTodo : t
      ));
    } catch (err) {
      console.error('Failed to update:', err);
      setError('Failed to update. Please check the fields.');
    }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    if (!dateString) return 'No date';
    
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid date';
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };


  // loading states
  if (loading) {
    return (
      <Container maxWidth="sm" sx={{ mt: 5 }}>
        <Box display="flex" justifyContent="center" alignItems="center">
          <CircularProgress />
        </Box>
      </Container>
    );
  }
  let today = new Date();

  return (
    <Container maxWidth="sm" sx={{ mt: 5, mb: 5 }}>
      <Paper sx={{ p: 3 }}>
        {/* Header */}
        <Typography variant="h4" component="h1" align="center" sx={{ fontWeight: 'bold' }}>
          Todo Manager
        </Typography>
  

        {/* Error alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {/* Todo form */}
        <Box component="form" sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom>
            {editMode ? 'Edit Todo' : 'Add New Todo'}
          </Typography>
          
          <TextField
            fullWidth
            label="Todo Task"
            name="title"
            value={newTodo.title}
            onChange={handleInputChange}
            margin="normal"
            variant="outlined"
            placeholder="Enter todo description..."
          />
          
          <TextField
            fullWidth
            label="Due Date"
            type="date"
            name="dueDate"
            value={newTodo.dueDate}
            onChange={handleInputChange}
            InputLabelProps={{ shrink: true }}
          />
          {/* Action buttons */}
          <Box display="flex" gap={2} sx={{ mt: 5, mb: 5 }}>
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={!newTodo.title.trim()}
              sx={{ flex: 1 }}
            >
              {editMode ? 'Save' : 'Add'}
            </Button>
            
          </Box>
        </Box>

        {/* Todo list */}
        {todos.length === 0 ? (
          <Box textAlign="center" py={4}>
            <Typography variant="h6">
              No todos yet. Add one above!
            </Typography>
          </Box>
        ) : (
          <List>
            {todos.map(todo => (

              <ListItem key={todo.id} sx={{
    backgroundColor: todo.completed
    ? '#9fdb9f' // Completed
    : (formatDate(todo.dueDate) < formatDate(today.toISOString()))
      ? '#ee6d6d' // Past Due
      : (formatDate(todo.dueDate) === formatDate(today.toISOString())
        ? '#fbfb82' // Due Today
        : '#9e9eef' // Due Future (or default)
      )}} >
                {/* Completion checkbox */}
                <Checkbox
                  checked={todo.completed}
                  onChange={() => todoUpdate(todo)}
                  color="primary"
                  sx={{ mr: 2 }}
                />
                
                {/* Todo details */}
                <ListItemText
                  primary={
                    <Typography
                      sx={{
                        color: todo.completed ? 'green' : 'text.primary',
                        fontWeight: todo.completed ? 'normal' : 'medium'
                      }}
                    >
                      {todo.title}
                    </Typography>
                  }
                  secondary={
                    <Typography variant="body2" sx={{
                        color: todo.completed ? 'green' : 'text.primary',
                        fontWeight: todo.completed ? 'normal' : 'medium'
                      }}>
                      Due: {formatDate(todo.dueDate)}
                    </Typography>
                  }
                />
                
                {/* Action buttons */}
                <ListItemSecondaryAction>
                  <IconButton
                    edge="end"
                    aria-label="edit"
                    onClick={() => startEdit(todo)}
                    sx={{ mr: 1 }}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    edge="end"
                    aria-label="delete"
                    onClick={() => tododelete(todo.id)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        )}
      </Paper>
    </Container>
  );
};

export default App;