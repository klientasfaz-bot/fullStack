// App.test.js
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

// Mock axios
jest.mock('axios', () => ({
  get: jest.fn(() => Promise.resolve({
    data: [
      { id: 1, title: 'First todo', dueDate: '2024-12-01', completed: false },
      { id: 2, title: 'Second todo', dueDate: '2024-12-15', completed: true }
    ]
  })),
  post: jest.fn(() => Promise.resolve({
    data: { id: 3, title: 'New one', dueDate: '2024-12-20', completed: false }
  })),
  put: jest.fn(() => Promise.resolve({})),
  delete: jest.fn(() => Promise.resolve({}))
}));

describe('Todo App Tests', () => {
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
  });

  // Test 1:
  it('loads and shows todos', async () => {
    render(<App />);
    
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Check if todos appear
    const todo1 = screen.getByText('First todo');
    const todo2 = screen.getByText('Second todo');
    
    expect(todo1).toBeInTheDocument();
    expect(todo2).toBeInTheDocument();
  }); //passed

  // Test 2:
  it('lets you add a new todo', async () => {
    render(<App />);
    
    // Wait for initial load
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Find input and button
    const input = screen.getByPlaceholderText('Enter todo description...') || 
                  screen.getByLabelText('Todo Task');
    const button = screen.getByText('Add');
    
    // Type and submit
    fireEvent.change(input, { target: { value: 'Walk the dog' } });
    fireEvent.click(button);
    
    // Quick check
    const axios = require('axios');
    expect(axios.post).toHaveBeenCalled();
  }); //passed

  // Test 3:
  it('can mark todo as done', () => {
    render(<App />);
    
    // After render, checkboxes should exist
    const checkboxes = screen.getAllByRole('checkbox');
    
    // Toggle first checkbox
    fireEvent.click(checkboxes[0]);
    
    // Verify API call
    const axios = require('axios');
    expect(axios.put).toHaveBeenCalled();
  });//failed

  // Test 4:
  it('can delete a todo', () => {
    render(<App />);
    
    // Find delete buttons
    const deleteButtons = screen.getAllByLabelText('delete');
    
    // Click first delete button
    if (deleteButtons.length > 0) {
      fireEvent.click(deleteButtons[0]);
    }
    
    // Check delete was called
    const axios = require('axios');
    expect(axios.delete).toHaveBeenCalled();
  });//failed

  // Test 5:
  it('enters edit mode', () => {
    render(<App />);
    
    // Find edit buttons
    const editButtons = screen.getAllByLabelText('edit');
    
    // Click to edit
    if (editButtons.length > 0) {
      fireEvent.click(editButtons[0]);
      
      // Should switch to Save button
      const saveButton = screen.getByText('Save');
      expect(saveButton).toBeInTheDocument();
    }
  });//failed

  // Test 6:
  it('shows error for empty title', () => {
    render(<App />);
    
    // Try to submit empty form
    const addButton = screen.getByText('Add');
    fireEvent.click(addButton);
    
    // Should show error
    const error = screen.getByText('Todo title is required');
    expect(error).toBeInTheDocument();
  }); //failed

  // Test 7:
  it('shows empty message when no todos', async () => {
    // Override mock for this test
    const axios = require('axios');
    axios.get.mockResolvedValueOnce({ data: [] });
    
    render(<App />);
    
    // Wait a bit
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Should show empty message
    const emptyMsg = screen.getByText(/No todos yet/i);
    expect(emptyMsg).toBeInTheDocument();
  });//passed

  // Test 8:
  it('formats dates', async () => {
    render(<App />);
    
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Check date appears somewhere
    const dateElements = screen.getAllByText(/Due:/);
    expect(dateElements.length).toBeGreaterThan(0);
  });//passed

  // Test 9:
  it('shows loading spinner', () => {
    // Make API call slow
    const axios = require('axios');
    axios.get.mockImplementationOnce(() => new Promise(() => {}));
    
    render(<App />);
    
    // Should show loading
    const spinner = document.querySelector('.MuiCircularProgress-root') || 
                    screen.getByRole('progressbar');
    expect(spinner).toBeInTheDocument();
  }); //passed
});